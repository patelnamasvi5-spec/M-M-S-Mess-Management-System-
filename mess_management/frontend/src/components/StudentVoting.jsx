import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotify } from '../context/NotificationContext';

const StudentVoting = () => {
    const { showNotify } = useNotify();
    const [candidates, setCandidates] = useState([]);
    const [hasVoted, setHasVoted] = useState(false);
    const [weekNumber, setWeekNumber] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        fetchVotingData();

        // Countdown to Sunday 00:00 (end of voting)
        const timer = setInterval(calculateTimeLeft, 1000);
        return () => clearInterval(timer);
    }, []);

    const fetchVotingData = async () => {
        const token = localStorage.getItem('token');
        try {
            const res = await axios.get('/api/voting/candidates/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCandidates(res.data.candidates);
            setHasVoted(res.data.has_voted);
            setWeekNumber(res.data.week_number);
        } catch (err) {
            setError("Failed to load voting data.");
        } finally {
            setLoading(false);
        }
    };

    const calculateTimeLeft = () => {
        const now = new Date();
        const sunday = new Date();
        sunday.setDate(now.getDate() + (7 - now.getDay()) % 7);
        sunday.setHours(23, 59, 59, 999);

        const diff = sunday - now;
        if (diff > 0) {
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const mins = Math.floor((diff / (1000 * 60)) % 60);
            const secs = Math.floor((diff / 1000) % 60);
            setTimeLeft(`${days}d ${hours}h ${mins}m ${secs}s`);
        } else {
            setTimeLeft("Voting Closed");
        }
    };

    const handleVote = async (id) => {
        const token = localStorage.getItem('token');
        try {
            await axios.post('/api/voting/vote/', { candidate_id: id }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setHasVoted(true);
            fetchVotingData();
            showNotify("Vote cast successfully!", { status: 'success' });
        } catch (err) {
            showNotify(err.response?.data?.error || "Failed to cast vote.", { status: 'error' });
        }
    };

    if (loading) return <div className="dashboard-content dashboard-bg">Loading ballots... 🗳️</div>;

    const totalVotes = candidates.reduce((sum, c) => sum + (c.vote_count || 0), 0);

    return (
        <div className="dashboard-content dashboard-bg">
            <div className="dashboard-header">
                <div>
                    <h2 className="page-title">Surprise Dish Voting</h2>
                    <div className="welcome-text">Vote for next Sunday's special meal!</div>
                </div>
                <div className="timer-badge">
                    Voting Ends in: <strong>{timeLeft}</strong>
                </div>
            </div>

            {hasVoted ? (
                <div className="glass-card animate-fade-in" style={{ padding: '3rem', maxWidth: '600px', margin: '0 auto' }}>
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <span style={{ fontSize: '3rem' }}>🎉</span>
                        <h3 style={{ fontSize: '1.8rem', marginTop: '1rem', color: 'var(--text-header)' }}>Thank you for voting!</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Stay tuned for the winner announcement this Sunday.</p>
                    </div>

                    <div className="live-results">
                        <h4 style={{ marginBottom: '1.5rem', color: 'var(--primary)', fontSize: '1.1rem' }}>Live Standings</h4>
                        {candidates.map(candidate => {
                            const percentage = totalVotes > 0 ? (candidate.vote_count / totalVotes) * 100 : 0;
                            return (
                                <div key={candidate.id} style={{ marginBottom: '1.5rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                                        <span>{candidate.name}</span>
                                        <span>{Math.round(percentage)}% ({candidate.vote_count} votes)</span>
                                    </div>
                                    <div className="progress-bar-bg">
                                        <div
                                            className="progress-bar-fill"
                                            style={{
                                                width: `${percentage}%`,
                                                background: 'linear-gradient(90deg, var(--primary), #0ea5e9)'
                                            }}
                                        ></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }} className="animate-fade-in">
                    {candidates.map(candidate => (
                        <div key={candidate.id} className="glass-card" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', padding: 0 }}>
                            <div style={{
                                height: '180px', background: 'rgba(255,255,255,0.03)', display: 'flex',
                                alignItems: 'center', justifyContent: 'center', borderBottom: 'var(--glass-border)'
                            }}>
                                {candidate.image_url ? (
                                    <img src={candidate.image_url} alt={candidate.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <div style={{ fontSize: '4rem', opacity: 0.5 }}>🍽️</div>
                                )}
                            </div>
                            <div style={{ padding: '1.5rem', textAlign: 'center' }}>
                                <h3 style={{ marginBottom: '1.2rem', fontSize: '1.25rem', color: 'var(--text-header)' }}>{candidate.name}</h3>
                                <button
                                    className="primary-btn"
                                    onClick={() => handleVote(candidate.id)}
                                    style={{ width: '100%' }}
                                >
                                    Cast Your Vote
                                </button>
                            </div>
                        </div>
                    ))}
                    {candidates.length === 0 && (
                        <div className="glass-card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
                            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🗳️</div>
                            <p style={{ fontStyle: 'italic' }}>No candidates for this week yet. Check back soon!</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default StudentVoting;
