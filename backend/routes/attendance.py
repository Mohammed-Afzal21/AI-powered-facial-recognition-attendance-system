from fastapi import APIRouter, Depends, Query, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from pydantic import BaseModel
from typing import Optional
import csv
import io
from datetime import datetime

from database.connection import get_db, AttendanceModel, StudentModel
from routes.auth import verify_token

router = APIRouter()


class AttendanceRecord(BaseModel):
    id: int
    student_id: str
    student_name: str
    department: str
    date: str
    time_in: Optional[str] = None
    confidence: Optional[float] = None
    status: str

    class Config:
        from_attributes = True


@router.get("/")
async def list_attendance(
    date_filter: Optional[str] = Query(None, alias="date"),
    department: Optional[str] = Query(None),
    student_id: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    limit: int = Query(50, le=200),
    db: AsyncSession = Depends(get_db),
    _=Depends(verify_token),
):
    # Build query with proper SQL filtering
    stmt = (
        select(AttendanceModel, StudentModel)
        .join(StudentModel, AttendanceModel.student_id == StudentModel.student_id)
    )

    if date_filter:
        stmt = stmt.where(AttendanceModel.date == date_filter)
    if department:
        stmt = stmt.where(StudentModel.department == department)
    if student_id:
        stmt = stmt.where(AttendanceModel.student_id == student_id)
    if search:
        search_term = f"%{search.lower()}%"
        stmt = stmt.where(
            and_(
                func.lower(StudentModel.name).like(search_term) |
                func.lower(AttendanceModel.student_id).like(search_term)
            )
        )

    # Get total count
    count_stmt = select(func.count()).select_from(stmt.subquery())
    total_result = await db.execute(count_stmt)
    total = total_result.scalar_one()

    # Pagination
    stmt = stmt.order_by(AttendanceModel.date.desc(), AttendanceModel.time_in.desc())
    stmt = stmt.offset((page - 1) * limit).limit(limit)

    result = await db.execute(stmt)
    rows = result.all()

    records = []
    for att, stu in rows:
        records.append({
            "id": att.id,
            "student_id": att.student_id,
            "student_name": stu.name,
            "department": stu.department or "N/A",
            "date": att.date,
            "time_in": att.time_in,
            "confidence": float(att.confidence) if att.confidence is not None else None,
            "status": att.status,
        })

    return {
        "total": total,
        "page": page,
        "limit": limit,
        "records": records
    }


@router.get("/today/summary")
async def today_summary(db: AsyncSession = Depends(get_db), _=Depends(verify_token)):
    today = datetime.now().strftime("%Y-%m-%d")   # Use local time

    # Count present students today
    present_count = await db.execute(
        select(func.count(AttendanceModel.id)).where(AttendanceModel.date == today)
    )
    present = present_count.scalar_one()

    total_students = await db.execute(select(func.count(StudentModel.id)))
    total = total_students.scalar_one()

    return {
        "date": today,
        "present": present,
        "absent": total - present,
        "total": total,
        "rate": round((present / max(total, 1)) * 100, 1),
    }


class ManualMark(BaseModel):
    student_id: str
    date: str
    status: str = "present"


@router.post("/mark", status_code=201)
async def mark_manual(
    body: ManualMark,
    db: AsyncSession = Depends(get_db),
    _=Depends(verify_token),
):
    # Check if already marked
    existing = await db.execute(
        select(AttendanceModel).where(
            AttendanceModel.student_id == body.student_id,
            AttendanceModel.date == body.date
        )
    )

    if existing.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="Attendance already marked for this date")

    record = AttendanceModel(
        student_id=body.student_id,
        date=body.date,
        time_in=datetime.now().strftime("%H:%M:%S"),
        status=body.status,
        confidence=None,
        session_id="manual",
    )
    db.add(record)
    await db.commit()

    return {"status": "marked", "student_id": body.student_id, "date": body.date}


@router.get("/export/csv")
async def export_csv(
    date_filter: Optional[str] = Query(None, alias="date"),
    department: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
    _=Depends(verify_token),
):
    stmt = (
        select(AttendanceModel, StudentModel)
        .join(StudentModel, AttendanceModel.student_id == StudentModel.student_id)
        .order_by(AttendanceModel.date.desc(), AttendanceModel.time_in.desc())
    )

    if date_filter:
        stmt = stmt.where(AttendanceModel.date == date_filter)
    if department:
        stmt = stmt.where(StudentModel.department == department)

    result = await db.execute(stmt)
    rows = result.all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["Student ID", "Name", "Department", "Year", "Date", "Time In", "Confidence %", "Status"])

    for att, stu in rows:
        writer.writerow([
            att.student_id,
            stu.name,
            stu.department or "",
            stu.year or "",
            att.date,
            att.time_in or "-",
            f"{float(att.confidence):.1f}" if att.confidence is not None else "-",
            att.status,
        ])

    output.seek(0)
    filename = f"attendance_{date_filter or 'all'}_{datetime.now().strftime('%Y%m%d')}.csv"

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )