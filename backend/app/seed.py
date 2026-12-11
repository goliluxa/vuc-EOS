import os
from sqlalchemy import select
from sqlalchemy.orm import Session
from .models import User, Event
from .services.catalog import seed_catalog
from .services.auth import hash_password


def seed_initial_data(db: Session):
    admin_login = os.getenv("ADMIN_LOGIN", "").strip().lower()
    admin_password = os.getenv("ADMIN_PASSWORD", "").strip()
    if admin_login and not db.scalar(select(User).where(User.role == "admin")):
        if len(admin_password) < 8:
            raise ValueError("ADMIN_PASSWORD must contain at least eight characters")
        admin = db.scalar(select(User).where(User.login == admin_login))
        if admin is not None:
            raise ValueError("ADMIN_LOGIN is already assigned to an existing account")
        db.add(User(
            login=admin_login, full_name="Администратор ИОС ВУЦ", role="admin",
            unit_or_department="", password=hash_password(admin_password),
        ))
        db.commit()

    seed_catalog(db)

    if db.query(Event).count() == 0:
        evs = [
            Event(id="ev-1", title="Строевой смотр личного состава 1-го курса", type="смотр", date="14 ноября 2026", time="08:30 – 10:00", location="Строевой плац ВУЦ", uniform="Форма № 4 (полевая)", officer="Подполковник Морозов В. Н.", description="Проверка внешнего вида, наличия шевронов и предметов обмундирования."),
            Event(id="ev-2", title="Контрольные стрельбы из АК-74 (1-е упражнение)", type="стрельбы", date="21 ноября 2026", time="09:00 – 14:00", location="Войсковой полигон", uniform="Полевая форма, СИЗ", officer="Майор Ковалёв Д. С.", description="Выполнение норматива начальных стрельб на полигоне."),
        ]
        db.add_all(evs)
        db.commit()
