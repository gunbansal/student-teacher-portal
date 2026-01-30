import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import * as api from '../api';
import './ClassView.css';
import './AssignmentDetails.css';

function SubmissionModal({ submission, onClose, onSave }) {
  const [points, setPoints] = React.useState(submission?.grade?.points ?? '');
  const [feedback, setFeedback] = React.useState(submission?.grade?.feedback ?? '');
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    setPoints(submission?.grade?.points ?? '');
    setFeedback(submission?.grade?.feedback ?? '');
  }, [submission]);

  if (!submission) return null;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <h3>Submission by {submission.student?.firstName} {submission.student?.lastName}</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <p><strong>Email:</strong> {submission.student?.email}</p>
          <p><strong>Status:</strong> {submission.status}</p>
          <p><strong>Submitted At:</strong> {submission.submittedAt ? new Date(submission.submittedAt).toLocaleString() : 'N/A'}</p>
          {submission.submissionText && (
            <div className="submission-text">
              <h4>Submission Text</h4>
              <p>{submission.submissionText}</p>
            </div>
          )}
          {submission.fileUrl && (
            <div className="submission-file">
              <a href={submission.fileUrl} target="_blank" rel="noopener noreferrer">Download Attached File</a>
            </div>
          )}

          <div className="grading-section">
            <h4>Grade</h4>
            <div className="form-group">
              <label>Points</label>
              <input type="number" value={points} onChange={(e) => setPoints(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Feedback</label>
              <textarea rows="4" value={feedback} onChange={(e) => setFeedback(e.target.value)} />
            </div>
            <div className="form-actions">
              <button className="btn btn-secondary" onClick={onClose}>Close</button>
              <button className="btn btn-primary" onClick={async () => {
                setSaving(true);
                try {
                  await onSave(submission.id, { points: Number(points), feedback });
                } finally {
                  setSaving(false);
                }
              }} disabled={saving}>{saving ? 'Saving...' : 'Save Grade'}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


function AssignmentDetails() {
  const { assignmentId } = useParams();
  const [assignment, setAssignment] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [submissions, setSubmissions] = useState([]); // teacher view
  const [enrolledStudents, setEnrolledStudents] = useState([]);
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      const assignRes = await api.getAssignmentDetails(assignmentId);
      setAssignment(assignRes.data);

      const user = JSON.parse(localStorage.getItem('user') || '{}');

      if (user && user.role === 'student') {
        // Student: fetch their submission only
        try {
          const subRes = await api.getStudentSubmission(assignmentId);
          setSubmission(subRes.data);
          if (subRes.data) setText(subRes.data.submissionText || '');
        } catch (e) {
          // no submission yet or access denied
          setSubmission(null);
        }
      } else if (user && user.role === 'teacher') {
        // Teacher: fetch all submissions and enrolled students
        try {
          const subsRes = await api.getSubmissions(assignmentId);
          setSubmissions(subsRes.data || []);
        } catch (e) {
          console.error('Error fetching submissions for teacher view', e);
          setSubmissions([]);
        }

        if (assignRes.data && assignRes.data.classId) {
          try {
            const studentsRes = await api.getClassStudents(assignRes.data.classId);
            setEnrolledStudents(studentsRes.data || []);
          } catch (e) {
            console.error('Error fetching enrolled students for teacher view', e);
            setEnrolledStudents([]);
          }
        }
      }
    } catch (err) {
      console.error('Error loading assignment details', err);
    } finally {
      setLoading(false);
    }
  }, [assignmentId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.submitAssignment({ assignmentId, submissionText: text }, file);
      setMessage('Submission saved');
      setTimeout(() => setMessage(''), 3000);
      fetchData();
    } catch (err) {
      console.error('Error submitting', err);
      setMessage(err.response?.data?.message || 'Error submitting');
    }
  };

  const handleMarkCompleted = async () => {
    try {
      await api.submitAssignment({ assignmentId, markCompleted: true });
      setMessage('Marked as completed');
      setTimeout(() => setMessage(''), 3000);
      fetchData();
    } catch (err) {
      console.error('Error marking completed', err);
      setMessage(err.response?.data?.message || 'Error marking completed');
    }
  };

  const handleOpenSubmission = (sub) => {
    setSelectedSubmission(sub);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedSubmission(null);
  };

  const handleSaveGrade = async (submissionId, payload) => {
    try {
      await api.gradeSubmission(submissionId, payload);
      setMessage('Grade saved');
      setTimeout(() => setMessage(''), 3000);
      handleCloseModal();
      await fetchData();
    } catch (err) {
      console.error('Error saving grade', err);
      alert(err.response?.data?.message || 'Error saving grade');
    }
  };


  if (loading) return <div className="loading">Loading...</div>;

  const teacherView = currentUser.role === 'teacher';
  const filteredSubs = submissions.filter(s => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (s.student?.firstName || '').toLowerCase().includes(q) ||
           (s.student?.lastName || '').toLowerCase().includes(q) ||
           (s.student?.email || '').toLowerCase().includes(q);
  });

  return (
    <div className="assignment-page">
      <button onClick={() => window.history.back()} className="back-btn">← Back</button>

      <div className="assignment-grid">
        <div className="assignment-main">
          <div className="card">
            <h1 className="assignment-title">{assignment.title}</h1>
            <p className="assignment-desc">{assignment.description}</p>
            <div className="assignment-meta">
              <span><strong>Due:</strong> {assignment.dueDate ? new Date(assignment.dueDate).toLocaleString() : 'N/A'}</span>
              <span><strong>Points:</strong> {assignment.totalPoints ?? 'N/A'}</span>
            </div>
          </div>

          {!teacherView ? (
            <div className="card form-card">
              <h3>Your Submission</h3>
              {submission ? (
                <div className="submission-summary">
                  <p><strong>Status:</strong> {submission.status}</p>
                  <p><strong>Submitted At:</strong> {submission.submittedAt ? new Date(submission.submittedAt).toLocaleString() : 'N/A'}</p>
                  {submission.fileUrl && <p><a href={submission.fileUrl} target="_blank" rel="noopener noreferrer">Download attachment</a></p>}
                  {submission.grade && (
                    <div className="grade-box">
                      <strong>Grade: </strong>{submission.grade.points} points
                      {submission.grade.feedback && <p><em>{submission.grade.feedback}</em></p>}
                    </div>
                  )}
                </div>
              ) : (
                <p>No submission yet.</p>
              )}

              <form onSubmit={handleSubmit} className="submission-form">
                <div className="form-group">
                  <label>Submission Text</label>
                  <textarea value={text} onChange={(e) => setText(e.target.value)} rows="5" />
                </div>
                <div className="form-group">
                  <label>Attach File (optional)</label>
                  <input type="file" onChange={(e) => setFile(e.target.files[0])} />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">Submit / Update</button>
                  <button type="button" className="btn btn-secondary" onClick={handleMarkCompleted}>Mark Completed</button>
                </div>
              </form>

              {message && <div className="success-message">{message}</div>}
            </div>
          ) : (
            <div className="card">
              <h3>Class info</h3>
              <p><strong>Class:</strong> {assignment.className || 'N/A'}</p>
              <p><strong>Enrolled:</strong> {enrolledStudents.length}</p>
            </div>
          )}
        </div>

        <div className="assignment-side">
          {teacherView && (
            <div className="card submissions-card">
              <div className="submissions-header">
                <h3>Submissions</h3>
                <div className="sub-controls">
                  <input placeholder="Search students" value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
              </div>

              <div className="sub-list">
                {filteredSubs.length === 0 && <p className="muted">No submissions yet.</p>}
                {filteredSubs.map(s => (
                  <div key={s.id} className="sub-row">
                    <div className="sub-info">
                      <strong>{s.student?.firstName} {s.student?.lastName}</strong>
                      <div className="muted">{s.student?.email}</div>
                      <div className="muted">{s.submittedAt ? new Date(s.submittedAt).toLocaleString() : 'N/A'}</div>
                    </div>
                    <div className="sub-actions">
                      <button className="btn btn-link" onClick={() => handleOpenSubmission(s)}>View</button>
                      <button className="btn btn-sm" onClick={async () => {
                        try {
                          await api.gradeSubmission(s.id, { points: 0, feedback: 'Placeholder' });
                          await fetchData();
                        } catch (err) {
                          alert(err.response?.data?.message || 'Error');
                        }
                      }}>Quick Grade</button>
                    </div>
                  </div>
                ))}

                <hr />
                <h4>Not Submitted</h4>
                {enrolledStudents.filter(es => !submissions.find(s => s.studentId === es.id)).map(es => (
                  <div key={es.id} className="sub-row not-submitted">
                    <div className="sub-info">
                      <strong>{es.firstName} {es.lastName}</strong>
                      <div className="muted">{es.email}</div>
                    </div>
                    <div className="sub-actions">
                      <button className="btn btn-secondary" onClick={() => alert('Reminder sent (not implemented)')}>Send Reminder</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {showModal && selectedSubmission && (
        <SubmissionModal submission={selectedSubmission} onClose={handleCloseModal} onSave={handleSaveGrade} />
      )}

    </div>
  );
}

export default AssignmentDetails;
