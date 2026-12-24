# EduBot

A real-time educational system connecting an operator dashboard, a smart board display, a .NET backend API, a FastAPI AI service, and a robot display runtime.

## Services & Ports

| Service | Path | Default URL |
| :--- | :--- | :--- |
| Backend API & SignalR Hub | `backend/EduBot.Api` | `http://localhost:5019` |
| AI Service (FastAPI) | `ai` | `http://localhost:8000` |
| Operator App | `frontend/app` | `http://localhost:5173` |
| Smart Board | `frontend/board` | `http://localhost:5174` |
| Robot Runtime | `robot-runtime` | Local `pygame` window |

---

## 1. Prerequisites

Make sure you have the following installed:

* **Git**
* **.NET 10 SDK**
* **Node.js & npm**
* **Python 3.14**
* **PostgreSQL 18** *(local installation **OR** Docker — you only need one of them)*

---

## 2. Clone the Repository

```bash
git clone https://github.com/EduBot-Graduation-Project/EduBot.git
cd EduBot
```

---

## 3. First-Time Configuration

Choose a path for the shared storage folder (for example ~/edubot-storage or C:\edubot-storage)  .NET creates it automatically if it doesn't exist. Just make sure you use the exact same path in all three services.

### Backend (`backend/EduBot.Api`)

Open `appsettings.Development.json.example` → rename it to `appsettings.Development.json`:

```json
{
  "Storage": {
    "RootPath": "/path/to/edubot-storage"
  }
}
```

### AI Service (`ai`)

Open `.env.example` → rename it to `.env` and fill in your values:

```env
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash
GEMINI_FALLBACK_MODEL=gemini-3.5-flash

GEMINI_API_KEY_1=your_tts_api_key_1_here
GEMINI_API_KEY_2=your_tts_api_key_2_here

EDUBOT_STORAGE_ROOT=/path/to/edubot-storage
```

### Robot Runtime (`robot-runtime`)

Copy `.env.example` → rename it to `.env` and fill in your values:

```env
BACKEND_URL=http://localhost:5019
CLASSROOM_ID=your-classroom-guid-here
STORAGE_BASE_PATH=/path/to/edubot-storage
```

---

## 4. Install Dependencies

Run these once after cloning:

### Backend

```bash
dotnet restore backend/EduBot.Api
```

### Frontend (App & Board)

```bash
cd frontend/app && npm install && cd ../..
cd frontend/board && npm install && cd ../..
```

### AI Service

```bash
cd ai
python3 -m venv .venv
source .venv/bin/activate      # Linux / macOS
# .venv\Scripts\activate       # Windows
pip install -r requirements.txt
cd ..
```

### Robot Runtime

```bash
cd robot-runtime
python3 -m venv .venv
source .venv/bin/activate      # Linux / macOS
# .venv\Scripts\activate       # Windows
pip install -r requirements.txt
cd ..
```

---

## 5. Run the Project

### Option A One Command (Linux / macOS / Git Bash)

Give the script execute permission once:

```bash
chmod +x dev.sh
```

* **If you use local PostgreSQL 18** *(no Docker needed)*:

  ```bash
  ./dev.sh
  ```
* **If you want to start PostgreSQL via Docker**:

  ```bash
  ./dev.sh --docker
  ```

`dev.sh` starts all services together and automatically waits for the backend on port `5019` before launching `robot-runtime`. Press `Ctrl+C` to stop everything cleanly.

### Option B Manual (Windows or Separate Terminals)

Open one terminal per service in this order:

1. **Database:** Make sure PostgreSQL 18 is running (locally or via `docker compose up -d`).
2. **Backend:**

   ```bash
   dotnet run --project backend/EduBot.Api
   ```
3. **AI Service:**

   ```bash
   cd ai
   source .venv/bin/activate      # Windows: .venv\Scripts\activate
   fastapi dev main.py
   ```
4. **Operator App:**

   ```bash
   cd frontend/app
   npm run dev
   ```
5. **Smart Board:**

   ```bash
   cd frontend/board
   npm run dev
   ```
6. **Robot Runtime** *(wait until the backend is listening on port `5019`)*:

   ```bash
   cd robot-runtime
   .venv/bin/python main.py       # Windows: .venv\Scripts\python main.py
   ```

---

## 6. Quick Verification

1. Open the Smart Board at `http://localhost:5174` and select your classroom.
2. Confirm the status indicator shows **Connected**.
3. Open the Operator App at `http://localhost:5173`, start a session, and verify live slides appear on the board.

---

## Common Notes

* **Never commit** `.env` or `appsettings.Development.json` — they are ignored by `.gitignore`. Only commit the `.example` files.
* **Keep storage paths consistent:** `Storage:RootPath` (Backend), `EDUBOT_STORAGE_ROOT` (AI), and `STORAGE_BASE_PATH` (Robot Runtime) must all point to the same folder.
* **`ModuleNotFoundError` in Python:** Always run `ai` and `robot-runtime` using their own `.venv` rather than the global Python interpreter.