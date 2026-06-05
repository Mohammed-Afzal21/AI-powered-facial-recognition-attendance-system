from fastapi import APIRouter, HTTPException, Depends, Query
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from typing import Optional

from database.connection import get_db, StudentModel
from routes.auth import verify_token

router = APIRouter()


class StudentIn(BaseModel):
    student_id: str
    name: str
    email: str
    department: str
    year: str


class StudentOut(BaseModel):
    id: int
    student_id: str
    name: str
    email: str
    department: str
    year: str
    enrolled: bool

    class Config:
        from_attributes = True


@router.get("/", response_model=list[StudentOut])
async def list_students(
    search: Optional[str] = Query(None),
    department: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    _=Depends(verify_token),
):
    result = await db.execute(select(StudentModel))
    students = result.scalars().all()

    if search:
        q = search.lower()
        students = [
            s for s in students
            if q in s.name.lower() or q in s.student_id.lower() or q in s.email.lower()
        ]

    if department:
        students = [s for s in students if s.department == department]

    return students


@router.get("/{student_id}", response_model=StudentOut)
async def get_student(
    student_id: str,
    db: AsyncSession = Depends(get_db),
    _=Depends(verify_token),
):
    result = await db.execute(select(StudentModel).where(StudentModel.student_id == student_id))
    student = result.scalar_one_or_none()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    return student


@router.post("/", response_model=StudentOut, status_code=201)
async def create_student(
    body: StudentIn,
    db: AsyncSession = Depends(get_db),
    _=Depends(verify_token),
):
    result = await db.execute(select(StudentModel).where(StudentModel.student_id == body.student_id))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Student ID already exists")

    student = StudentModel(**body.model_dump())
    db.add(student)
    await db.commit()
    await db.refresh(student)
    return student


@router.put("/{student_id}", response_model=StudentOut)
async def update_student(
    student_id: str,
    body: StudentIn,
    db: AsyncSession = Depends(get_db),
    _=Depends(verify_token),
):
    result = await db.execute(select(StudentModel).where(StudentModel.student_id == student_id))
    student = result.scalar_one_or_none()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    for key, value in body.model_dump().items():
        setattr(student, key, value)

    await db.commit()
    await db.refresh(student)
    return student


@router.delete("/{student_id}", status_code=204)
async def delete_student(
    student_id: str,
    db: AsyncSession = Depends(get_db),
    _=Depends(verify_token),
):
    result = await db.execute(select(StudentModel).where(StudentModel.student_id == student_id))
    student = result.scalar_one_or_none()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    await db.delete(student)
    await db.commit()