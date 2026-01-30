import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Signup from './pages/Signup';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';
import ClassView from './pages/ClassView';
import AssignmentDetails from './pages/AssignmentDetails';
import './App.css';

function PrivateRoute({ children, requiredRole }) {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (requiredRole && user.role !== requiredRole) {
    return <Navigate to="/login" />;
  }

  return children;
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/teacher-dashboard"
          element={
            <PrivateRoute requiredRole="teacher">
              <TeacherDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/student-dashboard"
          element={
            <PrivateRoute requiredRole="student">
              <StudentDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/student"
          element={
            <PrivateRoute requiredRole="student">
              <StudentDashboard />
            </PrivateRoute>
          }
        />
        <Route
          path="/class/:classId"
          element={
            <PrivateRoute requiredRole="teacher">
              <ClassView />
            </PrivateRoute>
          }
        />
        <Route
          path="/student-class/:classId"
          element={
            <PrivateRoute requiredRole="student">
              <ClassView />
            </PrivateRoute>
          }
        />
        <Route
          path="/assignment/:assignmentId"
          element={
            <PrivateRoute requiredRole="student">
              <AssignmentDetails />
            </PrivateRoute>
          }
        />
        <Route
          path="/assignment-teacher/:assignmentId"
          element={
            <PrivateRoute requiredRole="teacher">
              <AssignmentDetails />
            </PrivateRoute>
          }
        />
        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
