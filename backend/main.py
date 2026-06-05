"""
Student Attendance — AI Facial Recognition Attendance System
FastAPI Backend · Python 3.10+
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import logging

from routes import auth, students, faces, attendance, analytics
from database.connection import engine, Base

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("student_attendance")


@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    logger.info("✓ Database tables initialized")
    logger.info("✓ Student Attendance API v2.4.0 started")
    yield
    logger.info("✓ Student Attendance API shutting down")


app = FastAPI(
    title="Student Attendance API",
    description="AI-powered Facial Recognition Attendance System",
    version="2.4.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(students.router, prefix="/api/v1/students", tags=["Students"])
app.include_router(faces.router, prefix="/api/v1/faces", tags=["Face Engine"])
app.include_router(attendance.router, prefix="/api/v1/attendance", tags=["Attendance"])
app.include_router(analytics.router, prefix="/api/v1/analytics", tags=["Analytics"])


@app.get("/api/v1/health")
async def health():
    return {
        "status": "online",
        "version": "2.4.0",
        "engine": "Student Attendance Face Recognition",
    }


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)