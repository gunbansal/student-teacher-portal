# Student-Teacher Portal Application

A complete, fully functional learning management system built with **React**, **Node.js/Express**, and **SQLite**.

## Features

### Student Features
- User registration and login
- Join classes using class codes
- View assigned assignments with due dates
- Submit assignments with file uploads
- View grades and feedback
- Download class materials
- View class information

### Teacher Features
- User registration and login
- Create and manage classes with unique codes
- Create and publish assignments
- View student submissions
- Grade submissions with feedback
- Upload class materials
- Manage student enrollment
- View class roster

### General Features
- JWT-based authentication
- Role-based access control
- Responsive UI design
- SQLite database (viewable in DB Browser for SQLite)
- File upload handling
- Assignment tracking
- Grade management

## Project Structure

```
portal-app/
├── frontend/           # React frontend application
│   ├── src/
│   │   ├── pages/     # Page components (Login, Dashboard, etc.)
│   │   ├── api.js     # API calls configuration
│   │   ├── App.js     # Main app component
│   │   └── index.js   # React entry point
│   └── package.json
├── backend/           # Express backend server
│   ├── models/        # Sequelize models
│   ├── controllers/   # Business logic
│   ├── routes/        # API routes
│   ├── middleware/    # Authentication & upload
│   ├── config/        # Database configuration
│   ├── server.js      # Server entry point
│   ├── .env          # Environment variables
│   └── package.json
├── database/          # SQLite database file
│   └── portal.db      # Main database (viewable in DB Browser)
└── README.md
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- SQLite (installed with most systems, or use DB Browser for SQLite)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. The `.env` file is already configured with:
```
DATABASE_URL=./database/portal.db
JWT_SECRET=your_jwt_secret_key_change_in_production_12345
PORT=5000
NODE_ENV=development
UPLOAD_DIR=./uploads
```

4. Create uploads directory:
```bash
mkdir uploads
```

5. Start the backend server:
```bash
npm start
# or for development with auto-reload:
npm run dev
```

The server will start on `http://localhost:5000` and automatically create/sync the SQLite database.

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The frontend will open at `http://localhost:3000`

## Database Access

The SQLite database file is located at `database/portal.db`

### View Database with DB Browser for SQLite
1. Download [DB Browser for SQLite](https://sqlitebrowser.org/)
2. Open the application
3. Click "File" → "Open Database"
4. Navigate to `portal-app/database/portal.db`
5. You can now view all tables, data, and schema

### Available Tables
- Users (students, teachers, admins)
- Classes
- ClassEnrollments
- Assignments
- Submissions
- Grades
- Materials

## How to Use

### For Students
1. Sign up as a Student
2. Go to Student Dashboard
3. Join a class using the class code provided by your teacher
4. View assignments and submit work
5. Check grades and feedback

### For Teachers
1. Sign up as a Teacher
2. Go to Teacher Dashboard
3. Create a new class (copy the generated class code)
4. Share the class code with students
5. Create assignments with due dates
6. Review student submissions
7. Grade assignments and provide feedback
8. Upload class materials

### Demo Credentials (after first signup)
Create your own accounts during signup:
- Teacher account
- Student account

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Classes
- `POST /api/classes` - Create class (teacher only)
- `GET /api/classes/teacher` - Get teacher's classes
- `GET /api/classes/student` - Get student's classes
- `POST /api/classes/join` - Join class (student only)
- `GET /api/classes/:classId/students` - Get class students
- `DELETE /api/classes/:classId` - Delete class

### Assignments
- `POST /api/assignments` - Create assignment
- `GET /api/assignments/:classId` - Get class assignments
- `GET /api/assignments/detail/:assignmentId` - Get assignment details
- `PUT /api/assignments/:assignmentId/publish` - Publish assignment
- `DELETE /api/assignments/:assignmentId` - Delete assignment

### Submissions
- `POST /api/submissions/submit` - Submit assignment
- `GET /api/submissions/:assignmentId` - Get submissions (teacher)
- `GET /api/submissions/student/:assignmentId` - Get student submission
- `POST /api/submissions/:submissionId/grade` - Grade submission
- `GET /api/submissions/all/grades` - Get all grades

### Materials
- `POST /api/materials/upload` - Upload material
- `GET /api/materials/:classId` - Get materials
- `DELETE /api/materials/:materialId` - Delete material

## File Upload

Files are stored in the `uploads/` directory with following supported types:
- PDF (.pdf)
- Word documents (.doc, .docx)
- Text files (.txt)
- Images (.jpg, .jpeg, .png)

Maximum file size: 10MB

## Environment Variables

Backend `.env` file:
```
DATABASE_URL=./database/portal.db
JWT_SECRET=your_jwt_secret_key_change_in_production_12345
PORT=5000
NODE_ENV=development
UPLOAD_DIR=./uploads
```

Change `JWT_SECRET` in production!

## Troubleshooting

### Database not syncing
- Delete `database/portal.db` and restart the server
- Server will recreate the database with all tables

### Port already in use
- Change `PORT` in `.env` file
- Update frontend proxy in `package.json` if changed

### CORS errors
- Backend already has CORS enabled for all origins
- Check that both frontend and backend are running

### File upload not working
- Ensure `uploads/` directory exists
- Check file size (max 10MB)
- Verify file type is supported

## Technology Stack

**Frontend:**
- React 18
- React Router v6
- Axios (HTTP client)
- CSS3

**Backend:**
- Node.js & Express.js
- Sequelize ORM
- SQLite3
- bcryptjs (password hashing)
- JWT (authentication)
- Multer (file uploads)

## Security Notes

- Passwords are hashed with bcryptjs
- JWT tokens expire after 7 days
- Role-based access control on all endpoints
- Change JWT_SECRET in production
- Enable HTTPS in production
- Validate all file uploads

## Future Enhancements

- Email notifications
- Real-time notifications with WebSockets
- Announcement system
- Assignment rubrics
- Discussion forums
- Calendar integration
- Analytics and reporting
- Mobile app
- Two-factor authentication

## License

MIT License - Feel free to use and modify
