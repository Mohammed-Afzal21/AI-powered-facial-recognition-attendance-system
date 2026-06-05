# ⬡ NeuralID — AI Facial Recognition Attendance System

> A production-grade, cyberpunk-themed attendance management platform powered by real-time AI face recognition. Built with FastAPI, React, OpenCV, and face_recognition.

![NeuralID Banner](https://img.shields.io/badge/NeuralID-v2.4.0-00d4ff?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+PC9zdmc+)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=flat-square)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square)](https://react.dev)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=flat-square)](https://python.org)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat-square)](https://mysql.com)

---

## ✦ Features

| Module | Description |
|--------|-------------|
| 🔐 **Auth** | JWT-based admin login with bcrypt password hashing |
| 👤 **Students** | Full CRUD — add, edit, delete, manage student profiles |
| 📸 **Face Registration** | Webcam capture of 60 face samples → dlib face encodings |
| ⚡ **Live Recognition** | Real-time multi-face detection with confidence scoring |
| ✅ **Auto Attendance** | Marks present instantly, deduplicates per session |
| 🛡️ **Anti-Spoofing** | Laplacian variance liveness detection |
| 📊 **Analytics** | Charts: weekly trends, monthly rates, dept breakdowns |
| 📋 **Attendance Mgmt** | Filter by date/dept/student, export CSV |
| 🌑 **Cyberpunk UI** | Dark glassmorphism theme with neon accents |

---

## 🏗️ Architecture

```
neuralid/
├── backend/                   # Python FastAPI
│   ├── main.py                # App entry, router registration
│   ├── routes/
│   │   ├── auth.py            # JWT login/logout
│   │   ├── students.py        # Student CRUD
│   │   ├── faces.py           # Registration + live recognition
│   │   ├── attendance.py      # Records + CSV export
│   │   └── analytics.py      # Charts & stats
│   ├── face_engine/
│   │   └── recognizer.py      # Core AI engine (OpenCV + face_recognition)
│   ├── database/
│   │   ├── connection.py      # SQLAlchemy async + ORM models
│   │   ├── schema.sql         # MySQL DDL
│   │   └── seed.py            # Sample data seeder
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/                  # React + Vite
│   ├── src/
│   │   ├── pages/             # Login, Dashboard, Students, Register, Live, Attendance, Analytics, Settings
│   │   ├── components/        # Reusable UI components
│   │   ├── layouts/           # AppLayout, AuthLayout
│   │   ├── hooks/             # useWebcam, useAttendance, useToast
│   │   ├── services/          # api.js (Axios + interceptors)
│   │   └── utils/             # helpers, formatters
│   ├── package.json
│   └── vite.config.js
│
└── index.html                 # ← Standalone demo (open this first!)
```

---

## 🚀 Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- MySQL 8.0
- CMake (required by dlib/face_recognition)
- Webcam

### 1. Open the Live Demo

Just double-click `index.html` — the full UI runs in-browser with mock data. No setup needed.

```
Login: admin@neuralid.ai  /  any password
```

---

### 2. Backend Setup

```bash
# Clone and enter backend
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
# Note: face_recognition requires CMake + dlib — see troubleshooting below

# Configure environment
cp .env.example .env
# Edit .env with your MySQL credentials and JWT secret

# Set up database
mysql -u root -p < database/schema.sql

# Seed sample data
python database/seed.py

# Start the API server
python main.py
# → http://localhost:8000
# → API docs: http://localhost:8000/api/docs
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure API URL
echo "VITE_API_URL=http://localhost:8000/api/v1" > .env.local

# Start dev server
npm run dev
# → http://localhost:5173
```

---

## 🤖 AI Engine Details

### Face Registration Flow
```
Webcam → Capture 60 frames
       → face_recognition.face_locations() [HoG detector]
       → face_recognition.face_encodings() [128-dim vectors]
       → Average pool + store in MySQL (pickled numpy)
       → Mark student as enrolled
```

### Recognition Flow
```
Live frame → Resize to 50% [speed]
           → Detect all face locations
           → Extract 128-dim encodings
           → Compare against all stored encodings (euclidean distance)
           → Threshold 0.40 → match / no-match
           → Liveness check (Laplacian variance > 80)
           → Mark attendance in DB if new
```

### Anti-Spoofing
Basic liveness detection using texture analysis:
- Extracts face ROI from frame
- Computes Laplacian variance of the grayscale crop
- Real faces: high variance (sharp edges, skin texture)
- Printed photos/screens: low variance (flat, blurry)
- Threshold: `variance > 80` → live face

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/auth/login` | Admin login → JWT |
| `GET`  | `/api/v1/students` | List all students |
| `POST` | `/api/v1/students` | Create student |
| `PUT`  | `/api/v1/students/{id}` | Update student |
| `DELETE` | `/api/v1/students/{id}` | Delete student |
| `POST` | `/api/v1/faces/register/start` | Begin face capture session |
| `POST` | `/api/v1/faces/register/frame` | Send one webcam frame |
| `POST` | `/api/v1/faces/register/finish` | Save encodings, enroll student |
| `POST` | `/api/v1/faces/session/start` | Start live recognition |
| `POST` | `/api/v1/faces/session/{id}/recognize` | Recognize frame, mark attendance |
| `GET`  | `/api/v1/attendance` | List attendance records |
| `GET`  | `/api/v1/attendance/export/csv` | Download CSV |
| `GET`  | `/api/v1/analytics/overview` | Dashboard stats |
| `GET`  | `/api/v1/analytics/weekly` | 7-day chart data |
| `GET`  | `/api/v1/analytics/by-department` | Dept breakdown |

Full interactive docs: `http://localhost:8000/api/docs`

---

## 🎨 UI Pages

| Page | Route | Description |
|------|-------|-------------|
| Login | `/login` | Secure admin authentication |
| Dashboard | `/` | Stats, charts, live log |
| Students | `/students` | CRUD with search + filter |
| Register Face | `/register` | Webcam capture UI |
| Live Scanner | `/live` | Real-time recognition feed |
| Attendance | `/attendance` | Records table + CSV export |
| Analytics | `/analytics` | Deep dive charts |
| Settings | `/settings` | AI + DB + Auth config |

---

## 🔧 Troubleshooting

### face_recognition installation fails
```bash
# macOS
brew install cmake
pip install dlib face_recognition

# Ubuntu/Debian
sudo apt-get install cmake libopenblas-dev liblapack-dev
pip install dlib face_recognition

# Windows — use pre-built wheel
pip install https://github.com/jloh02/dlib/releases/download/v19.22/dlib-19.22.99-cp310-cp310-win_amd64.whl
pip install face_recognition
```

### MySQL async driver
```bash
pip install aiomysql
# or
pip install PyMySQL asyncio
```

### Camera permissions (browser)
The live demo uses mock data. For real webcam, run the full React app over HTTPS or localhost.

---

## 🛡️ Security Notes

- JWT tokens expire in 24 hours (configurable via `JWT_EXPIRY_HRS`)
- All passwords hashed with bcrypt (12 rounds)
- Face encodings stored as binary blobs — not raw images
- Anti-duplicate logic prevents replay attacks within a session
- Change `JWT_SECRET` and `DB_PASS` before production deployment

---

## 📦 Tech Stack

**Backend**
- FastAPI 0.111 — async Python web framework
- SQLAlchemy 2.0 (async) — ORM + connection pooling
- face_recognition 1.3 — dlib-based 128D face embeddings
- OpenCV 4.9 — frame processing + liveness detection
- PyJWT + bcrypt — auth

**Frontend**
- React 18 + Vite 5 — SPA framework
- Recharts 2.12 — attendance charts
- Framer Motion 11 — animations
- Axios 1.7 — HTTP client
- Syne + JetBrains Mono — typography

**Database**
- MySQL 8.0 — relational storage
- aiomysql — async MySQL driver

---

## 📄 License

MIT © 2025 NeuralID Project
