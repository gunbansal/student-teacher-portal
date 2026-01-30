# Quick Setup - React + Node.js + SQLite

## Prerequisites
- Node.js installed (https://nodejs.org/)
- npm (comes with Node.js)

## Installation & Run (3 Steps)

### Step 1: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 2: Install Frontend Dependencies  
```bash
cd ../frontend
npm install
```

### Step 3: Start Both Servers

**Terminal 1 (Backend):**
```bash
cd backend
npm start
```
Backend runs on: `http://localhost:5000`

**Terminal 2 (Frontend):**
```bash
cd frontend
npm start
```
Frontend runs on: `http://localhost:3000`

## Database
- **File:** `database/portal.db` (auto-created)
- **View with:** DB Browser for SQLite (free download)

## First Time User
1. Go to `http://localhost:3000`
2. Click "Sign Up"
3. Create account as Student or Teacher
4. Start using the portal!

## Development Mode
- Frontend auto-reloads on code changes
- Backend auto-reloads with `npm run dev` (requires nodemon)

## Technologies Used
- **Frontend:** React 18
- **Backend:** Express.js
- **Database:** SQLite3
- **Build Tool:** npm scripts only

## Troubleshooting

### Port already in use
- Change PORT in `backend/.env`
- Update proxy in `frontend/package.json`

### Dependencies not installing
```bash
rm -rf node_modules package-lock.json
npm install
```

### Database errors
```bash
rm database/portal.db
npm start
```
Database will be recreated automatically.

## API Endpoints
- `POST /api/auth/signup` - Register
- `POST /api/auth/login` - Login
- `POST /api/classes` - Create class
- `POST /api/assignments` - Create assignment
- `POST /api/submissions/submit` - Submit work
- `POST /api/submissions/:id/grade` - Grade work

See README.md for full API reference.
