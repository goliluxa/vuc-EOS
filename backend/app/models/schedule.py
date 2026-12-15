from uuid import uuid4

from sqlalchemy import Boolean, Column, Date, String

from ..database import Base


class ScheduleEntry(Base):
    __tablename__ = "schedule_entries"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid4()))
    day = Column(Date, nullable=False, index=True)
    starts_at = Column(String(5), nullable=False)
    ends_at = Column(String(5), nullable=False)
    discipline = Column(String(255), nullable=False)
    instructor = Column(String(128), nullable=False)
    location = Column(String(255), nullable=False)
    study_group = Column(String(128), nullable=False, default="")
    platoon = Column(String(128), nullable=False, default="")
    cancelled = Column(Boolean, nullable=False, default=False)
