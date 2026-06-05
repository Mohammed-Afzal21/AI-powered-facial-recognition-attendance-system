import cv2
import face_recognition
import numpy as np
import pickle
import logging
import os
from pathlib import Path
from dataclasses import dataclass
from typing import Optional, List

logger = logging.getLogger("neuralid.face_engine")

DATASET_DIR = Path("face_data/dataset")
DATASET_DIR.mkdir(parents=True, exist_ok=True)


@dataclass
class FaceDetection:
    student_id: str
    name: str
    confidence: float
    bbox: list
    is_liveness: bool
    encoding: list


class FaceEngine:
    def __init__(self):
        self.threshold = float(os.getenv("FACE_THRESHOLD", 0.55))
        self.model = os.getenv("FACE_MODEL", "hog")  # hog or cnn
        self.known_encodings: dict[str, list] = {}
        self.load_all_encodings()

    def load_all_encodings(self):
        self.known_encodings = {}
        for pkl in DATASET_DIR.glob("*.pkl"):
            student_id = pkl.stem
            try:
                with open(pkl, "rb") as f:
                    self.known_encodings[student_id] = pickle.load(f)
            except Exception as e:
                logger.error(f"Error loading {pkl}: {e}")

    def save_encoding(self, student_id: str, encodings: list):
        path = DATASET_DIR / f"{student_id}.pkl"
        with open(path, "wb") as f:
            pickle.dump(encodings, f)
        self.known_encodings[student_id] = encodings

    def capture_from_bytes(self, image_bytes: bytes) -> Optional[np.ndarray]:
        """Used during registration"""
        try:
            arr = np.frombuffer(image_bytes, np.uint8)
            frame = cv2.imdecode(arr, cv2.IMREAD_COLOR)
            if frame is None:
                return None

            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            locations = face_recognition.face_locations(rgb, model=self.model)

            if not locations:
                return None

            encodings = face_recognition.face_encodings(rgb, [locations[0]])
            return encodings[0] if encodings else None

        except Exception as e:
            logger.error(f"Capture error: {e}")
            return None

    def recognize_frame(self, image_bytes: bytes, student_lookup: dict) -> List[FaceDetection]:
        """Main recognition function used in Live Scanner"""
        try:
            arr = np.frombuffer(image_bytes, np.uint8)
            frame = cv2.imdecode(arr, cv2.IMREAD_COLOR)
            if frame is None:
                return []

            rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)

            # Resize for better performance (but keep accuracy)
            small_rgb = cv2.resize(rgb, (0, 0), fx=0.5, fy=0.5)

            locations = face_recognition.face_locations(small_rgb, model="hog")
            encodings = face_recognition.face_encodings(small_rgb, locations)

            results = []

            for enc, loc in zip(encodings, locations):
                best_match_id = "UNKNOWN"
                best_conf = 0.0

                for sid, known_encs in self.known_encodings.items():
                    if not known_encs:
                        continue
                    distances = face_recognition.face_distance(known_encs, enc)
                    min_dist = float(np.min(distances))
                    confidence = max(0.0, (1 - min_dist)) * 100

                    if min_dist <= self.threshold and confidence > best_conf:
                        best_conf = confidence
                        best_match_id = sid

                # Scale bounding box back to original size
                bbox = [int(v * 2) for v in loc]  # top, right, bottom, left

                results.append(FaceDetection(
                    student_id=best_match_id,
                    name=student_lookup.get(best_match_id, "Unknown"),
                    confidence=round(best_conf, 2),
                    bbox=bbox,
                    is_liveness=True,  # Simplified for now
                    encoding=enc.tolist()
                ))

            return results

        except Exception as e:
            logger.error(f"Recognition error: {e}")
            return []


_engine = None


def get_engine():
    global _engine
    if _engine is None:
        _engine = FaceEngine()
    return _engine