from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from datetime import datetime, timedelta
import uuid
import pickle
import logging

from database.connection import (
    get_db,
    StudentModel,
    FaceEncodingModel,
    AttendanceModel,
)

from face_engine.recognizer import get_engine
from routes.auth import verify_token

logger = logging.getLogger(__name__)

router = APIRouter(tags=["Faces"])

_capture_sessions = {}
_live_sessions = {}

SESSION_TIMEOUT_MINUTES = 15
MAX_IMAGE_SIZE = 5 * 1024 * 1024


def now_utc():
    return datetime.utcnow()


def is_session_expired(created_at: datetime) -> bool:
    return now_utc() - created_at > timedelta(minutes=SESSION_TIMEOUT_MINUTES)


def cleanup_expired_sessions():
    expired_capture = [
        sid
        for sid, data in _capture_sessions.items()
        if is_session_expired(data["created_at"])
    ]
    for sid in expired_capture:
        _capture_sessions.pop(sid, None)

    expired_live = [
        sid
        for sid, data in _live_sessions.items()
        if is_session_expired(data["created_at"])
    ]
    for sid in expired_live:
        _live_sessions.pop(sid, None)


@router.post("/register/start")
async def start_reg(
    student_id: str = Form(...),
    db: AsyncSession = Depends(get_db),
    _=Depends(verify_token),
):
    try:
        cleanup_expired_sessions()

        result = await db.execute(
            select(StudentModel).where(StudentModel.student_id == student_id)
        )
        student = result.scalar_one_or_none()

        if not student:
            raise HTTPException(status_code=404, detail="Student not found")

        sid = str(uuid.uuid4())
        _capture_sessions[sid] = {
            "student_id": student_id,
            "encodings": [],
            "created_at": now_utc(),
        }

        logger.info(f"Registration session started: {sid}")
        return {"status": "success", "session_id": sid}

    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Start registration failed")
        raise HTTPException(status_code=500, detail=f"Failed to start session: {str(e)}")


@router.post("/register/frame")
async def reg_frame(
    session_id: str = Form(...),
    frame: UploadFile = File(...),
    _=Depends(verify_token),
):
    cleanup_expired_sessions()

    sess = _capture_sessions.get(session_id)
    if not sess:
        raise HTTPException(status_code=400, detail="Session expired or invalid")

    img = await frame.read()
    if not img:
        raise HTTPException(status_code=400, detail="Empty image received")
    if len(img) > MAX_IMAGE_SIZE:
        raise HTTPException(status_code=413, detail="Image too large")

    try:
        enc = get_engine().capture_from_bytes(img)
    except Exception as e:
        logger.exception("Capture failed")
        raise HTTPException(status_code=500, detail=f"Face capture failed: {str(e)}")

    if enc is not None:
        sess["encodings"].append(enc.tolist())
        return {"status": "success", "success": True, "count": len(sess["encodings"])}

    return {
        "status": "success",
        "success": False,
        "count": len(sess["encodings"]),
        "message": "No face detected",
    }


@router.post("/register/finish")
async def reg_finish(
    session_id: str = Form(...),
    db: AsyncSession = Depends(get_db),
    _=Depends(verify_token),
):
    cleanup_expired_sessions()

    sess = _capture_sessions.get(session_id)
    if not sess:
        raise HTTPException(status_code=400, detail="Session expired or invalid")

    if not sess.get("encodings"):
        _capture_sessions.pop(session_id, None)
        raise HTTPException(status_code=400, detail="No faces captured")

    student_id = sess["student_id"]

    try:
        result = await db.execute(
            select(StudentModel).where(StudentModel.student_id == student_id)
        )
        student = result.scalar_one_or_none()

        if not student:
            raise HTTPException(status_code=404, detail="Student not found")

        existing_face = await db.execute(
            select(FaceEncodingModel).where(FaceEncodingModel.student_id == student_id)
        )
        old_face = existing_face.scalar_one_or_none()

        if old_face:
            old_face.encoding = pickle.dumps(sess["encodings"])
        else:
            db.add(
                FaceEncodingModel(
                    student_id=student_id,
                    encoding=pickle.dumps(sess["encodings"]),
                )
            )

        student.enrolled = True

        get_engine().save_encoding(student_id, sess["encodings"])
        get_engine().load_all_encodings()

        await db.commit()

        _capture_sessions.pop(session_id, None)

        return {
            "status": "success",
            "message": "Registration finalized",
            "student_id": student_id,
        }

    except HTTPException:
        raise
    except Exception as e:
        await db.rollback()
        logger.exception("Finalize failed")
        raise HTTPException(status_code=500, detail=f"Finalize failed: {str(e)}")


@router.post("/register/cancel")
async def cancel_registration(
    session_id: str = Form(...),
    _=Depends(verify_token),
):
    _capture_sessions.pop(session_id, None)
    return {"status": "success", "message": "Registration session cancelled"}


@router.post("/session/start")
async def start_live(
    _=Depends(verify_token),
):
    cleanup_expired_sessions()

    sid = str(uuid.uuid4())
    _live_sessions[sid] = {
        "recognized_ids": set(),
        "created_at": now_utc(),
    }

    logger.info(f"Live session started: {sid}")
    return {"status": "success", "session_id": sid}


@router.post("/session/{session_id}/recognize")
async def recognize(
    session_id: str,
    frame: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    _=Depends(verify_token),
):
    cleanup_expired_sessions()

    live_data = _live_sessions.get(session_id)
    if not live_data:
        raise HTTPException(status_code=400, detail="Invalid or expired session")

    result = await db.execute(
        select(
            StudentModel.student_id,
            StudentModel.name,
            StudentModel.department,
        )
    )

    lookup = {}
    for row in result.all():
        lookup[row.student_id.upper()] = {
            "name": row.name,
            "department": row.department or "N/A",
        }

    img = await frame.read()
    if not img:
        raise HTTPException(status_code=400, detail="Empty image received")

    detections = get_engine().recognize_frame(img, lookup)

    today = datetime.now().strftime("%Y-%m-%d")
    current_time = datetime.now().strftime("%H:%M:%S")

    final_results = []

    for det in detections:
        marked = False
        normalized_id = det.student_id.upper() if det.student_id != "UNKNOWN" else "UNKNOWN"

        if (
            normalized_id != "UNKNOWN"
            and normalized_id not in live_data["recognized_ids"]
        ):
            stmt = select(AttendanceModel).where(
                AttendanceModel.student_id == det.student_id,
                AttendanceModel.date == today,
            )
            exists = await db.execute(stmt)
            existing_attendance = exists.scalar_one_or_none()

            if not existing_attendance:
                db.add(
                    AttendanceModel(
                        student_id=det.student_id,
                        date=today,
                        time_in=current_time,
                        confidence=det.confidence,
                        status="present",
                    )
                )
                live_data["recognized_ids"].add(normalized_id)
                marked = True

        if normalized_id == "UNKNOWN":
            final_results.append(
                {
                    "student_id": "UNKNOWN",
                    "name": "Unknown",
                    "department": "N/A",
                    "confidence": det.confidence,
                    "marked_attendance": False,
                    "bbox": det.bbox,
                }
            )
        else:
            student_data = lookup.get(normalized_id)
            final_results.append(
                {
                    "student_id": det.student_id,
                    "name": student_data["name"] if student_data else det.name,
                    "department": student_data["department"] if student_data else "N/A",
                    "confidence": det.confidence,
                    "marked_attendance": marked,
                    "bbox": det.bbox,
                }
            )

    await db.commit()

    return {"status": "success", "detections": final_results}


@router.post("/session/stop")
async def stop_live(
    session_id: str = Form(...),
    _=Depends(verify_token),
):
    _live_sessions.pop(session_id, None)
    return {"status": "success", "message": "Live session stopped"}