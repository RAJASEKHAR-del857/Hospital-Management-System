# Fix Applied: "Access denied for user 'root'@'localhost' (using password: NO)"

## Root cause
Your backend was missing a real `.env` file inside the `backend/` folder.
Only `.env.example` existed. Because of this, `dotenv.config()` in
`config/db.js` found nothing to load, so these fallback defaults kicked in:

```js
user: process.env.DB_USER || 'root',
password: process.env.DB_PASSWORD || '',   // <-- empty password
```

MySQL then rejected the connection as `root` with no password — which is
exactly the error you saw on **both** Login and Register, because both
routes hit the same broken DB connection pool.

This matches what commonly happens on Windows: File Explorer hides known
extensions by default, so a file saved as `.env` can silently become
`.env.txt`. Run this in PowerShell inside `backend/` to check:

```powershell
Get-ChildItem -Force
```

If you see `.env.txt` instead of `.env`, rename it:

```powershell
Rename-Item .env.txt .env
```

## Fix
1. Create `backend/.env` (copy `.env.example` and fill in your real MySQL password):

```
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_actual_mysql_root_password
DB_NAME=hospital_db
DB_PORT=3306

JWT_SECRET=change_this_to_a_long_random_secret
JWT_EXPIRES_IN=8h
```

2. Create the database and load the schema (creates tables + demo users):

```bash
mysql -u root -p < backend/sql/schema.sql
```

3. Create `frontend/.env`:

```
VITE_API_URL=http://localhost:5000/api
```

## Verified working (tested end-to-end in a clean sandbox)
- `npm install` in `backend/` — OK
- MySQL schema load — OK (6 seed users, departments, appointments etc.)
- `node server.js` — starts on port 5000
- `POST /api/auth/login` for admin@hms.com, doctor@hms.com, reception@hms.com,
  patient@hms.com (password123) — all return 200 + JWT token
- Wrong password — correctly returns 401 "Invalid email or password."
- `POST /api/auth/register` — creates new patient, returns 201 + JWT token
- Duplicate email register — correctly returns 409 "already exists"

## To run it yourself
```bash
# Terminal 1
cd backend
npm install
node server.js          # http://localhost:5000

# Terminal 2
cd frontend
npm install
npm run dev              # http://localhost:5173
```

Demo logins (password for all: `password123`):
- admin@hms.com
- doctor@hms.com / doctor2@hms.com
- reception@hms.com
- patient@hms.com / patient2@hms.com
