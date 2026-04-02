import React, { useState } from 'react';
import axios from 'axios';
import { useNotify } from '../context/NotificationContext';

const StudentFeedback = () => {
    const { showNotify } = useNotify();
    const [message, setMessage] = useState('');
    const [rating, setRating] = useState(5);
    const [hover, setHover] = useState(0);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!message.trim()) return;

        const confirmed = await showNotify("Are you sure you want to send this feedback?", {
            type: 'confirm',
            status: 'info',
            title: 'Confirm Submission'
        });

        if (!confirmed) return;

        setLoading(true);
        setSuccess('');
        setError('');

        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/student/feedback/',
                { message, rating },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setSuccess('Thank you for your feedback! It has been submitted successfully.');
            setMessage('');
            setRating(5);
        } catch (err) {
            setError('Failed to submit feedback. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard-content dashboard-bg">
            <div className="dashboard-header">
                <div>
                    <h2 className="page-title">Share Feedback</h2>
                    <div className="welcome-text">Help us improve your mess experience</div>
                </div>
            </div>

            <div className="glass-card section-card" style={{ maxWidth: '700px', margin: '2rem 0' }}>
                <form onSubmit={handleSubmit}>

                    {/* Rating Section */}
                    <div className="form-group" style={{ marginBottom: '2rem', textAlign: 'center' }}>
                        <label style={{ display: 'block', marginBottom: '15px', color: 'var(--primary)', fontWeight: '600', fontSize: '1.1rem' }}>
                            Rate your experience
                        </label>
                        <div className="star-rating">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    className={`star-btn ${(hover || rating) >= star ? 'active' : ''}`}
                                    onClick={() => setRating(star)}
                                    onMouseEnter={() => setHover(star)}
                                    onMouseLeave={() => setHover(0)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        cursor: 'pointer',
                                        fontSize: '2.5rem',
                                        padding: '0 5px',
                                        transition: 'transform 0.2s',
                                        color: (hover || rating) >= star ? '#fbbf24' : 'rgba(255,255,255,0.1)',
                                        transform: hover === star ? 'scale(1.2)' : 'scale(1)'
                                    }}
                                >
                                    ★
                                </button>
                            ))}
                        </div>
                        <div style={{ marginTop: '10px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            {rating === 1 && "Poor"}
                            {rating === 2 && "Fair"}
                            {rating === 3 && "Good"}
                            {rating === 4 && "Very Good"}
                            {rating === 5 && "Excellent"}
                        </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                        <label style={{ display: 'block', marginBottom: '10px', color: 'var(--primary)', fontWeight: '600' }}>
                            Your Comments
                        </label>
                        <textarea
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Tell us about the food quality, service, or any specific suggestions..."
                            required
                            style={{
                                width: '100%',
                                minHeight: '150px',
                                padding: '1.2rem',
                                borderRadius: '12px',
                                background: 'rgba(0,0,0,0.2)',
                                border: '1px solid var(--border-color)',
                                color: 'white',
                                fontSize: '1rem',
                                resize: 'vertical'
                            }}
                        />
                    </div>

                    <button
                        type="submit"
                        className="primary-btn"
                        disabled={loading || !message.trim()}
                        style={{ width: '100%', padding: '15px', borderRadius: '12px', fontWeight: 'bold', fontSize: '1rem' }}
                    >
                        {loading ? 'Submitting...' : 'SEND FEEDBACK'}
                    </button>

                    {success && (
                        <div className="animate-fade-in" style={{ marginTop: '20px', padding: '15px', background: 'rgba(34, 197, 94, 0.1)', color: '#86efac', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                            ✅ {success}
                        </div>
                    )}
                    {error && (
                        <div className="animate-fade-in" style={{ marginTop: '20px', padding: '15px', background: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                            ❌ {error}
                        </div>
                    )}
                </form>
            </div>

            <div className="glass-card info-card" style={{ maxWidth: '700px' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.6', margin: 0 }}>
                    <strong>Note:</strong> Your feedback is valuable to us. Regular reviews are performed by the Mess Committee to ensure high standards of hygiene and taste.
                </p>
            </div>

            <style>{`
                .star-btn {
                    outline: none;
                }
                .star-btn.active {
                    text-shadow: 0 0 15px rgba(251, 191, 36, 0.5);
                }
                .animate-fade-in {
                    animation: fadeIn 0.3s ease-out;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};

export default StudentFeedback;
