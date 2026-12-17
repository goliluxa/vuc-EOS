import re

from sqlalchemy import inspect, select, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session

from .models.entities import Course, Lesson, User
from .services.auth import HASH_PREFIX, LEGACY_ROLES, hash_password


def migrate_existing_data(engine: Engine) -> None:
    with engine.begin() as connection:
        if engine.dialect.name == "sqlite":
            connection.exec_driver_sql("BEGIN IMMEDIATE")
        columns = {column["name"] for column in inspect(connection).get_columns("users")}
        for field in (User.legacy_role, User.phone, User.email, User.study_group, User.platoon):
            if field.key not in columns:
                field_type = field.type.compile(dialect=engine.dialect)
                connection.execute(text(f"ALTER TABLE users ADD COLUMN {field.key} {field_type}"))
        for model, fields in ((Course, (Course.sections,)), (Lesson, (Lesson.content, Lesson.archived))):
            existing = {column["name"] for column in inspect(connection).get_columns(model.__tablename__)}
            for field in fields:
                if field.key not in existing:
                    field_type = field.type.compile(dialect=engine.dialect)
                    connection.execute(text(f"ALTER TABLE {model.__tablename__} ADD COLUMN {field.key} {field_type}"))

        with Session(bind=connection) as db:
            for user in db.scalars(select(User)):
                if user.role in LEGACY_ROLES:
                    user.legacy_role = user.role
                    user.role = LEGACY_ROLES[user.role]
                if not user.password.startswith(HASH_PREFIX):
                    user.password = hash_password(user.password)
                if user.status is None:
                    user.status = "active"
                if user.unit_or_department is None:
                    user.unit_or_department = ""
                if user.role == "cadet":
                    if "study_group" not in columns:
                        group = re.match(r"^Группа\s+([^()]+)", user.unit_or_department, re.IGNORECASE)
                        if group:
                            user.study_group = group[1].strip()
                    if "platoon" not in columns:
                        platoon = re.match(r"^Взвод\s+([^()]+)", user.unit_or_department, re.IGNORECASE)
                        if platoon:
                            user.platoon = platoon[1].strip()
            db.flush()
