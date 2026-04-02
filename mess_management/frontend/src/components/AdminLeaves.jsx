import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotify } from '../context/NotificationContext';

const AdminLeaves = () => {
    const { showNotify } = useNotify();
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchLeaves = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/admin/leaves/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setLeaves(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching leaves", err);
        }
    };

    useEffect(() => {
        fetchLeaves();
    }, []);

    const handleAction = async (id, status) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`/api/admin/leaves/${id}/action/`,
                { status },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            await showNotify(`Leave ${status} successfully!`, { status: 'success' });
            fetchLeaves();
        } catch (err) {
            showNotify("Action failed", { status: 'error' });
        }
    };

    if (loading) return <div className="dashboard-content">Loading Leaves...</div>;

    return (
        <div className="dashboard-content">
            <div className="dashboard-header">
                <h2 className="page-title">Leave Approvals</h2>
            </div>

            <div className="glass-card section-card">
                <table className="inventory-table">
                    <thead>
                        <tr>
                            <th>Student</th>
                            <th>Period</th>
                            <th>Reason</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {leaves.map(leave => (
                            <tr key={leave.id}>
                                <td>
                                    <div style={{ fontWeight: '600' }}>{leave.student_name}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{leave.student_roll}</div>
                                </td>
                                <td>{leave.from_date} to {leave.to_date}</td>
                                <td style={{ maxWidth: '200px', fontSize: '0.9rem' }}>{leave.reason}</td>
                                <td>
                                    <span className={`status-badge ${leave.status.toLowerCase()}`}>
                                        {leave.status}
                                    </span>
                                </td>
                                <td>
                                    {leave.status === 'Pending' ? (
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button className="primary-btn" onClick={() => handleAction(leave.id, 'Approved')} style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Approve</button>
                                            <button className="primary-btn" onClick={() => handleAction(leave.id, 'Rejected')} style={{ padding: '6px 12px', fontSize: '0.8rem', background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5' }}>Reject</button>
                                        </div>
                                    ) : (
                                        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Completed</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <style>{`
                .inventory-table {
                    width: 100%;
                    border-collapse: collapse;
                }
                .inventory-table th, .inventory-table td {
                    padding: 1.2rem;
                    text-align: left;
                    border-bottom: 1px solid rgba(255,255,255,0.1);
                }
                .status-badge.pending { background: rgba(249, 115, 22, 0.2); color: #fdba74; }
                .status-badge.approved { background: rgba(34, 197, 94, 0.2); color: #86efac; }
                .status-badge.rejected { background: rgba(239, 68, 68, 0.2); color: #fca5a5; }
            `}</style>
        </div>
    );
};

export default AdminLeaves;
