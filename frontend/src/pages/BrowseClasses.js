import React, { useState, useEffect } from 'react';
import * as api from '../api';
import './Dashboard.css';

function BrowseClasses() {
  const [classes, setClasses] = useState([]);
  const [majorSubjects, setMajorSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [enrolledClassIds, setEnrolledClassIds] = useState(new Set());
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch subjects and enrolled classes in parallel
      let subjectsData = [];
      let enrolledData = [];
      
      try {
        const subjectsRes = await api.getMajorSubjects();
        subjectsData = subjectsRes.data || [];
      } catch (err) {
        console.warn('Error fetching subjects:', err);
        subjectsData = [];
      }
      
      try {
        const enrolledRes = await api.getStudentClasses();
        enrolledData = enrolledRes.data || [];
      } catch (err) {
        console.warn('Error fetching enrolled classes:', err);
        enrolledData = [];
      }
      
      setMajorSubjects(subjectsData);
      setEnrolledClassIds(new Set(enrolledData.map(c => c.id)));
      
      // Fetch all classes
      await fetchClasses('');
    } catch (err) {
      console.error('Error in fetchData:', err);
      setError('Error fetching data');
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async (subject) => {
    try {
      console.log('Fetching classes with subject:', subject);
      const response = await api.getAllClasses(subject);
      console.log('Classes response:', response.data);
      setClasses(response.data || []);
      setError('');
    } catch (err) {
      console.error('Error fetching classes:', err);
      setError('Error fetching classes: ' + (err.response?.data?.message || err.message));
      setClasses([]);
    }
  };

  const handleFilterChange = async (subject) => {
    setSelectedSubject(subject);
    setSuccessMessage('');
    await fetchClasses(subject);
  };

  const handleEnroll = async (classId, classCode) => {
    try {
      await api.joinClass({ classCode });
      setSuccessMessage('Successfully enrolled in class!');
      setEnrolledClassIds(new Set([...enrolledClassIds, classId]));
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error enrolling in class');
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
        <h2>Browse Classes</h2>
        <div className="nav-right">
          <span className="user-name">{user.firstName} {user.lastName}</span>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        <div className="dashboard-header">
          <h1>Available Classes</h1>
          <a href="/student" className="btn btn-secondary">Back to My Classes</a>
        </div>

        {error && <div className="error-message">{error}</div>}
        {successMessage && <div className="success-message">{successMessage}</div>}

        <div className="filter-section">
          <h3>Filter by Major Subject</h3>
          <div className="filter-buttons">
            <button
              className={`filter-btn ${selectedSubject === '' ? 'active' : ''}`}
              onClick={() => handleFilterChange('')}
            >
              All Subjects
            </button>
            {majorSubjects.map(subject => (
              <button
                key={subject}
                className={`filter-btn ${selectedSubject === subject ? 'active' : ''}`}
                onClick={() => handleFilterChange(subject)}
              >
                {subject}
              </button>
            ))}
          </div>
        </div>

        <div className="classes-grid">
          {classes.length > 0 ? (
            classes.map(classItem => (
              <div key={classItem.id} className="class-card">
                <div className="class-subject-badge">{classItem.majorSubject}</div>
                <h3>{classItem.name}</h3>
                <p className="class-description">{classItem.description}</p>
                <div className="class-info">
                  <p><strong>Teacher:</strong> {classItem.teacher ? `${classItem.teacher.firstName} ${classItem.teacher.lastName}` : 'N/A'}</p>
                  <p><strong>Semester:</strong> {classItem.semester}</p>
                  <p><strong>Code:</strong> <span className="class-code">{classItem.classCode}</span></p>
                </div>
                <div className="class-actions">
                  {enrolledClassIds.has(classItem.id) ? (
                    <button className="btn btn-success" disabled>
                      ✓ Enrolled
                    </button>
                  ) : (
                    <button 
                      className="btn btn-primary"
                      onClick={() => handleEnroll(classItem.id, classItem.classCode)}
                    >
                      Enroll Now
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state">
              {selectedSubject ? (
                <p>No classes available in the "{selectedSubject}" subject.</p>
              ) : (
                <div>
                  <p>No classes available yet.</p>
                  <p style={{fontSize: '14px', color: '#666'}}>
                    Teachers need to create classes first. Check back later!
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BrowseClasses;
