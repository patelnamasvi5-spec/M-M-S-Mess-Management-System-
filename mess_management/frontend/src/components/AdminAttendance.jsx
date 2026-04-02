import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotify } from '../context/NotificationContext';

const AdminAttendance = () => {
    const { showNotify } = useNotify();
    const [attendanceData, setAttendanceData] = useState([]);
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [mealType, setMealType] = useState('Lunch');
    const [loading, setLoading] = useState(true);

    const fetchAttendance = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get(`/api/admin/attendance/?date=${date}&meal_type=${mealType}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const sortedData = res.data.sort((a, b) => {
                const numA = parseInt(a.roll_number.replace(/\D/g, '')) || 0;
                const numB = parseInt(b.roll_number.replace(/\D/g, '')) || 0;
                return numA - numB;
            });
            setAttendanceData(sortedData);
        } catch (err) {
            console.error("Error fetching attendance", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAttendance();
    }, [date, mealType]);

    const handleToggleStatus = async (studentId, currentStatus) => {
        const newStatus = currentStatus === 'Present' ? 'Absent' : 'Present';
        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/admin/attendance/', {
                student_id: studentId,
                status: newStatus,
                date: date,
                meal_type: mealType
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            // Optimistic update
            setAttendanceData(prev => prev.map(item =>
                item.student_id === studentId ? { ...item, status: newStatus } : item
            ));
            showNotify(`Marked as ${newStatus}`, { status: 'success' });
        } catch (err) {
            const msg = err.response?.data?.error || "Failed to update attendance";
            showNotify(msg, { status: 'error' });
            // Revert optimistic update
            setAttendanceData(prev => prev.map(item =>
                item.student_id === studentId ? { ...item, status: currentStatus } : item
            ));
        }
    };

    return (
        <div className="dashboard-content dashboard-bg">
            <div className="dashboard-header" style={{ alignItems: 'flex-start' }}>
                <div>
                    <h2 className="page-title">Daily Attendance</h2>
                    <div className="welcome-text">Manage student presence and meals</div>
                </div>

                <div className="glass-card" style={{ padding: '5px 15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '1.2rem' }}>📅</span>
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-main)',
                            fontSize: '1rem',
                            padding: '5px',
                            cursor: 'pointer',
                            outline: 'none',
                            fontFamily: 'inherit'
                        }}
                    />
                </div>
            </div>

            {/* Meal Tabs */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '2rem', background: 'rgba(255,255,255,0.03)', padding: '5px', borderRadius: '12px', width: 'fit-content' }}>
                {['Breakfast', 'Lunch', 'Dinner'].map(meal => (
                    <button
                        key={meal}
                        onClick={() => setMealType(meal)}
                        style={{
                            padding: '10px 25px',
                            borderRadius: '8px',
                            border: 'none',
                            background: mealType === meal ? 'var(--primary)' : 'transparent',
                            color: mealType === meal ? '#fff' : 'var(--text-muted)',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease',
                            boxShadow: mealType === meal ? '0 4px 12px rgba(56, 189, 248, 0.3)' : 'none'
                        }}
                    >
                        {meal}
                    </button>
                ))}
            </div>

            {loading ? (
                <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading attendance logs...</div>
            ) : (
                <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                    <th style={{ padding: '1.2rem', textAlign: 'left', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Roll Number</th>
                                    <th style={{ padding: '1.2rem', textAlign: 'left', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Student Name</th>
                                    <th style={{ padding: '1.2rem', textAlign: 'left', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Status</th>
                                    <th style={{ padding: '1.2rem', textAlign: 'right', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attendanceData.map((item) => (
                                    <tr key={item.student_id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', transition: 'background 0.2s' }} className="table-row-hover">
                                        <td style={{ padding: '1.2rem', fontWeight: '700', color: 'var(--primary)' }}>{item.roll_number}</td>
                                        <td style={{ padding: '1.2rem', color: 'var(--text-main)' }}>{item.student_name}</td>
                                        <td style={{ padding: '1.2rem' }}>
                                            <span
                                                className={`status-badge ${item.is_locked ? 'absent' : item.status.toLowerCase()}`}
                                                style={{
                                                    background: item.status === 'Present' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                    color: item.status === 'Present' ? '#86efac' : '#fca5a5',
                                                    border: `1px solid ${item.status === 'Present' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                                                    borderRadius: '20px', padding: '5px 12px', fontSize: '0.85rem'
                                                }}
                                            >
                                                {item.is_locked ? 'Locked' : item.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1.2rem', textAlign: 'right' }}>
                                            <button
                                                disabled={item.is_locked}
                                                onClick={() => handleToggleStatus(item.student_id, item.status)}
                                                style={{
                                                    padding: '8px 16px',
                                                    fontSize: '0.85rem',
                                                    background: item.status === 'Present' ? 'rgba(255,255,255,0.05)' : 'var(--primary)',
                                                    color: item.status === 'Present' ? 'var(--text-muted)' : '#fff',
                                                    border: item.status === 'Present' ? '1px solid rgba(255,255,255,0.1)' : 'none',
                                                    borderRadius: '6px',
                                                    cursor: item.is_locked ? 'not-allowed' : 'pointer',
                                                    transition: 'all 0.2s',
                                                    opacity: item.is_locked ? 0.5 : 1
                                                }}
                                            >
                                                {item.status === 'Present' ? 'Mark Absent' : 'Mark Present'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {attendanceData.length === 0 && (
                            <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                No attendance records found for this date.
                            </div>
                        )}
                    </div>
                </div>
            )}

            <style>{`
                .table-row-hover:hover {
                    background: rgba(255,255,255,0.03);
                }
                /* Custom Date Input Styling */
                input[type="date"]::-webkit-calendar-picker-indicator {
                    filter: invert(1);
                    cursor: pointer;
                }
            `}</style>
        </div>
    );
};

export default AdminAttendance;
