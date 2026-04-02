import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotify } from '../context/NotificationContext';

const StudentLeave = () => {
    const { showNotify } = useNotify();
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        from_date: new Date().toISOString().split('T')[0],
        to_date: new Date().toISOString().split('T')[0],
        reason: ''
    });

    const fetchLeaves = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/student/leave/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setLeaves(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching leaves", err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeaves();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Basic validation
        if (new Date(formData.to_date) < new Date(formData.from_date)) {
            showNotify("End date cannot be earlier than start date", { status: 'error' });
            return;
        }

        const confirmed = await showNotify("Are you sure you want to apply for this leave?", {
            type: 'confirm',
            status: 'info',
            title: 'Confirm Application'
        });

        if (!confirmed) return;

        setSubmitting(true);
        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/student/leave/', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            showNotify("Leave applied successfully!", { status: 'success' });
            setFormData({
                from_date: new Date().toISOString().split('T')[0],
                to_date: new Date().toISOString().split('T')[0],
                reason: ''
            });
            fetchLeaves();
        } catch (err) {
            const msg = err.response?.data?.error || "Failed to submit leave. Please check your details.";
            showNotify(msg, { status: 'error' });
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Approved': return { background: 'rgba(34, 197, 94, 0.1)', color: '#86efac', border: '1px solid rgba(34, 197, 94, 0.2)' };
            case 'Rejected': return { background: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5', border: '1px solid rgba(239, 68, 68, 0.2)' };
            default: return { background: 'rgba(251, 191, 36, 0.1)', color: '#fde68a', border: '1px solid rgba(251, 191, 36, 0.2)' };
        }
    };

    return (
        <div className="dashboard-content dashboard-bg">
            <div className="dashboard-header">
                <div>
                    <h2 className="page-title">Leave Management</h2>
                    <div className="welcome-text">Apply for leaves and track status</div>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem', marginTop: '2rem' }}>
                {/* Application Form */}
                <div>
                    <div className="glass-card" style={{ padding: '2rem' }}>
                        <h3 style={{ color: 'var(--text-main)', marginBottom: '1.5rem', fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <span>📝</span> Apply for Leave
                        </h3>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group" style={{ marginBottom: '1.2rem' }}>
                                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>From Date</label>
                                <input
                                    type="date"
                                    name="from_date"
                                    className="glass-input"
                                    value={formData.from_date}
                                    onChange={handleChange}
                                    required
                                    style={{ width: '100%', colorScheme: 'dark' }}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '1.2rem' }}>
                                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>To Date</label>
                                <input
                                    type="date"
                                    name="to_date"
                                    className="glass-input"
                                    value={formData.to_date}
                                    onChange={handleChange}
                                    required
                                    style={{ width: '100%', colorScheme: 'dark' }}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '2rem' }}>
                                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>Reason for Leave</label>
                                <textarea
                                    name="reason"
                                    className="glass-input"
                                    value={formData.reason}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g. Going home for Uttarayan festival"
                                    style={{ width: '100%', minHeight: '100px', resize: 'vertical' }}
                                />
                            </div>
                            <button
                                type="submit"
                                className="primary-btn"
                                disabled={submitting}
                                style={{ width: '100%', padding: '12px', borderRadius: '10px', fontWeight: 'bold' }}
                            >
                                {submitting ? 'SUBMITTING...' : 'SUBMIT LEAVE REQUEST'}
                            </button>
                        </form>
                    </div>

                    <div className="glass-card" style={{ marginTop: '2rem', padding: '1.5rem', borderLeft: '4px solid var(--primary)' }}>
                        <h4 style={{ color: 'var(--primary)', marginBottom: '10px', fontSize: '1rem' }}>💡 Pro Tip</h4>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.6', margin: 0 }}>
                            Approved leaves automatically reduce your meal headcount and ensure you aren't marked absent during your time away.
                        </p>
                    </div>
                </div>

                {/* Leave History */}
                <div>
                    <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                        <div style={{ padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ color: 'var(--text-main)', margin: 0, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span>📜</span> My Leave History
                            </h3>
                            <button onClick={fetchLeaves} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.9rem' }}>Refresh</button>
                        </div>

                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: 'rgba(255,255,255,0.02)' }}>
                                        <th style={{ padding: '1.2rem', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Period</th>
                                        <th style={{ padding: '1.2rem', textAlign: 'left', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Reason</th>
                                        <th style={{ padding: '1.2rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', textTransform: 'uppercase' }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="3" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading history...</td></tr>
                                    ) : leaves.length === 0 ? (
                                        <tr><td colSpan="3" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>No leave records found.</td></tr>
                                    ) : (
                                        leaves.map(leave => (
                                            <tr key={leave.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                                <td style={{ padding: '1.2rem' }}>
                                                    <div style={{ color: 'var(--text-main)', fontWeight: '600' }}>{leave.from_date}</div>
                                                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>to {leave.to_date}</div>
                                                </td>
                                                <td style={{ padding: '1.2rem', color: 'var(--text-muted)', fontSize: '0.9rem', maxWidth: '250px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={leave.reason}>
                                                    {leave.reason}
                                                </td>
                                                <td style={{ padding: '1.2rem', textAlign: 'center' }}>
                                                    <span style={{
                                                        padding: '4px 12px',
                                                        borderRadius: '20px',
                                                        fontSize: '0.8rem',
                                                        fontWeight: '600',
                                                        ...getStatusStyle(leave.status)
                                                    }}>
                                                        {leave.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentLeave;
