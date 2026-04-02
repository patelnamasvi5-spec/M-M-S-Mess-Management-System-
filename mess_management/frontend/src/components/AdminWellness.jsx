import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminWellness = () => {
    const [allergyReport, setAllergyReport] = useState(null);
    const [votingResults, setVotingResults] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };
        try {
            const [allergyRes, votingRes] = await Promise.all([
                axios.get('/api/admin/allergy-report/', { headers }),
                axios.get('/api/voting/candidates/', { headers })
            ]);
            setAllergyReport(allergyRes.data);
            setVotingResults(votingRes.data.candidates);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Analyzing wellness data... 🧬</div>;

    const totalVotes = votingResults.reduce((sum, c) => sum + (c.vote_count || 0), 0);
    const winner = votingResults.length > 0 ? [...votingResults].sort((a, b) => b.vote_count - a.vote_count)[0] : null;

    return (
        <div className="wellness-report animate-fade-in">
            <div className="wellness-grid-columns" style={{ display: 'grid', gridTemplateColumns: 'minmax(400px, 1fr) 1fr', gap: '2rem' }}>

                {/* Allergy Section */}
                <div className="glass-card wellness-section" style={{ padding: '2.5rem' }}>
                    <h3 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '1.5rem' }}>🛡️</span> Allergy & Wellness Headcount
                    </h3>

                    <div className="allergy-stats-row">
                        <StatBox label="Nuts" count={allergyReport.nuts} color="#fca5a5" />
                        <StatBox label="Dairy" count={allergyReport.dairy} color="#93c5fd" />
                        <StatBox label="Gluten" count={allergyReport.gluten} color="#fbbf24" />
                        <StatBox label="Eggs" count={allergyReport.eggs} color="#fcd34d" />
                        <StatBox label="Soy" count={allergyReport.soy} color="#86efac" />
                    </div>

                    <div style={{ marginTop: '3rem' }}>
                        <h4 style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.2rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            Impacted Students Detail
                        </h4>
                        <div className="students-scroll-list">
                            {allergyReport.detailed_list.length > 0 ? allergyReport.detailed_list.map((s, idx) => (
                                <div key={idx} className="student-allergy-row">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                        <strong style={{ color: 'var(--text-main)' }}>{s.name}</strong>
                                        <span style={{ color: 'var(--primary)', fontSize: '0.8rem' }}>{s.roll}</span>
                                    </div>
                                    <div style={{ color: '#fca5a5', fontSize: '0.85rem' }}>Matches: {s.allergies}</div>
                                </div>
                            )) : (
                                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                                    No students with declared allergies.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Voting Section */}
                <div className="glass-card wellness-section" style={{ padding: '2.5rem' }}>
                    <h3 style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '1.5rem' }}>🗳️</span> Surprise Dish Voting Trends
                    </h3>

                    {winner && totalVotes > 0 ? (
                        <div className="winner-alert-card">
                            <div className="winner-badge">FRONT-RUNNER</div>
                            <div className="winner-dish-name">✨ {winner.name}</div>
                            <div className="winner-stats">{winner.vote_count} votes • {Math.round((winner.vote_count / totalVotes) * 100)}% lead</div>
                        </div>
                    ) : (
                        <div className="winner-alert-card" style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.1)' }}>
                            <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No votes recorded yet.</div>
                        </div>
                    )}

                    <div className="voting-progress-list" style={{ marginTop: '2.5rem' }}>
                        {votingResults.map(c => {
                            const pct = totalVotes > 0 ? (c.vote_count / totalVotes) * 100 : 0;
                            return (
                                <div key={c.id} style={{ marginBottom: '1.8rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.95rem' }}>
                                        <span style={{ color: 'var(--text-main)' }}>{c.name}</span>
                                        <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{Math.round(pct)}%</span>
                                    </div>
                                    <div className="progress-track">
                                        <div
                                            className="progress-fill"
                                            style={{ width: `${pct}%` }}
                                        ></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            <style>{`
                .allergy-stats-row {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
                    gap: 15px;
                }
                .stat-card-mini {
                    padding: 15px 10px;
                    background: rgba(255,255,255,0.03);
                    border-radius: 12px;
                    text-align: center;
                    border: 1px solid rgba(255,255,255,0.05);
                    transition: transform 0.3s;
                }
                .stat-card-mini:hover { transform: translateY(-3px); background: rgba(255,255,255,0.05); }
                .stat-val { font-size: 1.6rem; font-weight: 800; margin-bottom: 2px; }
                .stat-lab { font-size: 0.7rem; color: var(--text-muted); text-transform: uppercase; font-weight: 700; }
                
                .students-scroll-list {
                    max-height: 250px;
                    overflow-y: auto;
                    padding-right: 12px;
                }
                .student-allergy-row {
                    padding: 12px;
                    background: rgba(255,255,255,0.02);
                    border-radius: 8px;
                    margin-bottom: 10px;
                    border: 1px solid rgba(255,255,255,0.03);
                }
                
                .winner-alert-card {
                    padding: 1.5rem;
                    background: rgba(56, 189, 248, 0.08);
                    border-radius: 15px;
                    border: 1px solid rgba(56, 189, 248, 0.3);
                    position: relative;
                    overflow: hidden;
                }
                .winner-badge {
                    display: inline-block;
                    padding: 4px 10px;
                    background: var(--primary);
                    color: #0f172a;
                    font-weight: 800;
                    font-size: 0.65rem;
                    border-radius: 4px;
                    margin-bottom: 10px;
                }
                .winner-dish-name { font-size: 1.4rem; font-weight: 800; color: white; }
                .winner-stats { font-size: 0.85rem; color: var(--text-muted); margin-top: 5px; }
                
                .progress-track {
                    height: 8px;
                    background: rgba(255,255,255,0.05);
                    border-radius: 4px;
                    overflow: hidden;
                }
                .progress-fill {
                    height: 100%;
                    background: linear-gradient(90deg, var(--primary), #0ea5e9);
                    border-radius: 4px;
                    transition: width 1s cubic-bezier(0.4, 0, 0.2, 1);
                }
                
                @media (max-width: 1000px) {
                    .wellness-grid-columns { grid-template-columns: 1fr !important; }
                }
            `}</style>
        </div>
    );
};

const StatBox = ({ label, count, color }) => (
    <div className="stat-card-mini">
        <div className="stat-val" style={{ color }}>{count}</div>
        <div className="stat-lab">{label}</div>
    </div>
);

export default AdminWellness;
