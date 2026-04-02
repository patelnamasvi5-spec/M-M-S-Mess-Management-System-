import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useNotify } from '../context/NotificationContext';

const AdminDashboard = () => {
    const { showNotify } = useNotify();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        headcount: 0,
        stock_alerts: [],
        revenue: 0,
        activity_feed: []
    });
    const [confStats, setConfStats] = useState({
        Breakfast: 0,
        Lunch: 0,
        Dinner: 0
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await axios.get('/api/dashboard/stats/', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setStats(res.data);

                const confRes = await axios.get('/api/admin/confirmation-stats/', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setConfStats(confRes.data);
            } catch (err) {
                console.error("Error fetching stats", err);
            }
        };
        fetchStats();
    }, []);

    const handleGenerateBills = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('/api/admin/generate-bills/', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            showNotify(res.data.message, { status: 'success' });
        } catch (err) {
            showNotify("Failed to generate bills", { status: 'error' });
        }
    };

    return (
        <div className="dashboard-content dashboard-bg">
            <div className="dashboard-header">
                <div>
                    <h2 className="page-title">Admin Console</h2>
                    <div className="welcome-text">Overview of Mess Operations</div>
                </div>
                <button
                    className="primary-btn"
                    style={{ fontSize: '0.9rem', padding: '10px 20px' }}
                    onClick={() => navigate('/admin/students?add=true')}
                >
                    + Add Student
                </button>
            </div>

            {/* Quick Stats Row */}
            <div className="summary-cards-section">
                <div className="summary-card">
                    <div className="summary-card-icon" style={{ background: 'rgba(56, 189, 248, 0.2)', color: '#7dd3fc' }}>👥</div>
                    <div className="summary-card-content">
                        <div className="summary-card-label">Total Headcount</div>
                        <div className="summary-card-value">{stats.headcount}</div>
                        <div style={{ fontSize: '0.8rem', color: '#86efac', marginTop: '4px' }}>Live Count</div>
                    </div>
                </div>
                <div className="summary-card">
                    <div className="summary-card-icon" style={{ background: stats.stock_alerts.length > 0 ? 'rgba(239, 68, 68, 0.2)' : 'rgba(34, 197, 94, 0.2)', color: stats.stock_alerts.length > 0 ? '#fca5a5' : '#86efac' }}>
                        {stats.stock_alerts.length > 0 ? '⚠️' : '✅'}
                    </div>
                    <div className="summary-card-content">
                        <div className="summary-card-label">Stock Alerts</div>
                        <div className="summary-card-value">{stats.stock_alerts.length}</div>
                        <div style={{ fontSize: '0.8rem', marginTop: '4px', color: stats.stock_alerts.length > 0 ? '#fca5a5' : '#86efac' }}>
                            {stats.stock_alerts.length > 0 ? 'Action Needed' : 'All Secure'}
                        </div>
                    </div>
                </div>
                <div className="summary-card">
                    <div className="summary-card-icon" style={{ background: 'rgba(251, 191, 36, 0.2)', color: '#fcd34d' }}>💰</div>
                    <div className="summary-card-content">
                        <div className="summary-card-label">Monthly Revenue</div>
                        <div className="summary-card-value">₹ {stats.revenue}</div>
                        <div style={{ fontSize: '0.8rem', color: '#86efac', marginTop: '4px' }}>Updated Today</div>
                    </div>
                </div>
            </div>

            {/* Main Content Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>

                {/* Left Column */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {/* Meal Forecast */}
                    <div className="glass-card">
                        <div style={{ marginBottom: '1.5rem', borderBottom: 'var(--glass-border)', paddingBottom: '1rem' }}>
                            <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Kitchen Forecast</h3>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Confirmed meals for today</div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
                            {['Breakfast', 'Lunch', 'Dinner'].map(meal => (
                                <div key={meal} style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '12px', padding: '15px', textAlign: 'center' }}>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>{meal}</div>
                                    <div style={{ fontSize: '1.8rem', fontWeight: '700', color: 'var(--text-header)' }}>{confStats[meal] || 0}</div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Recent Activity */}
                    <div className="glass-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: 'var(--glass-border)', paddingBottom: '1rem' }}>
                            <h3 style={{ fontSize: '1.2rem', margin: 0 }}>Recent Activity</h3>
                            <button className="secondary-btn" style={{ fontSize: '0.8rem', padding: '4px 10px' }}>View All</button>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {stats.activity_feed.length > 0 ? stats.activity_feed.map((act) => (
                                <div key={act.id} style={{ display: 'flex', alignItems: 'center', gap: '15px', paddingBottom: '15px', borderBottom: '1px solid var(--border-color)' }}>
                                    <div style={{ width: '40px', height: '40px', background: 'rgba(255,255,255,0.05)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        🍽️
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: '600', color: 'var(--text-main)', fontSize: '0.95rem' }}>{act.text}</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Inventory Update</div>
                                    </div>
                                    <div style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-muted)' }}>{act.time}</div>
                                </div>
                            )) : (
                                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic' }}>No recent activity to report.</div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Quick Actions & Status */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                    {/* Quick Actions */}
                    <div className="glass-card">
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', borderBottom: 'var(--glass-border)', paddingBottom: '1rem' }}>Quick Actions</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px' }}>
                            {[
                                { label: 'Update Weekly Menu', path: '/admin/menu', icon: '📅' },
                                { label: 'Manage Inventory', path: '/admin/inventory', icon: '📦' },
                                { label: 'Mark Attendance', path: '/admin/attendance', icon: '📝' },
                                { label: 'View Reports', path: '/admin/reports', icon: '📊' }
                            ].map(action => (
                                <button
                                    key={action.path}
                                    className="secondary-btn"
                                    style={{ textAlign: 'left', display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px' }}
                                    onClick={() => navigate(action.path)}
                                >
                                    <span>{action.icon}</span>
                                    {action.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* System Status */}
                    <div className="glass-card" style={{ background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1) 0%, rgba(15, 23, 42, 0.6) 100%)', border: '1px solid rgba(249, 115, 22, 0.2)' }}>
                        <h3 style={{ fontSize: '1.2rem', marginBottom: '1.5rem', color: '#fdba74' }}>System Status</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Pending Leaves</span>
                                <span className={`status-badge ${stats.system_status?.pending_leaves > 0 ? 'absent' : 'present'}`}>
                                    {stats.system_status?.pending_leaves || 0}
                                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Low Stock Items</span>
                                <span className={`status-badge ${stats.system_status?.low_stock_items > 0 ? 'absent' : 'present'}`}>
                                    {stats.system_status?.low_stock_items || 0}
                                </span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Active Students</span>
                                <span style={{ color: 'var(--text-header)', fontWeight: 'bold' }}>{stats.system_status?.active_students || 0}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '15px' }}>
                                <div style={{ width: '8px', height: '8px', background: '#4ade80', borderRadius: '50%', boxShadow: '0 0 10px #4ade80' }}></div>
                                <span style={{ color: 'var(--text-main)', fontSize: '0.85rem' }}>
                                    Server Time: {stats.system_status?.server_time || '00:00:00'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
