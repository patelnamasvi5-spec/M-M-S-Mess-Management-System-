import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminHeadcount = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/admin/headcount/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStats(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching headcount:", err);
            setLoading(false);
        }
    };

    if (loading) return <div style={{ color: 'white', padding: '2rem' }}>Loading headcount data...</div>;
    if (!stats) return <div style={{ color: 'red', padding: '2rem' }}>Failed to load data.</div>;

    return (
        <div className="dashboard-content">
            <h3 style={{ color: 'white', marginBottom: '1.5rem' }}>Meal Planning Dashboard</h3>

            {/* Today's Forecast Cards */}
            <div className="forecast-grid">
                {['Breakfast', 'Lunch', 'Dinner'].map(meal => {
                    const expected = stats.forecast[meal];
                    const present = stats.actual_present[meal];
                    const remaining = Math.max(0, expected - present);

                    return (
                        <div key={meal} className="glass-card stat-card glow">
                            <div className="stat-label">TODAY'S {meal.toUpperCase()}</div>
                            <div className="stat-value">{expected}</div>
                            <div className="stat-sub">Expected Students</div>

                            <div style={{ marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '0.8rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                                    <span style={{ color: '#86efac' }}>Marked: {present}</span>
                                    <span style={{ color: remaining > 0 ? '#7dd3fc' : 'var(--text-muted)' }}>
                                        Remaining: {remaining}
                                    </span>
                                </div>
                                <div style={{ height: '4px', background: 'rgba(255,255,255,0.05)', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
                                    <div style={{
                                        width: `${Math.min(100, (present / expected) * 100)}%`,
                                        height: '100%',
                                        background: 'var(--primary)',
                                        transition: 'width 0.5s ease'
                                    }}></div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* 7-Day History Table */}
            <div className="glass-card history-container" style={{ marginTop: '2rem', padding: '1.5rem' }}>
                <h4 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Last 7 Days Attendance History</h4>
                <div className="table-wrapper">
                    <table className="custom-table" style={{ width: '100%' }}>
                        <thead>
                            <tr>
                                <th style={{ textAlign: 'left', padding: '10px' }}>Date</th>
                                <th style={{ textAlign: 'center' }}>Breakfast</th>
                                <th style={{ textAlign: 'center' }}>Lunch</th>
                                <th style={{ textAlign: 'center' }}>Dinner</th>
                                <th style={{ textAlign: 'center' }}>Total Served</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.history.map((day, idx) => {
                                const total = day.stats.Breakfast + day.stats.Lunch + day.stats.Dinner;
                                return (
                                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '12px 10px', color: 'white' }}>
                                            {new Date(day.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                                        </td>
                                        <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{day.stats.Breakfast}</td>
                                        <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{day.stats.Lunch}</td>
                                        <td style={{ textAlign: 'center', color: 'var(--text-muted)' }}>{day.stats.Dinner}</td>
                                        <td style={{ textAlign: 'center', color: 'var(--primary)', fontWeight: 'bold' }}>{total}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            <style>{`
                .forecast-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
                    gap: 20px;
                }
                .stat-card {
                    padding: 1.5rem;
                    text-align: center;
                    border: 1px solid rgba(255,255,255,0.1);
                    transition: transform 0.2s;
                }
                .stat-card:hover {
                    transform: translateY(-5px);
                    border-color: var(--primary);
                }
                .stat-label {
                    color: var(--text-muted);
                    font-size: 0.9rem;
                    letter-spacing: 1px;
                    margin-bottom: 0.5rem;
                }
                .stat-value {
                    font-size: 2.5rem;
                    font-weight: bold;
                    color: white;
                    margin-bottom: 0.25rem;
                }
                .stat-sub {
                    font-size: 0.8rem;
                    color: rgba(255,255,255,0.5);
                }
                .custom-table th {
                    color: var(--text-muted);
                    font-size: 0.85rem;
                    font-weight: 600;
                    border-bottom: 1px solid rgba(255,255,255,0.1);
                    padding-bottom: 10px;
                }
                .glow {
                    box-shadow: 0 0 15px rgba(56, 189, 248, 0.05);
                }
            `}</style>
        </div>
    );
};

export default AdminHeadcount;
