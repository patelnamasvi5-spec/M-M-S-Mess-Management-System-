import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotify } from '../context/NotificationContext';

const AdminFeedbacks = () => {
    const { showNotify } = useNotify();
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchFeedbacks = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/admin/feedbacks/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFeedbacks(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching feedbacks", err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFeedbacks();
    }, []);

    const handleResolve = async (id) => {
        try {
            const token = localStorage.getItem('token');
            await axios.post(`/api/admin/feedbacks/${id}/resolve/`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            showNotify("Feedback marked as resolved!", { status: 'success' });
            fetchFeedbacks();
        } catch (err) {
            showNotify("Resolve failed", { status: 'error' });
        }
    };

    if (loading) return <div className="dashboard-content">Loading Feedbacks...</div>;

    const renderStars = (rating) => {
        return (
            <div style={{ color: '#fbbf24', fontSize: '1.2rem' }}>
                {"★".repeat(rating)}{"☆".repeat(5 - rating)}
            </div>
        );
    };

    return (
        <div className="dashboard-content">
            <div className="dashboard-header">
                <h2 className="page-title">User Feedback</h2>
            </div>

            <div className="activity-list">
                {feedbacks.length > 0 ? feedbacks.map((fb) => (
                    <div key={fb.id} className="glass-card activity-item" style={{ padding: '1.5rem', marginBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: '700', color: 'var(--primary)' }}>Student: {fb.student_roll}</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                {renderStars(fb.rating)}
                                <span className={`status-badge ${fb.status.toLowerCase()}`}>{fb.status}</span>
                            </div>
                        </div>
                        <p style={{ color: 'var(--text-main)', margin: '10px 0', fontStyle: 'italic', fontSize: '1.05rem' }}>"{fb.message}"</p>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', opacity: 0.8, fontSize: '0.85rem' }}>
                            <span>{new Date(fb.date).toLocaleString()}</span>
                            {fb.status === 'Open' && (
                                <button className="primary-btn" onClick={() => handleResolve(fb.id)} style={{ padding: '5px 15px' }}>Resolve</button>
                            )}
                        </div>
                    </div>
                )) : <div className="empty-state">No feedbacks received yet.</div>}
            </div>

            <style>{`
                .status-badge.open { background: rgba(249, 115, 22, 0.2); color: #fdba74; }
                .status-badge.resolved { background: rgba(34, 197, 94, 0.2); color: #86efac; }
            `}</style>
        </div>
    );
};

export default AdminFeedbacks;
