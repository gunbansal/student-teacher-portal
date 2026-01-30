import React, { useState, useEffect } from 'react';
import * as api from '../api';
import './Dashboard.css';

function TeacherDashboard() {
  const [classes, setClasses] = useState([]);
  const [showCreateClass, setShowCreateClass] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    duration: '',
    semester: '',
    majorSubject: 'General'
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requests, setRequests] = useState([]);
  const [showRequests, setShowRequests] = useState(false);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      const response = await api.getTeacherClasses();
      setClasses(response.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Error creating class');
    } finally {
      setLoading(false);
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await api.getTeacherEnrollmentRequests();
      setRequests(res.data);
    } catch (err) {
      setError('Error fetching enrollment requests');
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleCreateClass = async (e) => {
    e.preventDefault();
    try {
      await api.createClass(formData);
      setFormData({ name: '', description: '', semester: '', majorSubject: 'General' });
      setShowCreateClass(false);
      fetchClasses();
    } catch (err) {
      setError('Error creating class');
    }
  };

  const handleDeleteClass = async (classId) => {
    if (window.confirm('Are you sure?')) {
      try {
        await api.deleteClass(classId);
        fetchClasses();
      } catch (err) {
        setError('Error deleting class');
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <h2>Teacher Portal</h2>
        <div className="nav-right">
          <span className="user-name">{user.firstName} {user.lastName}</span>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>My Classes</h1>
          <div className="header-actions">
            <button 
              onClick={() => setShowCreateClass(!showCreateClass)}
              className="btn btn-primary"
            >
              {showCreateClass ? 'Cancel' : '+ Create Class'}
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => { setShowRequests(!showRequests); if (!showRequests) fetchRequests(); }}
            >
              {showRequests ? 'Hide Requests' : 'Enrollment Requests'}
            </button>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        {showCreateClass && (
          <div className="form-card">
            <h2>Create New Class</h2>
            <form onSubmit={handleCreateClass}>
              <div className="form-group">
                <label>Class Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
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
                <label>Duration</label>
                <input
                  type="text"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="e.g., 6 weeks, 12 sessions"
                />
              </div>
              <div className="form-group">
                <label>Semester</label>
                <input
                  type="text"
                  name="semester"
                  value={formData.semester}
                  onChange={handleChange}
                  placeholder="e.g., Fall 2024"
                  required
                />
              </div>
              <div className="form-group">
                <label>Major Subject</label>
                <input
                  type="text"
                  name="majorSubject"
                  value={formData.majorSubject}
                  onChange={handleChange}
                  placeholder="e.g., AIML, Development, Data Science"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary">Create Class</button>
            </form>
          </div>
        )}

        {showRequests && (
          <div className="requests-panel">
            <h2>Enrollment Requests</h2>
            {requests.length === 0 ? (
              <p>No pending requests.</p>
            ) : (
              <div className="requests-list">
                {requests.map(r => (
                  <div key={r.requestId} className="request-item">
                    <div>
                      <strong>{r.student.firstName} {r.student.lastName}</strong> — {r.student.email}
                      <div><small>Class: {r.class.name} ({r.class.classCode})</small></div>
                    </div>
                    <div className="request-actions">
                      <button className="btn btn-primary" onClick={async () => { await api.acceptEnrollment(r.class.id, r.student.id); fetchRequests(); }}>Accept</button>
                      <button className="btn btn-danger" onClick={async () => { await api.declineEnrollment(r.class.id, r.student.id); fetchRequests(); }}>Decline</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="classes-grid">
          {classes.map(classItem => (
            <div key={classItem.id} className="class-card">
              <div className="class-subject-badge">{classItem.majorSubject}</div>
              <h3>{classItem.name}</h3>
              <p className="class-description">{classItem.description}</p>
              <p><strong>Semester:</strong> {classItem.semester}</p>
              <p><strong>Class Code:</strong> <span className="class-code">{classItem.classCode}</span></p>
              <div className="class-actions">
                <a href={`/class/${classItem.id}`} className="btn btn-secondary">Manage</a>
                <button 
                  onClick={() => handleDeleteClass(classItem.id)}
                  className="btn btn-danger"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        {classes.length === 0 && !showCreateClass && (
          <div className="empty-state">
            <p>No classes yet. Create your first class!</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default TeacherDashboard;
