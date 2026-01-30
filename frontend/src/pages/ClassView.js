import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import * as api from '../api';
import './ClassView.css';

function ClassView() {
  const { classId } = useParams();
  const [activeTab, setActiveTab] = useState('assignments');
  const [assignments, setAssignments] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [students, setStudents] = useState([]);
  const [showCreateAssignment, setShowCreateAssignment] = useState(false);
  const [showUploadMaterial, setShowUploadMaterial] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    dueDate: ''
  });
  const [loading, setLoading] = useState(true);
  const [classInfo, setClassInfo] = useState(null);
  const [enrollmentStatus, setEnrollmentStatus] = useState(null); // 'active', 'pending', 'rejected', null
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchClassData();
  }, [classId]);

  const fetchClassData = async () => {
    try {
      setLoading(true);
      const classRes = await api.getClassDetails(classId);
      setClassInfo(classRes.data);

      // Try to load assignments/materials; if unauthorized, we'll just show basic info
      try {
        const [assignmentRes, materialsRes, studentsRes] = await Promise.all([
          api.getAssignments(classId),
          api.getMaterials(classId),
          api.getClassStudents(classId)
        ]);
        setAssignments(assignmentRes.data);
        setMaterials(materialsRes.data);
        setStudents(studentsRes.data);
        // if we got assignments, user likely has active enrollment or is teacher
        setEnrollmentStatus('active');
      } catch (err) {
        if (err.response && err.response.status === 403) {
          // Not enrolled
          // Check student's own enrollments to get status
          if (user.role === 'student') {
            const myEnrolls = await api.getMyEnrollments();
            const my = myEnrolls.data.find(e => e.class && e.class.id === classId);
            setEnrollmentStatus(my ? my.status : null);
          }
        } else {
          console.error('Error fetching class data:', err);
        }
      }
    } catch (err) {
      console.error('Error fetching class data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      await api.createAssignment({
        ...formData,
        classId
      });
      setFormData({ title: '', description: '', dueDate: '' });
      setShowCreateAssignment(false);
      fetchClassData();
    } catch (err) {
      console.error('Error creating assignment:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="class-view-container">
      <div className="class-header">
        <button onClick={() => window.history.back()} className="back-btn">← Back</button>
        <div className="class-info">
          <h1>Class View</h1>
          <p>Manage assignments, materials, and students</p>
        </div>
      </div>

      <div className="class-header">
        <div className="class-main-info">
          <h2>{classInfo ? classInfo.name : 'Class'}</h2>
          <p>{classInfo ? classInfo.description : ''}</p>
          <p><strong>Duration:</strong> {classInfo ? classInfo.duration || 'N/A' : 'N/A'}</p>
        </div>
        <div className="class-actions">
          {user.role === 'student' && (
            enrollmentStatus === 'active' ? (
              <span className="enrolled-badge">✓ Enrolled</span>
            ) : enrollmentStatus === 'pending' ? (
              <button className="btn btn-secondary" disabled>Request Pending</button>
            ) : enrollmentStatus === 'rejected' ? (
              <button className="btn btn-danger" disabled>Request Declined</button>
            ) : (
              <button className="btn btn-primary" onClick={async () => {
                try {
                  await api.requestEnrollment(classId);
                  setEnrollmentStatus('pending');
                  setSuccessMessage('Enrollment request submitted');
                  setTimeout(() => setSuccessMessage(''), 3000);
                } catch (err) {
                  setError(err.response?.data?.message || 'Error requesting enrollment');
                  setTimeout(() => setError(''), 4000);
                }
              }}>Request Enrollment</button>
            )
          )}
          {error && <div className="error-message">{error}</div>}
          {successMessage && <div className="success-message">{successMessage}</div>}
        </div>
      </div>

      <div className="tabs">
        <button 
          className={`tab ${activeTab === 'assignments' ? 'active' : ''}`}
          onClick={() => setActiveTab('assignments')}
        >
          Assignments
        </button>
        <button 
          className={`tab ${activeTab === 'materials' ? 'active' : ''}`}
          onClick={() => setActiveTab('materials')}
        >
          Materials
        </button>
        {user.role === 'teacher' && (
          <button 
            className={`tab ${activeTab === 'students' ? 'active' : ''}`}
            onClick={() => setActiveTab('students')}
          >
            Students
          </button>
        )}
      </div>

      <div className="tab-content">
        {activeTab === 'assignments' && (
          <div>
            {user.role === 'teacher' && (
              <button 
                onClick={() => setShowCreateAssignment(!showCreateAssignment)}
                className="btn btn-primary"
              >
                {showCreateAssignment ? 'Cancel' : '+ Create Assignment'}
              </button>
            )}

            {showCreateAssignment && (
              <div className="form-card">
                <h2>Create Assignment</h2>
                <form onSubmit={handleCreateAssignment}>
                  <div className="form-group">
                    <label>Title</label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows="4"
                    />
                  </div>
                  <div className="form-group">
                    <label>Due Date</label>
                    <input
                      type="datetime-local"
                      name="dueDate"
                      value={formData.dueDate}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-primary">Create</button>
                </form>
              </div>
            )}

            <div className="assignments-list">
              {assignments.map(assignment => (
                <div key={assignment.id} className="assignment-item">
                      <h3>{assignment.title}</h3>
                  <p>{assignment.description}</p>
                  <p><strong>Due Date:</strong> {new Date(assignment.dueDate).toLocaleString()}</p>
                  {(() => {
                    const path = user.role === 'teacher' ? `/assignment-teacher/${assignment.id}` : `/assignment/${assignment.id}`;
                    return <Link to={path} className="btn btn-secondary">View Details</Link>;
                  })()}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'materials' && (
          <div>
            {user.role === 'teacher' && (
              <button 
                onClick={() => setShowUploadMaterial(!showUploadMaterial)}
                className="btn btn-primary"
              >
                {showUploadMaterial ? 'Cancel' : '+ Upload Material'}
              </button>
            )}

            {showUploadMaterial && (
              <div className="form-card">
                <h2>Upload Material</h2>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  // Handle file upload
                }}>
                  <div className="form-group">
                    <label>Title</label>
                    <input type="text" required />
                  </div>
                  <div className="form-group">
                    <label>File</label>
                    <input type="file" required />
                  </div>
                  <button type="submit" className="btn btn-primary">Upload</button>
                </form>
              </div>
            )}

            <div className="materials-list">
              {materials.map(material => (
                <div key={material.id} className="material-item">
                  <h3>{material.title}</h3>
                  <p>{material.description}</p>
                  <a href={material.fileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">Download</a>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'students' && user.role === 'teacher' && (
          <div className="students-list">
            {students.map(student => (
              <div key={student.id} className="student-item">
                <h3>{student.firstName} {student.lastName}</h3>
                <p>{student.email}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ClassView;
