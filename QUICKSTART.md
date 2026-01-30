# Quick Start Guide - NPM Only

## Setup & Run (4 Commands)

### Backend Setup & Run

**Terminal 1:**
```bash
cd backend
npm install
npm start
```

Backend runs on: `http://localhost:5000`

### Frontend Setup & Run

**Terminal 2:**
```bash
cd frontend
npm install
npm start
```

Frontend opens at: `http://localhost:3000`

## That's It!

The application is now running:

## First Time User

1. **Create an Account**
   - Go to http://localhost:3000/signup
   - Fill in your details
   - Select role: "Teacher" or "Student"
   - Click "Sign Up"

2. **Teacher Workflow**
   - Dashboard shows all your classes
   - Click "+ Create Class"
   - Fill in class details
   - Share the generated class code with students
   - Click "Manage" to add assignments and materials

3. **Student Workflow**
   - Dashboard shows enrolled classes
   - Click "+ Join Class"
   - Enter the class code from your teacher
   - Click "View Class" to see assignments
   - Submit assignments before the due date

## First Time User

1. **Create an Account**
   - Go to http://localhost:3000
   - Click "Sign Up"
   - Fill in your details
   - Select role: "Teacher" or "Student"
   - Click "Sign Up"

2. **Teacher Workflow**
   - Dashboard shows all your classes
   - Click "+ Create Class"
   - Fill in class details
   - Share the generated class code with students
   - Click "Manage" to add assignments and materials

3. **Student Workflow**
   - Dashboard shows enrolled classes
   - Click "+ Join Class"
   - Enter the class code from your teacher
   - Click "View Class" to see assignments
   - Submit assignments before the due date

## Technologies

- **Frontend:** React 18
- **Backend:** Express.js
- **Database:** SQLite3
- **Package Manager:** npm only

## Common Commands

```bash
# Install dependencies
npm install

# Start development server
npm start

# Reset database
rm database/portal.db
npm start  # Backend auto-creates it

# View database
# Download DB Browser for SQLite: https://sqlitebrowser.org/
# Open: database/portal.db
```

## URLs

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`
- API: `http://localhost:5000/api`

## Troubleshooting

**Port already in use?**
- Edit `.env` and change PORT=5001

**Dependencies not installing?**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Database errors?**
```bash
rm database/portal.db
npm start
```

---

**That's all! Happy coding! 🚀**
