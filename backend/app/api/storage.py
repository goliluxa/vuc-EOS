import os
import uuid
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import StorageFolder, StorageFile, User
from ..schemas import storage as schemas
from ..services.storage_disk import get_storage_path, save_uploaded_file
from ..services.auth import require_staff

router = APIRouter(prefix="/api/storage", tags=["Storage"])


def allowed_owner(space: str, owner_id: str | None, user: User) -> str | None:
    if space == "SHARED":
        return None
    if space != "PERSONAL":
        raise HTTPException(422, "Неизвестный тип хранилища")
    if owner_id and owner_id != user.id:
        raise HTTPException(403, "Недостаточно прав")
    return user.id


def check_parent(db: Session, folder_id: str | None, space: str, owner_id: str | None) -> None:
    if not folder_id:
        return
    parent = db.get(StorageFolder, folder_id)
    if not parent or parent.is_deleted or parent.space != space or (space == "PERSONAL" and parent.owner_id != owner_id):
        raise HTTPException(404, "Папка не найдена")

@router.get("/content", response_model=schemas.StorageContentResponse)
def get_storage_content(
    parent_id: Optional[str] = Query(None),
    space: str = Query("SHARED"),
    owner_id: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    user: User = Depends(require_staff),
):
    owner_id = allowed_owner(space, owner_id, user)
    check_parent(db, parent_id, space, owner_id)
    q_folders = db.query(StorageFolder).filter(
        StorageFolder.is_deleted == False,
        StorageFolder.parent_id == parent_id,
        StorageFolder.space == space,
    )
    q_files = db.query(StorageFile).filter(
        StorageFile.is_deleted == False,
        StorageFile.folder_id == parent_id,
        StorageFile.space == space,
    )

    if owner_id:
        q_folders = q_folders.filter(StorageFolder.owner_id == owner_id)
        q_files = q_files.filter(StorageFile.owner_id == owner_id)

    return schemas.StorageContentResponse(
        current_folder_id=parent_id,
        folders=q_folders.order_by(StorageFolder.name.asc()).all(),
        files=q_files.order_by(StorageFile.original_name.asc()).all()
    )

@router.post("/folders", response_model=schemas.FolderOut)
def create_folder(payload: schemas.FolderCreate, db: Session = Depends(get_db), user: User = Depends(require_staff)):
    space = payload.space or "SHARED"
    owner_id = allowed_owner(space, payload.owner_id, user)
    check_parent(db, payload.parent_id, space, owner_id)
    folder = StorageFolder(
        name=payload.name.strip(),
        parent_id=payload.parent_id,
        space=space,
        owner_id=owner_id,
    )
    db.add(folder)
    db.commit()
    db.refresh(folder)
    return folder

@router.patch("/folders/{folder_id}", response_model=schemas.FolderOut)
def update_folder(folder_id: str, payload: schemas.FolderUpdate, db: Session = Depends(get_db), user: User = Depends(require_staff)):
    folder = db.query(StorageFolder).filter(StorageFolder.id == folder_id, StorageFolder.is_deleted == False).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Папка не найдена")
    owner_id = allowed_owner(folder.space, folder.owner_id, user)
    if payload.name:
        folder.name = payload.name.strip()
    if payload.parent_id is not None:
        check_parent(db, payload.parent_id, folder.space, owner_id)
        if folder.id == payload.parent_id:
            raise HTTPException(422, "Нельзя переместить папку в неё саму")
        folder.parent_id = payload.parent_id
    db.commit()
    db.refresh(folder)
    return folder

@router.delete("/folders/{folder_id}")
def delete_folder(folder_id: str, db: Session = Depends(get_db), user: User = Depends(require_staff)):
    folder = db.query(StorageFolder).filter(StorageFolder.id == folder_id).first()
    if not folder:
        raise HTTPException(status_code=404, detail="Папка не найдена")
    allowed_owner(folder.space, folder.owner_id, user)
    folder.is_deleted = True
    db.commit()
    return {"status": "ok", "deleted_folder_id": folder_id}

@router.post("/upload", response_model=schemas.FileOut)
async def upload_file(
    file: UploadFile = File(...),
    folder_id: Optional[str] = Form(None),
    space: str = Form("SHARED"),
    owner_id: Optional[str] = Form(None),
    db: Session = Depends(get_db),
    user: User = Depends(require_staff),
):
    owner_id = allowed_owner(space, owner_id, user)
    check_parent(db, folder_id, space, owner_id)
    filename = os.path.basename((file.filename or "").replace("\\", "/"))
    if not filename or filename in (".", ".."):
        raise HTTPException(422, "Недопустимое имя файла")
    stored_uuid_name = f"{uuid.uuid4().hex}_{filename}"
    dest_path = get_storage_path(space, stored_uuid_name, owner_id)
    size, sha256_hash = await save_uploaded_file(file, dest_path)

    ext = os.path.splitext(filename)[1].lstrip('.').upper()
    storage_file = StorageFile(
        original_name=filename,
        stored_filename=stored_uuid_name,
        space=space,
        owner_id=owner_id,
        folder_id=folder_id if folder_id else None,
        mime_type=file.content_type or "application/octet-stream",
        extension=ext,
        file_size=size,
        sha256_hash=sha256_hash
    )
    db.add(storage_file)
    db.commit()
    db.refresh(storage_file)
    return storage_file

@router.get("/files/{file_id}/download")
def download_file(file_id: str, db: Session = Depends(get_db), user: User = Depends(require_staff)):
    storage_file = db.query(StorageFile).filter(StorageFile.id == file_id, StorageFile.is_deleted == False).first()
    if not storage_file:
        raise HTTPException(status_code=404, detail="Файл не найден")
    allowed_owner(storage_file.space, storage_file.owner_id, user)
    path = get_storage_path(storage_file.space, storage_file.stored_filename, storage_file.owner_id)
    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Физический файл отсутствует на сервере")
    return FileResponse(
        path,
        media_type=storage_file.mime_type,
        filename=storage_file.original_name
    )

@router.delete("/files/{file_id}")
def delete_file(file_id: str, db: Session = Depends(get_db), user: User = Depends(require_staff)):
    storage_file = db.query(StorageFile).filter(StorageFile.id == file_id).first()
    if not storage_file:
        raise HTTPException(status_code=404, detail="Файл не найден")
    allowed_owner(storage_file.space, storage_file.owner_id, user)
    storage_file.is_deleted = True
    db.commit()
    return {"status": "ok", "deleted_file_id": file_id}

