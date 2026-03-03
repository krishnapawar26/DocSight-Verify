# Bank Statement Generator — Backend Setup Guide
### College Project: OCR Verification System

---

## Project Structure

```
your-project/
│
├── frontend/                  ← Your existing HTML/JS files
│   ├── index.html
│   ├── forms.html
│   ├── script.js              ← Updated with saveToBackend()
│   └── style.css
│
└── bsg-backend/               ← New backend folder
    ├── main.py                ← FastAPI application
    ├── schema.sql             ← PostgreSQL database schema
    ├── requirements.txt       ← Python dependencies
    ├── .env.example           ← Environment variable template
    └── README.md              ← This file
```

---

## Step 1 — Install PostgreSQL

**Windows:** Download from https://www.postgresql.org/download/windows/  
**Mac:**     `brew install postgresql@16`  
**Ubuntu:**  `sudo apt install postgresql postgresql-contrib`

Start the service:
```bash
# Mac
brew services start postgresql@16

# Ubuntu / Linux
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

---

## Step 2 — Create the Database

```bash
# Open the PostgreSQL shell
psql -U postgres

# Inside psql, run:
CREATE DATABASE bsg_db;
\c bsg_db

# Run the schema (creates all 3 tables + indexes + views)
\i /path/to/bsg-backend/schema.sql

# Verify tables were created
\dt

# Exit
\q
```

---

## Step 3 — Configure Environment Variables

```bash
cd bsg-backend
cp .env.example .env
```

Edit `.env`:
```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/bsg_db
FRONTEND_ORIGIN=*
```

Replace `YOUR_PASSWORD` with your PostgreSQL password.

---

## Step 4 — Install Python Dependencies

```bash
cd bsg-backend

# Create a virtual environment (recommended)
python -m venv venv

# Activate it
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install packages
pip install -r requirements.txt
```

---

## Step 5 — Run the Backend Server

```bash
cd bsg-backend
uvicorn main:app --reload --port 8000
```

You should see:
```
INFO:     Uvicorn running on http://127.0.0.1:8000
INFO:     Application startup complete.
```

**Test it:** Open http://localhost:8000/health in your browser.  
You should see: `{"status":"ok","database":"connected"}`

**Swagger UI (auto-generated docs):** http://localhost:8000/docs

---

## Step 6 — Run the Frontend

Open `frontend/index.html` in your browser (or serve with VS Code Live Server).

When you fill the form and click Generate:
1. All 10 statements are rendered on screen ✅
2. A POST request automatically goes to `http://localhost:8000/api/save` ✅
3. You'll see "✅ Saved to DB — Session: sess-..." below the page title ✅

---

## API Endpoints Reference

| Method | Endpoint | What it does |
|--------|----------|-------------|
| GET    | `/health` | Check server + DB connection |
| POST   | `/api/save` | Save a full generation session |
| GET    | `/api/sessions` | List all sessions |
| GET    | `/api/session/{session_id}` | Get all 10 statements for a session |
| GET    | `/api/statement/{id}` | Get one statement + all transactions |
| GET    | `/api/verify?account_number=...` | OCR verification lookup |
| DELETE | `/api/session/{session_id}` | Delete a session |

### Example: OCR Verification

After your OCR tool extracts data from a generated PDF, call:

```
GET http://localhost:8000/api/verify?account_number=123456789012
```

Response:
```json
{
  "found": true,
  "count": 1,
  "records": [
    {
      "statement_id": 3,
      "session_id": "sess-1717845600000-abc123",
      "full_name": "Ravi Kumar",
      "email": "ravi@example.com",
      "bank_name": "State Bank of India",
      "account_number": "123456789012",
      "opening_balance": 52000.00,
      "closing_balance": 68400.00,
      "total_credits": 25800.00,
      "total_debits": 9400.00,
      ...
    }
  ]
}
```

Compare the OCR-extracted values against `opening_balance`, `closing_balance`, `total_credits`, `total_debits` from the DB.

---

## Database Schema Overview

```
users
  id | full_name | dob | email | mobile | address | created_at

bank_statements
  id | user_id (FK) | session_id | bank_name | bank_short | ifsc_code
   | account_number | account_type | branch
   | statement_from | statement_to
   | opening_balance | closing_balance | total_credits | total_debits
   | created_at

transactions
  id | statement_id (FK) | txn_date | description | reference_no
   | credit_amount | debit_amount | balance | txn_type (CR/DR)
   | created_at
```

**Relationships:**
- One `user` → many `bank_statements` (via session_id, 10 per session)
- One `bank_statement` → many `transactions` (12–17 per statement)
- CASCADE DELETE: deleting a user removes all their statements and transactions

---

## Useful SQL Queries

```sql
-- See all sessions
SELECT * FROM v_session_summary;

-- See all statements for a session
SELECT * FROM v_statement_overview WHERE session_id = 'sess-xxx';

-- Get all transactions for one statement
SELECT * FROM transactions WHERE statement_id = 5 ORDER BY txn_date;

-- Find by account number (for OCR verification)
SELECT * FROM v_statement_overview WHERE account_number = '123456789012';

-- Count total transactions stored
SELECT COUNT(*) FROM transactions;

-- Delete all data (reset for testing)
TRUNCATE users CASCADE;
```

---

## How Frontend Talks to Backend

```
User clicks "Generate"
        │
        ▼
generateForms() runs
  ├── Renders all 10 statement HTMLs  → User sees statements instantly
  └── Calls saveToBackend()           → Runs in background
              │
              ▼
        fetch POST /api/save
              │
        ┌─────┴─────┐
        │  FastAPI   │
        │  main.py   │
        └─────┬─────┘
              │
        INSERT users
        INSERT bank_statements (×10)
        INSERT transactions (×10×~14)
              │
              ▼
        "✅ Saved to DB" shown on page
```

The frontend sends **one JSON payload** containing:
- User info
- All 10 bank statements (metadata)
- All transactions (~140 rows total)

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `database: "unreachable"` | PostgreSQL not running. Check `pg_ctl status` |
| `⚠️ Backend not connected` | FastAPI server not running. Run `uvicorn main:app --reload` |
| CORS error in browser | Check `FRONTEND_ORIGIN=*` in `.env` |
| `psycopg2 not found` | Run `pip install psycopg2-binary` |
| Port 8000 in use | Run `uvicorn main:app --port 8001` and update `API_BASE` in `script.js` |