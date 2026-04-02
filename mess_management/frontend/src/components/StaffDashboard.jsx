import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotify } from '../context/NotificationContext';

const StaffDashboard = () => {
    const { showNotify } = useNotify();
    const [scanResult, setScanResult] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [currentMeal, setCurrentMeal] = useState('');

    const getMealStatus = () => {
        const now = new Date();
        const hour = now.getHours();
        const min = now.getMinutes();
        const timeVal = hour * 100 + min;

        if (timeVal >= 730 && timeVal <= 1000) return 'Breakfast';
        if (timeVal >= 1230 && timeVal <= 1430) return 'Lunch';
        if (timeVal >= 1930 && timeVal <= 2130) return 'Dinner';
        return null;
    };

    useEffect(() => {
        setCurrentMeal(getMealStatus());
        const timer = setInterval(() => setCurrentMeal(getMealStatus()), 60000);
        return () => clearInterval(timer);
    }, []);

    const handleScan = async (e) => {
        e.preventDefault();

        if (!currentMeal) {
            showNotify("Cannot mark attendance outside of meal hours.", { status: 'error' });
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('/api/staff/mark-attendance/',
                { roll_number: scanResult },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            showNotify(res.data.message, { status: 'success' });
            setScanResult('');
        } catch (err) {
            showNotify(err.response?.data?.error || "Failed to mark attendance", { status: 'error' });
        }
    };

    return (
        <div className="dashboard-content dashboard-bg">
            <div className="dashboard-header">
                <div>
                    <h2 className="page-title">Staff Portal</h2>
                    <div className="welcome-text">Strict Real-time Attendance Scanning</div>
                </div>
                {currentMeal ? (
                    <div className="live-indicator" style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#86efac', fontWeight: 'bold' }}>
                        <div className="pulse"></div> LIVE: {currentMeal}
                    </div>
                ) : (
                    <div style={{ color: '#fca5a5', fontWeight: 'bold' }}>🔴 MESS CLOSED</div>
                )}
            </div>

            <div className="glass-card section-card" style={{ maxWidth: '600px', margin: '2rem auto' }}>
                <div className="section-title">
                    {currentMeal ? `Scan for ${currentMeal}` : "Attendance Restricted"}
                </div>

                {!currentMeal && (
                    <div style={{ padding: '20px', background: 'rgba(239, 68, 68, 0.1)', borderRadius: '12px', border: '1px solid rgba(239, 68, 68, 0.2)', marginBottom: '20px' }}>
                        <p style={{ color: '#fca5a5', fontSize: '0.9rem', marginBottom: 0 }}>
                            Attendance can only be marked during:
                            <br />• Breakfast: 07:30 - 10:00
                            <br />• Lunch: 12:30 - 14:30
                            <br />• Dinner: 19:30 - 21:30
                        </p>
                    </div>
                )}

                <form onSubmit={handleScan}>
                    <input
                        type="text"
                        placeholder="Scan QR or Enter Roll No"
                        value={scanResult}
                        onChange={(e) => setScanResult(e.target.value)}
                        disabled={!currentMeal}
                        style={{
                            fontSize: '1.4rem',
                            padding: '1.5rem',
                            width: '100%',
                            marginBottom: '20px',
                            background: currentMeal ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.4)',
                            border: '2px solid' + (currentMeal ? ' var(--primary)' : ' transparent')
                        }}
                    />
                    <button
                        type="submit"
                        className="primary-btn"
                        disabled={!currentMeal || !scanResult}
                        style={{ width: '100%', fontSize: '1.2rem', padding: '15px' }}
                    >
                        Mark Present
                    </button>
                </form>

                <div style={{ marginTop: '30px', padding: '20px', borderTop: '1px solid var(--border-color)', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    <div style={{ marginBottom: '5px', fontWeight: 'bold' }}>💡 INSTRUCTIONS:</div>
                    1. Ensure scanner is pointed at student QR code.<br />
                    2. System automatically detects current meal.<br />
                    3. Inventory is deducted instantly upon successful scan.
                </div>
            </div>

            <style>{`
                .pulse {
                    width: 10px; height: 10px;
                    background: #22c55e;
                    border-radius: 50%;
                    box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7);
                    animation: pulse-ring 1.5s infinite;
                }
                @keyframes pulse-ring {
                    0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.7); }
                    70% { box-shadow: 0 0 0 10px rgba(34, 197, 94, 0); }
                    100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
                }
            `}</style>
        </div>
    );
};

export default StaffDashboard;
