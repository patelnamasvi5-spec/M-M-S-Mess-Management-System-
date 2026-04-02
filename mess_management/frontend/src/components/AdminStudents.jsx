import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
import { useNotify } from '../context/NotificationContext';

const AdminStudents = () => {
    const { showNotify } = useNotify();
    const location = useLocation();
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [formStep, setFormStep] = useState(1);
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        roll_number: '',
        contact_number: '',
        hostel_name: 'Block A',
        room_number: '',
        password: '',
        mess_plan: 'Monthly',
        billing_type: 'Monthly',
        start_date: new Date().toISOString().split('T')[0],
        is_active: true,
        payment_status: 'Unpaid',
        prefers_breakfast: true,
        prefers_lunch: true,
        prefers_dinner: true
    });
    const [formErrors, setFormErrors] = useState({});
    const [countryCode, setCountryCode] = useState('+91');

    const countryConfigs = {
        '+91': { name: 'India', length: [10], flag: '🇮🇳' },
        '+1': { name: 'USA/Canada', length: [10], flag: '🇺🇸' },
        '+44': { name: 'UK', length: [10, 11], flag: '🇬🇧' },
        '+61': { name: 'Australia', length: [9], flag: '🇦🇺' },
        '+971': { name: 'UAE', length: [9], flag: '🇦🇪' },
        '+977': { name: 'Nepal', length: [10], flag: '🇳🇵' },
    };

    const fetchStudents = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/admin/students/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const sortedStudents = res.data.sort((a, b) => {
                const numA = parseInt(a.roll_number.replace(/\D/g, '')) || 0;
                const numB = parseInt(b.roll_number.replace(/\D/g, '')) || 0;
                return numA - numB;
            });
            setStudents(sortedStudents);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching students", err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStudents();

        // Handle auto-open trigger from dashboard
        const params = new URLSearchParams(location.search);
        if (params.get('add') === 'true') {
            setShowModal(true);
        }
    }, [location]);

    const validatePassword = (pass) => {
        const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?#&_])[A-Za-z\d@$!%*?#&_]{8,}$/;
        if (!pass) return "Password is required";
        if (!strongPasswordRegex.test(pass)) {
            return "Must include uppercase, lowercase, number & symbol (min 8 chars)";
        }
        return null;
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        const val = type === 'checkbox' ? checked : value;

        setFormData({
            ...formData,
            [name]: val
        });

        if (name === 'password') {
            setFormErrors(prev => ({ ...prev, password: validatePassword(val) }));
        } else if (formErrors[name]) {
            setFormErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    const handleDelete = async (studentId, studentName) => {
        const confirmed = await showNotify(`Are you sure you want to remove student "${studentName}"? This action cannot be undone.`, {
            type: 'confirm',
            status: 'warning',
            title: 'Confirm Deletion'
        });

        if (!confirmed) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/admin/students/?student_id=${studentId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchStudents();
            showNotify(`Student "${studentName}" removed successfully`, { status: 'success' });
        } catch (err) {
            showNotify(err.response?.data?.error || "Failed to remove student", { status: 'error' });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const passError = validatePassword(formData.password);
        if (passError) {
            setFormErrors(prev => ({ ...prev, password: passError }));
            setFormStep(3);
            return;
        }

        setFormErrors({});
        const finalData = {
            ...formData,
            contact_number: `${countryCode} ${formData.contact_number}`
        };

        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/admin/register-student/', finalData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowModal(false);
            setFormStep(1);
            setFormData({
                username: '', email: '', roll_number: '', contact_number: '',
                hostel_name: 'Block A', room_number: '', password: '',
                mess_plan: 'Monthly', billing_type: 'Monthly',
                start_date: new Date().toISOString().split('T')[0],
                is_active: true, payment_status: 'Unpaid',
                prefers_breakfast: true, prefers_lunch: true, prefers_dinner: true
            });
            setCountryCode('+91');
            fetchStudents();
            showNotify("Student registered successfully!", { status: 'success' });
        } catch (err) {
            if (err.response && err.response.data) {
                setFormErrors(err.response.data);
                // Switch to the step with errors if possible
                if (err.response.data.password) setFormStep(3);
                else if (err.response.data.roll_number || err.response.data.username) setFormStep(1);
            } else {
                showNotify("An error occurred while adding student.", { status: 'error' });
            }
        }
    };

    if (loading) return <div className="dashboard-content dashboard-bg"><div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '2rem' }}>Loading Students...</div></div>;

    return (
        <div className="dashboard-content dashboard-bg">
            <div className="dashboard-header">
                <div>
                    <h2 className="page-title">Student Management</h2>
                    <div className="welcome-text">Manage student profiles, plans, and access</div>
                </div>
                <button
                    className="primary-btn"
                    onClick={() => setShowModal(true)}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                    <span style={{ fontSize: '1.2rem', lineHeight: '1' }}>+</span> Add Student
                </button>
            </div>

            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem' }}>
                        <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: 'var(--glass-border)' }}>
                                <th style={{ padding: '1.2rem', textAlign: 'left', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Roll Number</th>
                                <th style={{ padding: '1.2rem', textAlign: 'left', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Name</th>
                                <th style={{ padding: '1.2rem', textAlign: 'left', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Hostel</th>
                                <th style={{ padding: '1.2rem', textAlign: 'left', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Room</th>
                                <th style={{ padding: '1.2rem', textAlign: 'left', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Contact</th>
                                <th style={{ padding: '1.2rem', textAlign: 'left', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Plan</th>
                                <th style={{ padding: '1.2rem', textAlign: 'left', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Status</th>
                                <th style={{ padding: '1.2rem', textAlign: 'right', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.8rem', letterSpacing: '1px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map(student => (
                                <tr key={student.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s' }} className="table-row-hover">
                                    <td style={{ padding: '1.2rem', fontWeight: '700', color: 'var(--primary)' }}>{student.roll_number}</td>
                                    <td style={{ padding: '1.2rem', color: 'var(--text-main)' }}>{student.user.username}</td>
                                    <td style={{ padding: '1.2rem', color: 'var(--text-muted)' }}>{student.hostel_name}</td>
                                    <td style={{ padding: '1.2rem', color: 'var(--text-muted)' }}>{student.room_number}</td>
                                    <td style={{ padding: '1.2rem', color: 'var(--text-muted)' }}>{student.contact_number}</td>
                                    <td style={{ padding: '1.2rem' }}>
                                        <span className={`status-badge ${student.is_active ? 'active' : 'inactive'}`} style={{ textTransform: 'none' }}>
                                            {student.mess_plan || 'N/A'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1.2rem' }}>
                                        {student.payment_status === 'Paid' ? (
                                            <span style={{
                                                background: 'rgba(34, 197, 94, 0.15)',
                                                color: '#4ade80',
                                                padding: '4px 10px',
                                                borderRadius: '20px',
                                                fontSize: '0.8rem',
                                                fontWeight: '700',
                                                border: '1px solid rgba(34, 197, 94, 0.3)',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px'
                                            }}>
                                                🟢 Paid
                                            </span>
                                        ) : (
                                            <span style={{
                                                background: 'rgba(239, 68, 68, 0.15)',
                                                color: '#fca5a5',
                                                padding: '4px 10px',
                                                borderRadius: '20px',
                                                fontSize: '0.8rem',
                                                fontWeight: '700',
                                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px'
                                            }}>
                                                🔴 Unpaid
                                            </span>
                                        )}
                                    </td>
                                    <td style={{ padding: '1.2rem', textAlign: 'right' }}>
                                        <button
                                            onClick={() => handleDelete(student.id, student.user.username)}
                                            style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444', padding: '6px 10px', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s' }}
                                            title="Remove Student"
                                        >
                                            🗑️
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {students.length === 0 && (
                        <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                            No students registered yet. Click "Add Student" to get started.
                        </div>
                    )}
                </div>
            </div>

            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
                    animation: 'fadeIn 0.3s ease'
                }}>
                    <div className="glass-card" style={{ maxWidth: '600px', width: '90%', padding: '2rem', maxHeight: '90vh', overflowY: 'auto' }}>
                        <div style={{ display: 'flex', justifySelf: 'space-between', alignItems: 'center', marginBottom: '1.5rem', justifyContent: 'space-between' }}>
                            <h3 style={{ fontSize: '1.4rem', color: 'var(--text-main)', margin: 0 }}>Add New Student</h3>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
                        </div>

                        <div style={{ display: 'flex', gap: '5px', marginBottom: '2rem' }}>
                            {[1, 2, 3].map(step => (
                                <div key={step} style={{ flex: 1, height: '4px', background: step <= formStep ? 'var(--primary)' : 'var(--border-color)', borderRadius: '2px', transition: 'background 0.3s' }}></div>
                            ))}
                        </div>

                        <form onSubmit={handleSubmit}>
                            {formStep === 1 && (
                                <div className="animate-fade-in">
                                    <h4 style={{ marginBottom: '1.2rem', color: '#7dd3fc' }}>1. Basic Details</h4>
                                    <div className="form-group" style={{ marginBottom: '1.2rem' }}>
                                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Roll Number</label>
                                        <input className="glass-input" type="text" name="roll_number" value={formData.roll_number} onChange={handleChange} required placeholder="e.g. 21BCE001" style={{ width: '100%', padding: '12px', background: 'var(--bg-input)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-main)' }} />
                                        {formErrors.roll_number && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>{formErrors.roll_number[0]}</span>}
                                    </div>
                                    <div className="form-group" style={{ marginBottom: '1.2rem' }}>
                                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Full Name</label>
                                        <input className="glass-input" type="text" name="username" value={formData.username} onChange={handleChange} required placeholder="Student Name" style={{ width: '100%', padding: '12px', background: 'var(--bg-input)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-main)' }} />
                                        {formErrors.username && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>{formErrors.username[0]}</span>}
                                    </div>
                                    <div className="form-group" style={{ marginBottom: '1.2rem' }}>
                                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Email (Optional)</label>
                                        <input className="glass-input" type="email" name="email" value={formData.email} onChange={handleChange} placeholder="student@example.com" style={{ width: '100%', padding: '12px', background: 'var(--bg-input)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-main)' }} />
                                        {formErrors.email && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>{formErrors.email[0]}</span>}
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.2rem' }}>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Hostel Block</label>
                                            <select name="hostel_name" value={formData.hostel_name} onChange={handleChange} style={{ width: '100%', padding: '12px', background: 'var(--bg-input)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-main)' }}>
                                                <option value="Block A">Block A</option>
                                                <option value="Block B">Block B</option>
                                                <option value="Block C">Block C</option>
                                                <option value="Block D">Block D</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Room Number</label>
                                            <input className="glass-input" type="text" name="room_number" value={formData.room_number} onChange={handleChange} required placeholder="101" style={{ width: '100%', padding: '12px', background: 'var(--bg-input)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-main)' }} />
                                        </div>
                                    </div>
                                    <div className="form-group" style={{ marginBottom: '2rem' }}>
                                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Contact Number</label>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <select
                                                value={countryCode}
                                                onChange={(e) => setCountryCode(e.target.value)}
                                                style={{
                                                    width: '90px',
                                                    background: 'var(--bg-input)',
                                                    border: '1px solid rgba(255,255,255,0.1)',
                                                    borderRadius: '8px',
                                                    color: 'var(--text-main)',
                                                    padding: '0 10px',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                {Object.entries(countryConfigs).map(([code, cfg]) => (
                                                    <option key={code} value={code}>
                                                        {cfg.flag} {code}
                                                    </option>
                                                ))}
                                            </select>
                                            <input
                                                className="glass-input"
                                                type="text"
                                                name="contact_number"
                                                value={formData.contact_number}
                                                onChange={(e) => {
                                                    const config = countryConfigs[countryCode];
                                                    const maxLength = Math.max(...config.length);
                                                    const val = e.target.value;
                                                    if (val.length > 0 && (!/^[0-9]*$/.test(val) || val.length > maxLength)) return;
                                                    handleChange(e);
                                                }}
                                                placeholder="9876543210"
                                                style={{ flex: 1, padding: '12px', background: 'var(--bg-input)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-main)' }}
                                            />
                                        </div>
                                    </div>
                                    <button type="button" className="primary-btn" onClick={() => setFormStep(2)} style={{ width: '100%' }}>Next Step</button>
                                </div>
                            )}

                            {formStep === 2 && (
                                <div className="animate-fade-in">
                                    <h4 style={{ marginBottom: '1.2rem', color: '#7dd3fc' }}>2. Mess Plan & Validity</h4>
                                    <div className="form-group" style={{ marginBottom: '1.2rem' }}>
                                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Mess Plan</label>
                                        <select name="mess_plan" value={formData.mess_plan} onChange={handleChange} style={{ width: '100%', padding: '12px', background: 'var(--bg-input)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-main)' }}>
                                            <option value="Monthly">Monthly Plan</option>
                                            <option value="Weekly">Weekly Plan</option>
                                            <option value="Custom">Custom Plan</option>
                                        </select>
                                    </div>
                                    <div className="form-group" style={{ marginBottom: '1.2rem' }}>
                                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Billing Period</label>
                                        <select name="billing_type" value={formData.billing_type} onChange={handleChange} style={{ width: '100%', padding: '12px', background: 'var(--bg-input)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-main)' }}>
                                            <option value="Monthly">Monthly</option>
                                            <option value="Weekly">Weekly</option>
                                            <option value="Semi-Annually">6 Months</option>
                                            <option value="Annually">Yearly</option>
                                        </select>
                                    </div>
                                    <div className="form-group" style={{ marginBottom: '1.2rem' }}>
                                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Start Date</label>
                                        <input type="date" name="start_date" value={formData.start_date} onChange={handleChange} required style={{ width: '100%', padding: '12px', background: 'var(--bg-input)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-main)',  }} />
                                    </div>

                                    <div className="form-group" style={{ marginBottom: '2rem' }}>
                                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Meal Preferences (Initial)</label>
                                        <div style={{ display: 'flex', gap: '1.5rem', marginTop: '0.5rem' }}>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)', fontSize: '0.9rem', cursor: 'pointer' }}>
                                                <input type="checkbox" name="prefers_breakfast" checked={formData.prefers_breakfast} onChange={handleChange} style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }} />
                                                Breakfast
                                            </label>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)', fontSize: '0.9rem', cursor: 'pointer' }}>
                                                <input type="checkbox" name="prefers_lunch" checked={formData.prefers_lunch} onChange={handleChange} style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }} />
                                                Lunch
                                            </label>
                                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-main)', fontSize: '0.9rem', cursor: 'pointer' }}>
                                                <input type="checkbox" name="prefers_dinner" checked={formData.prefers_dinner} onChange={handleChange} style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }} />
                                                Dinner
                                            </label>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '1rem' }}>
                                        <button type="button" className="secondary-btn" onClick={() => setFormStep(1)} style={{ flex: 1 }}>Back</button>
                                        <button type="button" className="primary-btn" onClick={() => setFormStep(3)} style={{ flex: 1 }}>Next Step</button>
                                    </div>
                                </div>
                            )}

                            {formStep === 3 && (
                                <div className="animate-fade-in">
                                    <h4 style={{ marginBottom: '1.2rem', color: '#7dd3fc' }}>3. Credentials & Status</h4>
                                    <div className="form-group" style={{ marginBottom: '1.2rem' }}>
                                        <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Password</label>
                                        <input
                                            type="password"
                                            name="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            required
                                            placeholder="Use a strong password"
                                            style={{ width: '100%', padding: '12px', background: 'var(--bg-input)', border: `1px solid ${formErrors.password ? '#ef4444' : 'var(--border-color)'}`, borderRadius: '8px', color: 'var(--text-main)' }}
                                        />
                                        {formErrors.password && <span style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '4px', display: 'block' }}>{Array.isArray(formErrors.password) ? formErrors.password[0] : formErrors.password}</span>}
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                                            Must include uppercase, lowercase, number & symbol (min 8 chars).
                                        </div>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Initial Status</label>
                                            <select name="is_active" value={formData.is_active} onChange={handleChange} style={{ width: '100%', padding: '12px', background: 'var(--bg-input)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-main)' }}>
                                                <option value={true}>Active</option>
                                                <option value={false}>Inactive</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Fees Status</label>
                                            <select name="payment_status" value={formData.payment_status} onChange={handleChange} style={{ width: '100%', padding: '12px', background: 'var(--bg-input)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'var(--text-main)' }}>
                                                <option value="Unpaid">Pending</option>
                                                <option value="Paid">Paid</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: '1rem' }}>
                                        <button type="button" className="secondary-btn" onClick={() => setFormStep(2)} style={{ flex: 1 }}>Back</button>
                                        <button type="submit" className="primary-btn" style={{ flex: 1, background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}>Complete Registration</button>
                                    </div>
                                </div>
                            )}
                        </form>
                    </div>
                </div>
            )}

            <style>{`
                .table-row-hover:hover {
                    background: rgba(255,255,255,0.03);
                }
            `}</style>
        </div>
    );
};

export default AdminStudents;
