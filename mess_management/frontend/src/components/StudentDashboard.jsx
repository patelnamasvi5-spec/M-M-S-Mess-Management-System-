import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useNotify } from '../context/NotificationContext';

const StudentDashboard = () => {
    const { showNotify } = useNotify();
    const [username, setUsername] = useState(localStorage.getItem('username'));
    const [timeLeft, setTimeLeft] = useState('');
    const [nextMeal, setNextMeal] = useState({ name: 'Loading...', menu: 'Loading...' });
    const [bills, setBills] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [menuData, setMenuData] = useState([]);
    const [profile, setProfile] = useState({});
    const [confirmations, setConfirmations] = useState([]);
    const [stats, setStats] = useState(null); // New state for stats
    const navigate = useNavigate();

    // --- 1. Countdown & Next Meal Logic ---
    useEffect(() => {
        const calculateNextMeal = () => {
            const now = new Date();
            const hour = now.getHours();
            const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const dayIndex = now.getDay();

            let targetTime, mealName, currentDay;

            if (hour < 10) {
                targetTime = new Date(now).setHours(10, 0, 0);
                mealName = "Breakfast";
                currentDay = dayNames[dayIndex];
            } else if (hour < 14) {
                targetTime = new Date(now).setHours(14, 0, 0);
                mealName = "Lunch";
                currentDay = dayNames[dayIndex];
            } else if (hour < 21) {
                targetTime = new Date(now).setHours(21, 0, 0);
                mealName = "Dinner";
                currentDay = dayNames[dayIndex];
            } else {
                targetTime = new Date(now).setHours(10, 0, 0);
                targetTime += 86400000;
                mealName = "Breakfast";
                currentDay = dayNames[(dayIndex + 1) % 7];
            }

            // Find description from menuData
            let description = "Not updated yet";
            if (menuData.length > 0) {
                const dayMenu = menuData.find(m => m.day === currentDay && m.meal_type === mealName);
                if (dayMenu && dayMenu.menu_items) {
                    description = dayMenu.menu_items.map(item => typeof item === 'string' ? item : item.item_name).join(", ");
                }
            }

            // Detect allergens
            let allergensFound = [];
            if (profile.allergies && menuData.length > 0) {
                const dayMenu = menuData.find(m => m.day === currentDay && m.meal_type === mealName);
                if (dayMenu && dayMenu.menu_items) {
                    const userAllergies = profile.allergies.toLowerCase().split(',').map(s => s.trim()).filter(s => s !== '');
                    dayMenu.menu_items.forEach(item => {
                        if (typeof item === 'object' && item.ingredients) {
                            const itemIngreds = item.ingredients.toLowerCase().split(',').map(s => s.trim());
                            const matches = userAllergies.filter(a => itemIngreds.includes(a));
                            allergensFound = [...new Set([...allergensFound, ...matches])];
                        }
                    });
                }
            }

            const label = hour >= 21 ? `${mealName} (Tomorrow)` : mealName;
            setNextMeal({ name: label, menu: description, allergens: allergensFound });

            const diff = targetTime - now;
            if (diff > 0) {
                const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                const s = Math.floor((diff % (1000 * 60)) / 1000);
                setTimeLeft(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
            } else {
                setTimeLeft("00:00:00");
            }
        };

        const timer = setInterval(calculateNextMeal, 1000);
        calculateNextMeal();
        return () => clearInterval(timer);
    }, [menuData]);

    // --- 2. Data Fetching ---
    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem('token');
            const headers = { Authorization: `Bearer ${token}` };
            try {
                // Fetch Stats
                const statsRes = await axios.get('/api/student/dashboard-stats/', { headers });
                setStats(statsRes.data);

                const billRes = await axios.get('/api/student/bills/', { headers });
                setBills(billRes.data.bills || []);

                const attRes = await axios.get('/api/student/attendance/', { headers });
                setAttendance(attRes.data || []);

                const menuRes = await axios.get('/api/menu/');
                setMenuData(menuRes.data || []);

                const profileRes = await axios.get('/api/profile/', { headers });
                setProfile(profileRes.data || {});

                const confRes = await axios.get('/api/student/confirmations/', { headers });
                setConfirmations(confRes.data || []);

            } catch (e) {
                console.error(e);
            }
        };
        fetchData();
    }, []);

    const handleSkipMeal = async () => {
        const confirmed = await showNotify("Are you sure you want to skip your next meal? This action cannot be undone.", {
            type: 'confirm',
            status: 'warning',
            title: 'Confirm Skip'
        });

        if (!confirmed) return;

        const token = localStorage.getItem('token');
        try {
            const res = await axios.post('/api/student/skip-meal/', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            showNotify(res.data.message, { status: 'success' });
            const attRes = await axios.get('/api/student/attendance/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAttendance(attRes.data || []);
        } catch (err) {
            showNotify(err.response?.data?.error || "Failed to skip meal", { status: 'error' });
        }
    };

    const handleConfirmMeal = async (dateStr, mealType) => {
        const confirmed = await showNotify(`Are you sure you want to cancel your ${mealType} on ${dateStr}? This action cannot be undone.`, {
            type: 'confirm',
            status: 'warning',
            title: 'Confirm Cancellation'
        });

        if (!confirmed) return;

        const token = localStorage.getItem('token');
        try {
            const res = await axios.post('/api/student/confirmations/', {
                date: dateStr,
                meal_type: mealType
                // No need to send is_confirmed: false, backend assumes action is Cancel
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            showNotify(res.data.message, { status: 'success' });

            // Refresh
            const confRes = await axios.get('/api/student/confirmations/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setConfirmations(confRes.data || []);
        } catch (err) {
            showNotify(err.response?.data?.error || "Action failed", { status: 'error' });
        }
    };

    return (
        <div>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h2 className="page-title">Dashboard</h2>
                    <div className="page-subtitle">Welcome back, {username}</div>
                </div>
                <div style={{
                    width: '45px', height: '45px', background: 'var(--primary)', color: 'white',
                    borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 'bold', cursor: 'pointer', boxShadow: '0 4px 15px var(--primary-glow)'
                }} onClick={() => navigate('/student/profile')}>
                    {username?.[0]?.toUpperCase()}
                </div>
            </div>

            <div className="dashboard-container" style={{ display: 'flex', gap: '2rem', minHeight: 'auto' }}>
                {/* LEFT COLUMN */}
                <div style={{ flex: 2, minWidth: '320px' }}>
                    {/* Special Feast Alert */}
                    <div style={{
                        background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)',
                        color: 'var(--accent-red)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem',
                        display: 'flex', gap: '12px', alignItems: 'center'
                    }}>
                        <span style={{ fontSize: '1.2rem' }}>🎉</span>
                        <div><strong>Special Feast this Friday!</strong> Don't miss the Gulab Jamun.</div>
                    </div>

                    {/* HERO CARD: NEXT MEAL */}
                    <div className="glass-card" style={{
                        padding: '2.5rem', marginBottom: '2rem', position: 'relative', overflow: 'hidden',
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                    }}>
                        <div style={{ zIndex: 2 }}>
                            <h3 style={{ color: 'var(--primary)', fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '0.5rem' }}>
                                Next Meal: {nextMeal.name}
                            </h3>
                            <p style={{ fontSize: '1.5rem', fontWeight: '600', marginBottom: '1rem', color: 'var(--text-main)' }}>{nextMeal.menu}</p>

                            {nextMeal.allergens && nextMeal.allergens.length > 0 && (
                                <div className="status-badge absent" style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    ⚠️ Allergy Warning: Contains {nextMeal.allergens.join(', ')}
                                </div>
                            )}

                            <div style={{ fontFamily: 'monospace', fontSize: '3rem', fontWeight: '700', color: 'var(--text-header)' }}>{timeLeft}</div>
                        </div>
                        <div style={{
                            width: '200px', height: '200px', borderRadius: '50%',
                            background: 'conic-gradient(from 180deg, var(--primary), transparent)',
                            filter: 'blur(60px)', opacity: 0.2, position: 'absolute', right: '-20px'
                        }}></div>
                    </div>

                    {/* ACTION BUTTONS */}
                    <div style={{ display: 'flex', gap: '15px', marginBottom: '2rem' }}>
                        <button className="primary-btn" style={{ background: 'rgba(220, 38, 38, 0.1)', color: 'var(--accent-red)', border: '1px solid var(--accent-red)', flex: 1, opacity: 0.8 }} onClick={handleSkipMeal}>
                            Skip Meal
                        </button>
                        <button className="secondary-btn" style={{ flex: 1 }} onClick={() => navigate('/student/menu')}>View Menu</button>
                        <button className="primary-btn" style={{ flex: 1 }} onClick={() => navigate('/student/feedback')}>Feedback</button>
                    </div>

                    {/* MEAL CONFIRMATION */}
                    <div className="glass-card" style={{ marginBottom: '2rem' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1.5rem', borderBottom: 'var(--glass-border)', paddingBottom: '10px' }}>
                            Meal Confirmation (Auto-Confirmed)
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {[0, 1, 2].map(offset => {
                                const d = new Date();
                                d.setDate(d.getDate() + offset);
                                const dateStr = d.toISOString().split('T')[0];
                                const dailyConf = confirmations.find(c => c.date === dateStr);

                                return (
                                    <div key={dateStr} style={{
                                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                        background: 'rgba(255,255,255,0.03)', padding: '12px 16px', borderRadius: '8px'
                                    }}>
                                        <div style={{ fontWeight: '600', width: '80px', color: 'var(--text-muted)' }}>
                                            {offset === 0 ? 'Today' : offset === 1 ? 'Tomorrow' : d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                        </div>
                                        <div style={{ display: 'flex', gap: '1rem', flex: 1, justifyContent: 'flex-end' }}>
                                            {['Breakfast', 'Lunch', 'Dinner'].map(meal => {
                                                const mealKey = meal.toLowerCase();
                                                const isConfirmed = dailyConf ? dailyConf[mealKey] : false;
                                                const hasPlan = stats?.current_plan?.days_remaining > 0;

                                                return (
                                                    <div key={meal} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{meal}</span>
                                                        <button
                                                            onClick={() => isConfirmed && handleConfirmMeal(dateStr, meal)}
                                                            disabled={!isConfirmed || !hasPlan}
                                                            title={isConfirmed ? "Click to Skip/Cancel" : "Cancelled"}
                                                            style={{
                                                                width: '32px', height: '32px', borderRadius: '6px', border: 'none',
                                                                background: isConfirmed ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                                                                color: isConfirmed ? '#4ade80' : '#f87171',
                                                                cursor: (isConfirmed && hasPlan) ? 'pointer' : 'not-allowed',
                                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                                fontSize: '1rem', opacity: (!hasPlan && !dailyConf) ? 0.3 : 1
                                                            }}
                                                        >
                                                            {isConfirmed ? '✓' : '✕'}
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '1rem', textAlign: 'center' }}>
                            Meals are auto-confirmed with an active plan. Click ✓ to skip a meal.
                        </p>
                    </div>

                    {/* ATTENDANCE WIDGET */}
                    <div className="glass-card">
                        <div style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1.5rem', borderBottom: 'var(--glass-border)', paddingBottom: '10px' }}>
                            Recent Attendance
                        </div>
                        <div style={{ display: 'flex', gap: '15px', overflowX: 'auto', paddingBottom: '5px' }}>
                            {attendance.length > 0 ? attendance.slice(0, 7).map((att, idx) => (
                                <div key={idx} style={{ textAlign: 'center', minWidth: '60px' }}>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '8px' }}>{att.date}</div>
                                    <div className={`status-badge ${att.status === 'Present' ? 'present' : 'absent'}`} style={{ width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', fontSize: '1rem' }}>
                                        {att.meal[0]}
                                    </div>
                                </div>
                            )) : <div style={{ color: 'var(--text-muted)' }}>No recent records.</div>}
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN */}
                <div style={{ flex: 1, minWidth: '250px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    {/* WALLET BALANCE */}
                    <div className="glass-card">
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '5px' }}>Estimated Dues</div>
                        <div style={{ fontSize: '2.2rem', fontWeight: '700', marginBottom: '5px' }}>
                            ₹ {bills.filter(b => b.payment_status === 'Unpaid').reduce((acc, b) => acc + Number(b.total_amount), 0)}
                        </div>
                        <div className="status-badge unpaid">Payment Pending</div>
                    </div>

                    {/* MEALS REMAINING */}
                    {stats && stats.current_plan ? (
                        <div className="glass-card">
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '5px' }}>Plan Days Left</div>
                            <div style={{ fontSize: '2.2rem', fontWeight: '700', marginBottom: '5px', color: stats.expiry_warning ? '#fbbf24' : 'var(--text-header)' }}>
                                {stats.current_plan.days_remaining}
                            </div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Ends {stats.current_plan.end_date}</div>
                            {stats.expiry_warning && (
                                <div style={{ fontSize: '0.85rem', color: '#fbbf24', marginTop: '10px' }}>{stats.reminder_message}</div>
                            )}
                        </div>
                    ) : (
                        <div className="glass-card">
                            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '5px' }}>Plan Status</div>
                            <div style={{ fontSize: '1.5rem', color: '#94a3b8' }}>No Active Plan</div>
                        </div>
                    )}

                    {/* PROFILE QUICK INFO */}
                    <div className="glass-card">
                        <div style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '1rem', borderBottom: 'var(--glass-border)', paddingBottom: '8px' }}>
                            Profile Details
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.95rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-muted)' }}>Hostel</span>
                                <span>{profile.hostel_name || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-muted)' }}>Room</span>
                                <span>{profile.room_number || 'N/A'}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span style={{ color: 'var(--text-muted)' }}>Contact</span>
                                <span>{profile.contact_number || 'N/A'}</span>
                            </div>
                        </div>
                    </div>

                    {/* QR CODE */}
                    <div className="glass-card" style={{ textAlign: 'center' }}>
                        <div style={{ marginBottom: '1rem', fontWeight: '600' }}>My Check-in QR</div>
                        <div style={{ background: 'white', padding: '10px', borderRadius: '12px', display: 'inline-block' }}>
                            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&color=0f172a&bgcolor=f8fafc&data=${username || profile?.roll_number || 'student-qr'}`} alt="QR" width="150" height="150" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentDashboard;
