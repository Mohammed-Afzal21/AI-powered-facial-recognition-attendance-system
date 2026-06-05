from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime, timedelta

from database.connection import get_db, AttendanceModel, StudentModel
from routes.auth import verify_token

router = APIRouter()


@router.get("/overview")
async def overview(db: AsyncSession = Depends(get_db), _=Depends(verify_token)):
    total_students = (await db.execute(select(func.count(StudentModel.id)))).scalar_one()
    enrolled = (
        await db.execute(select(func.count(StudentModel.id)).where(StudentModel.enrolled == True))
    ).scalar_one()

    today = datetime.utcnow().strftime("%Y-%m-%d")
    present_today = (
        await db.execute(select(func.count(AttendanceModel.id)).where(AttendanceModel.date == today))
    ).scalar_one()

    return {
        "total_students": total_students,
        "enrolled_students": enrolled,
        "present_today": present_today,
        "absent_today": total_students - present_today,
        "attendance_rate_today": round(present_today / max(total_students, 1) * 100, 1),
    }


@router.get("/weekly")
async def weekly(db: AsyncSession = Depends(get_db), _=Depends(verify_token)):
    today = datetime.utcnow().date()
    total = (await db.execute(select(func.count(StudentModel.id)))).scalar_one()

    data = []
    for i in range(6, -1, -1):
        day = (today - timedelta(days=i)).strftime("%Y-%m-%d")
        count = (
            await db.execute(select(func.count(AttendanceModel.id)).where(AttendanceModel.date == day))
        ).scalar_one()
        data.append({"date": day, "present": count, "absent": total - count})

    return data


@router.get("/monthly")
async def monthly(db: AsyncSession = Depends(get_db), _=Depends(verify_token)):
    total = (await db.execute(select(func.count(StudentModel.id)))).scalar_one()
    today = datetime.utcnow()

    data = []
    for i in range(9, -1, -1):
        month_date = today.replace(day=1) - timedelta(days=i * 30)
        month_str = month_date.strftime("%Y-%m")
        count = (
            await db.execute(
                select(func.count(AttendanceModel.id)).where(AttendanceModel.date.like(f"{month_str}%"))
            )
        ).scalar_one()

        days_in_month = 22
        rate = round(count / max(total * days_in_month, 1) * 100, 1)
        data.append({"month": month_date.strftime("%b"), "rate": min(rate, 100)})

    return data


@router.get("/by-department")
async def by_department(db: AsyncSession = Depends(get_db), _=Depends(verify_token)):
    result = await db.execute(select(StudentModel))
    students = result.scalars().all()

    dept_map = {}
    for s in students:
        dept_map.setdefault(s.department, {"total": 0, "enrolled": 0})
        dept_map[s.department]["total"] += 1
        if s.enrolled:
            dept_map[s.department]["enrolled"] += 1

    today = datetime.utcnow().strftime("%Y-%m-%d")
    result2 = await db.execute(select(AttendanceModel).where(AttendanceModel.date == today))
    attendance_today = result2.scalars().all()

    student_dept = {s.student_id: s.department for s in students}
    dept_present = {}

    for att in attendance_today:
        dept = student_dept.get(att.student_id, "Unknown")
        dept_present[dept] = dept_present.get(dept, 0) + 1

    data = []
    for dept, info in dept_map.items():
        present = dept_present.get(dept, 0)
        rate = round(present / max(info["total"], 1) * 100, 1)
        data.append({
            "department": dept,
            "total": info["total"],
            "present": present,
            "rate": rate,
        })

    return sorted(data, key=lambda x: x["rate"], reverse=True)


@router.get("/top-students")
async def top_students(limit: int = 10, db: AsyncSession = Depends(get_db), _=Depends(verify_token)):
    result = await db.execute(
        select(AttendanceModel.student_id, func.count(AttendanceModel.id).label("count"))
        .group_by(AttendanceModel.student_id)
        .order_by(func.count(AttendanceModel.id).desc())
        .limit(limit)
    )
    rows = result.all()

    student_result = await db.execute(select(StudentModel))
    students = {s.student_id: s for s in student_result.scalars().all()}

    data = []
    for student_id, count in rows:
        student = students.get(student_id)
        if student:
            data.append({
                "student_id": student_id,
                "name": student.name,
                "department": student.department,
                "days_present": count,
            })

    return data