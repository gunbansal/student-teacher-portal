import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const signup = (data) => API.post('/auth/signup', data);
export const login = (data) => API.post('/auth/login', data);
export const getProfile = () => API.get('/auth/profile');
export const updateProfile = (data) => API.put('/auth/profile', data);

// Class API
export const createClass = (data) => API.post('/classes', data);
export const getTeacherClasses = () => API.get('/classes/teacher');
export const getStudentClasses = () => API.get('/classes/student');
export const getAllClasses = (majorSubject) => {
  const params = majorSubject ? { majorSubject } : {};
  return API.get('/classes/browse/all', { params });
};
export const getMajorSubjects = () => API.get('/classes/browse/subjects');
export const joinClass = (data) => API.post('/classes/join', data);
export const requestEnrollment = (classId) => API.post(`/classes/${classId}/enroll-request`);
export const getClassEnrollmentRequests = (classId) => API.get(`/classes/${classId}/enroll-requests`);
export const getTeacherEnrollmentRequests = () => API.get('/classes/teacher/enroll-requests/all');
export const acceptEnrollment = (classId, studentId) => API.post(`/classes/${classId}/enroll-requests/${studentId}/accept`);
export const declineEnrollment = (classId, studentId) => API.post(`/classes/${classId}/enroll-requests/${studentId}/decline`);
export const getMyEnrollments = () => API.get('/classes/enrollments/me');
export const getClassDetails = (classId) => API.get(`/classes/${classId}`);
export const getClassStudents = (classId) => API.get(`/classes/${classId}/students`);
export const deleteClass = (classId) => API.delete(`/classes/${classId}`);

// Assignment API
export const createAssignment = (data) => API.post('/assignments', data);
export const getAssignments = (classId) => API.get(`/assignments/${classId}`);
export const getAssignmentDetails = (assignmentId) => API.get(`/assignments/detail/${assignmentId}`);
export const publishAssignment = (assignmentId) => API.put(`/assignments/${assignmentId}/publish`);
export const deleteAssignment = (assignmentId) => API.delete(`/assignments/${assignmentId}`);

// Submission API
export const submitAssignment = (data, file) => {
  const formData = new FormData();
  formData.append('assignmentId', data.assignmentId);
  if (data.submissionText !== undefined) formData.append('submissionText', data.submissionText);
  if (data.markCompleted) formData.append('markCompleted', 'true');
  if (file) formData.append('file', file);
  return API.post('/submissions/submit', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};
export const getSubmissions = (assignmentId) => API.get(`/submissions/${assignmentId}`);
export const getStudentSubmission = (assignmentId) => API.get(`/submissions/student/${assignmentId}`);
export const gradeSubmission = (submissionId, data) => API.post(`/submissions/${submissionId}/grade`, data);

// Material API
export const uploadMaterial = (data, file) => {
  const formData = new FormData();
  formData.append('title', data.title);
  formData.append('description', data.description);
  formData.append('classId', data.classId);
  if (file) formData.append('file', file);
  return API.post('/materials/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};
export const getMaterials = (classId) => API.get(`/materials/${classId}`);
export const deleteMaterial = (materialId) => API.delete(`/materials/${materialId}`);

export default API;
