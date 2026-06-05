from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, LargeBinary
from datetime import datetime
from dotenv import load_dotenv
import os

load_dotenv()

DB_URL = (
    f"mysql+aiomysql://{os.getenv('DB_USER', 'root')}:"
    f"{os.getenv('DB_PASS', 'Password21')}"
    f"@{os.getenv('DB_HOST', 'localhost')}:"
    f"{os.getenv('DB_PORT', '3306')}/"
    f"{os.getenv('DB_NAME', 'neuralid_db')}"
)

engine = create_async_engine(
    DB_URL,
    echo=False
)

AsyncSessionLocal = sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False
)


class Base(DeclarativeBase):
    pass


class AdminModel(Base):
    __tablename__ = "admins"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(120), unique=True, nullable=False, index=True)
    password = Column(String(255), nullable=False)
    name = Column(String(80))
    created = Column(DateTime, default=datetime.utcnow)


class StudentModel(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(String(20), unique=True, nullable=False, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(120), unique=True, nullable=True)
    department = Column(String(80))
    year = Column(String(20), nullable=True)
    enrolled = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )


class FaceEncodingModel(Base):
    __tablename__ = "face_encodings"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(String(20), unique=True, nullable=False, index=True)
    encoding = Column(
        LargeBinary(length=16 * 1024 * 1024),
        nullable=False
    )
    created_at = Column(DateTime, default=datetime.utcnow)


class AttendanceModel(Base):
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(String(20), nullable=False, index=True)
    date = Column(String(10), nullable=False, index=True)
    time_in = Column(String(8))
    confidence = Column(Float)
    session_id = Column(String(36))
    status = Column(String(20), default="present")
    created_at = Column(DateTime, default=datetime.utcnow)


async def get_db():
    async with AsyncSessionLocal() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise