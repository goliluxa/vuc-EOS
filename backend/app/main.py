from fastapi import FastAPI
from .database import engine, Base, SessionLocal
from .api.storage import router as storage_router
from .api.entities import router as entities_router
from .api.users import router as users_router
from .api.catalog import router as catalog_router
from .api.schedule import router as schedule_router
from .api.library import router as library_router
from .migrations import migrate_existing_data
from .seed import seed_initial_data

# Create DB tables
Base.metadata.create_all(bind=engine)
migrate_existing_data(engine)

# Seed initial data
with SessionLocal() as db:
    seed_initial_data(db)

app = FastAPI(
    title="ИОС ВУЦ - API Хранилища и Сервисов",
    version="1.0.0",
    description="Полноценный бэкенд облачного хранилища и сервисов Военного учебного центра"
)

app.include_router(storage_router)
app.include_router(entities_router)
app.include_router(users_router)
app.include_router(catalog_router)
app.include_router(schedule_router)
app.include_router(library_router)

@app.get("/health")
def health():
    return {"status": "ok", "service": "vuc-eos-backend"}

