import React, { useState, useEffect } from 'react';
import * as api from '../api';
import './Dashboard.css';

function StudentDashboard() {
  const [enrolledClasses, setEnrolledClasses] = useState([]);
  const [allClasses, setAllClasses] = useState([]);
  const [filteredClasses, setFilteredClasses] = useState([]);
  const [myEnrollments, setMyEnrollments] = useState([]);
  const [showJoinClass, setShowJoinClass] = useState(false);
  const [classCode, setClassCode] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [enrolledRes, allRes] = await Promise.all([
        api.getStudentClasses(),
        api.getAllClasses('')
      ]);
      
      const enrolled = enrolledRes.data || [];
      const all = allRes.data || [];
      
      setEnrolledClasses(enrolled);
      setAllClasses(all);
      setFilteredClasses(all);
      // fetch own enrollment statuses
      const me = await api.getMyEnrollments();
      setMyEnrollments(me.data);
      setError('');
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Error loading classes');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (query) => {
    setSearchQuery(query);
    
    if (!query.trim()) {
      setFilteredClasses(allClasses);
      return;
    }

    const filtered = allClasses.filter(cls => 
      cls.name.toLowerCase().includes(query.toLowerCase()) ||
      cls.description.toLowerCase().includes(query.toLowerCase()) ||
      cls.majorSubject.toLowerCase().includes(query.toLowerCase()) ||
      (cls.teacher && `${cls.teacher.firstName} ${cls.teacher.lastName}`.toLowerCase().includes(query.toLowerCase()))
    );
    
    setFilteredClasses(filtered);
  };

  const handleJoinClass = async (e) => {
    e.preventDefault();
    try {
      // find class by code (server has /classes/join which previously auto-joined)
      await api.joinClass({ classCode });
      setClassCode('');
      setShowJoinClass(false);
      setSuccessMessage('Enrollment request submitted!');
      setTimeout(() => setSuccessMessage(''), 3000);
      await fetchAllData();
    } catch (err) {
      setError(err.response?.data?.message || 'Error requesting enrollment');
    }
  };

  const handleEnrollClick = async (classId) => {
    try {
      await api.requestEnrollment(classId);
      setSuccessMessage('Enrollment request submitted!');
      setTimeout(() => setSuccessMessage(''), 3000);
      await fetchAllData();
    } catch (err) {
      setError(err.response?.data?.message || 'Error requesting enrollment');
    }
  };

  const isEnrolled = (classId) => {
    return enrolledClasses.some(c => c.id === classId);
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
        <h2>Student Portal</h2>
        <div className="nav-right">
          <span className="user-name">{user.firstName} {user.lastName}</span>
          <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </nav>

      <div className="dashboard-content">
        {/* Search Bar */}
        <div className="search-section">
          <input
            type="text"
            placeholder="🔍 Search courses by name, subject, or teacher..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="search-input"
          />
          <button 
            onClick={() => setShowJoinClass(!showJoinClass)}
            className="btn btn-secondary"
          >
            {showJoinClass ? '✕ Cancel' : '+ Join with Code'}
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}
        {successMessage && <div className="success-message">{successMessage}</div>}

        {showJoinClass && (
          <div className="form-card">
            <h3>Join a Class with Code</h3>
            <form onSubmit={handleJoinClass}>
              <div className="form-group">
                <label>Class Code</label>
                <input
                  type="text"
                  value={classCode}
                  onChange={(e) => setClassCode(e.target.value)}
                  placeholder="Enter class code"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary">Join Class</button>
            </form>
          </div>
        )}

        {/* Enrolled Classes Section */}
        {enrolledClasses.length > 0 && (
          <div className="classes-section">
            <h2>📚 My Enrolled Classes</h2>
            <div className="classes-grid">
              {enrolledClasses.map(classItem => (
                <div key={classItem.id} className="class-card enrolled">
                  <div className="class-subject-badge">{classItem.majorSubject}</div>
                  <div className="enrolled-badge">✓ Enrolled</div>
                  <h3>{classItem.name}</h3>
                  <p className="class-description">{classItem.description}</p>
                  <div className="class-info">
                    <p><strong>Teacher:</strong> {classItem.teacher ? `${classItem.teacher.firstName} ${classItem.teacher.lastName}` : 'N/A'}</p>
                    <p><strong>Semester:</strong> {classItem.semester}</p>
                  </div>
                  <div className="class-actions">
                    <a href={`/student-class/${classItem.id}`} className="btn btn-secondary">View Class</a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Available Classes Section */}
        <div className="classes-section">
          <h2>🎓 Available Courses {searchQuery && `(${filteredClasses.length} found)`}</h2>
          
          {filteredClasses.length > 0 ? (
            <div className="classes-grid">
              {filteredClasses.map(classItem => (
                <div key={classItem.id} className="class-card available">
                  <div className="class-subject-badge">{classItem.majorSubject}</div>
                  <h3>{classItem.name}</h3>
                  <p className="class-description">{classItem.description}</p>
                  <div className="class-info">
                    <p><strong>Teacher:</strong> {classItem.teacher ? `${classItem.teacher.firstName} ${classItem.teacher.lastName}` : 'N/A'}</p>
                    <p><strong>Semester:</strong> {classItem.semester}</p>
                  </div>
                  <div className="class-actions">
                    {isEnrolled(classItem.id) ? (
                      <a href={`/student-class/${classItem.id}`} className="btn btn-secondary">View Class</a>
                    ) : (
                      // show status if pending/rejected
                      (myEnrollments.find(e => e.class && e.class.id === classItem.id)?.status === 'pending') ? (
                        <button className="btn btn-secondary" disabled>Request Pending</button>
                      ) : (myEnrollments.find(e => e.class && e.class.id === classItem.id)?.status === 'rejected') ? (
                        <button className="btn btn-danger" disabled>Request Declined</button>
                      ) : (
                        <button 
                          className="btn btn-primary"
                          onClick={() => handleEnrollClick(classItem.id)}
                        >
                          Request Enrollment
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              {searchQuery ? (
                <p>No courses found matching "{searchQuery}"</p>
              ) : (
                <p>No courses available at the moment.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default StudentDashboard;
