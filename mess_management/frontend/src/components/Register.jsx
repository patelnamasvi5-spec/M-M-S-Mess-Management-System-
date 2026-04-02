import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import heroBg from '../assets/hero-bg.png';
import { useNotify } from '../context/NotificationContext';

const Register = () => {
    const navigate = useNavigate();
    const { showNotify } = useNotify();
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        email: '',
        roll_number: '',
        contact_number: '',
        hostel_name: 'Block A',
        room_number: '',
        mess_plan: 'Monthly'
    });
    const [error, setError] = useState('');
    const [formErrors, setFormErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [countryCode, setCountryCode] = useState('+91');

    const countryConfigs = {
        '+91': { name: 'India', length: [10], flag: '🇮🇳' },
        '+1': { name: 'USA/Canada', length: [10], flag: '🇺🇸' },
        '+44': { name: 'UK', length: [10, 11], flag: '🇬🇧' },
        '+61': { name: 'Australia', length: [9], flag: '🇦🇺' },
        '+971': { name: 'UAE', length: [9], flag: '🇦🇪' },
        '+977': { name: 'Nepal', length: [10], flag: '🇳🇵' },
    };

    const validateField = (name, value) => {
        let errorMsg = '';
        switch (name) {
            case 'username':
                if (!/^[A-Za-z ]+$/.test(value)) {
                    errorMsg = 'Only alphabets allowed';
                } else if (value.length < 2) {
                    errorMsg = 'Minimum 2 characters required';
                }
                break;
            case 'roll_number':
                if (!/^[A-Z0-9]+$/.test(value)) {
                    errorMsg = 'Only uppercase letters and numbers allowed (e.g., CS23001)';
                }
                break;
            case 'contact_number':
                const config = countryConfigs[countryCode];
                if (!value) {
                    errorMsg = 'Phone number is required';
                } else if (!/^\d+$/.test(value)) {
                    errorMsg = 'Only digits allowed';
                } else if (!config.length.includes(value.length)) {
                    errorMsg = `Enter ${config.length.join(' or ')}-digit number for ${config.name}`;
                }
                break;
            case 'room_number':
                if (!/^[0-9]+$/.test(value)) {
                    errorMsg = 'Only integers allowed';
                }
                break;
            case 'password':
                const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?#&_])[A-Za-z\d@$!%*?#&_]{8,}$/;
                if (value.length > 0 && !strongPasswordRegex.test(value)) {
                    errorMsg = 'Include uppercase, lowercase, number & symbol';
                }
                break;
            default:
                break;
        }
        return errorMsg;
    };

    const handleChange = (e) => {
        let { name, value } = e.target;

        // Block invalid characters and enforce length for specific fields instantly
        if (name === 'username' && value.length > 0 && !/^[A-Za-z ]*$/.test(value)) return;
        if (name === 'roll_number') {
            value = value.toUpperCase();
            if (value.length > 0 && !/^[A-Z0-9]*$/.test(value)) return;
        }
        if (name === 'contact_number') {
            const config = countryConfigs[countryCode];
            const maxLength = Math.max(...config.length);
            if (value.length > 0 && (!/^[0-9]*$/.test(value) || value.length > maxLength)) return;
        }
        if (name === 'room_number' && value.length > 0 && !/^[0-9]*$/.test(value)) return;

        setFormData({ ...formData, [name]: value });
        setFormErrors({ ...formErrors, [name]: validateField(name, value) });
    };

    const isFormValid = () => {
        const requiredFields = ['username', 'email', 'roll_number', 'contact_number', 'room_number', 'password'];
        const hasEmptyFields = requiredFields.some(field => !formData[field]);
        const hasErrors = Object.values(formErrors).some(error => error !== '');

        // Additional thorough checks
        const isNameValid = /^[A-Za-z ]+$/.test(formData.username) && formData.username.length >= 2;
        const isRollValid = /^[A-Z0-9]+$/.test(formData.roll_number);

        const config = countryConfigs[countryCode];
        const isPhoneValid = /^\d+$/.test(formData.contact_number) && config.length.includes(formData.contact_number.length);

        const isRoomValid = /^[0-9]+$/.test(formData.room_number);
        const isPassValid = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?#&_])[A-Za-z\d@$!%*?#&_]{8,}$/.test(formData.password);

        return !hasEmptyFields && !hasErrors && isNameValid && isRollValid && isPhoneValid && isRoomValid && isPassValid;
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const finalData = {
            ...formData,
            contact_number: `${countryCode} ${formData.contact_number}`
        };

        try {
            await axios.post('/api/auth/register/', finalData);
            await showNotify('Registration Successful! Please Login.', { status: 'success' });
            navigate('/login');
        } catch (err) {
            console.error("Registration Error:", err);
            const errorData = err.response?.data;
            if (errorData && typeof errorData === 'object') {
                const combinedErrors = Object.entries(errorData)
                    .map(([field, msgs]) => {
                        const messages = Array.isArray(msgs) ? msgs.join(' ') : msgs;
                        return `${field.charAt(0).toUpperCase() + field.slice(1)}: ${messages}`;
                    })
                    .join(' | ');
                setError(combinedErrors);
            } else if (typeof errorData === 'string' && errorData.includes('<!DOCTYPE html>')) {
                setError('Backend endpoint not found (404). Please ensure the API is correctly configured.');
            } else if (err.response?.status === 500) {
                setError('Server Error. Please try again later or contact admin.');
            } else {
                setError('Registration Failed. Please check your inputs or try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-wrapper" style={{ backgroundImage: `url(${heroBg})` }}>
            <div className="overlay"></div>

            <div className="register-container animate-fade-in">
                <div className="glass-card register-card">
                    <div className="header-text">
                        <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white' }}>Join MessIt</h1>
                        <p style={{ color: 'var(--text-muted)' }}>Create your student account</p>
                    </div>

                    <form onSubmit={handleRegister}>
                        <div className="form-grid">
                            <div className="form-group">
                                <label>Username</label>
                                <input name="username" value={formData.username} placeholder="johndoe" onChange={handleChange} required />
                                {formErrors.username && <span className="field-error">{formErrors.username}</span>}
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input name="email" value={formData.email} placeholder="john@example.com" type="email" onChange={handleChange} required />
                                {formErrors.email && <span className="field-error">{formErrors.email}</span>}
                            </div>
                            <div className="form-group">
                                <label>Roll Number</label>
                                <input name="roll_number" value={formData.roll_number} placeholder="CS23001" onChange={handleChange} required />
                                {formErrors.roll_number && <span className="field-error">{formErrors.roll_number}</span>}
                            </div>
                            <div className="form-group">
                                <label>Contact Number</label>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <select
                                        value={countryCode}
                                        onChange={(e) => {
                                            setCountryCode(e.target.value);
                                            // Trigger revalidation for phone number when country changes
                                            setFormErrors(prev => ({
                                                ...prev,
                                                contact_number: validateField('contact_number', formData.contact_number)
                                            }));
                                        }}
                                        style={{
                                            width: '90px',
                                            background: 'rgba(15, 23, 42, 0.6)',
                                            border: '1px solid var(--border-color)',
                                            borderRadius: 'var(--radius-md)',
                                            color: 'white',
                                            padding: '0 10px',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {Object.entries(countryConfigs).map(([code, cfg]) => (
                                            <option key={code} value={code} style={{ background: '#1e293b' }}>
                                                {cfg.flag} {code}
                                            </option>
                                        ))}
                                    </select>
                                    <input
                                        name="contact_number"
                                        value={formData.contact_number}
                                        placeholder="9876543210"
                                        onChange={handleChange}
                                        required
                                        style={{ flex: 1 }}
                                    />
                                </div>
                                {formErrors.contact_number && <span className="field-error">{formErrors.contact_number}</span>}
                            </div>
                            <div className="form-group">
                                <label>Hostel Block</label>
                                <select name="hostel_name" value={formData.hostel_name} onChange={handleChange} className="custom-select" style={{ marginBottom: 0 }}>
                                    <option value="Block A">Block A</option>
                                    <option value="Block B">Block B</option>
                                    <option value="Block C">Block C</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Room No</label>
                                <input name="room_number" value={formData.room_number} placeholder="101" onChange={handleChange} required />
                                {formErrors.room_number && <span className="field-error">{formErrors.room_number}</span>}
                            </div>
                        </div>

                        <div style={{ marginTop: '10px', position: 'relative' }} className="form-group">
                            <label>Password</label>
                            <input
                                name="password"
                                value={formData.password}
                                type={showPassword ? "text" : "password"}
                                placeholder="••••••••"
                                onChange={handleChange}
                                required
                                style={{ paddingRight: '45px', marginBottom: formErrors.password ? '0' : '5px' }}
                            />
                            {formErrors.password ? (
                                <span className="field-error">{formErrors.password}</span>
                            ) : (
                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginTop: '2px' }}>
                                    Password must include uppercase, lowercase, number & symbol (min 8 characters)
                                </span>
                            )}
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={{
                                    position: 'absolute',
                                    right: '12px',
                                    top: '38px',
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer',
                                    fontSize: '1.2rem',
                                    color: 'var(--text-muted)',
                                    padding: '0',
                                    display: 'flex',
                                    alignItems: 'center'
                                }}
                            >
                                {showPassword ? '👁️' : '👁️‍🗨️'}
                            </button>
                        </div>

                        {error && <div className="error-msg">{error}</div>}

                        <button
                            type="submit"
                            className="primary-btn"
                            style={{
                                width: '100%',
                                marginTop: '10px',
                                opacity: isFormValid() ? 1 : 0.6,
                                cursor: isFormValid() ? 'pointer' : 'not-allowed'
                            }}
                            disabled={loading || !isFormValid()}
                        >
                            {loading ? 'Creating Account...' : 'REGISTER'}
                        </button>
                    </form>

                    <div className="footer-links">
                        <span>Already have an account? </span>
                        <span className="link" onClick={() => navigate('/login')}>Login here</span>
                    </div>
                </div>
            </div>

            <style>{`
                .register-wrapper {
                    min-height: 100vh;
                    width: 100vw;
                    background-size: cover;
                    background-position: center;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                    padding: 20px 0;
                }
                .overlay {
                    position: absolute;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(15, 23, 42, 0.85); /* Slightly darker for readability */
                    backdrop-filter: blur(8px);
                    z-index: 0;
                }
                .register-container {
                    position: relative;
                    z-index: 1;
                    width: 100%;
                    max-width: 600px;
                }
                .register-card {
                    padding: 2.5rem;
                }
                .header-text {
                    text-align: center;
                    margin-bottom: 2rem;
                }
                .form-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 15px;
                }
                @media (max-width: 600px) {
                    .form-grid { grid-template-columns: 1fr; }
                }
                .custom-select {
                    width: 100%;
                    padding: 14px 18px;
                    border: 1px solid var(--border-color);
                    background: rgba(15, 23, 42, 0.6);
                    color: var(--text-main);
                    border-radius: var(--radius-md);
                    outline: none;
                    font-size: 1rem;
                    transition: var(--transition);
                    margin-bottom: 1rem;
                    appearance: none;
                }
                .custom-select:focus {
                    border-color: var(--primary);
                    background: rgba(15, 23, 42, 0.8);
                }
                .error-msg {
                    background: rgba(220, 38, 38, 0.2);
                    border: 1px solid rgba(220, 38, 38, 0.5);
                    color: #fca5a5;
                    padding: 10px;
                    border-radius: 8px;
                    margin: 1rem 0;
                    text-align: center;
                    font-size: 0.9rem;
                }
                .footer-links {
                    margin-top: 1.5rem;
                    text-align: center;
                    color: var(--text-muted);
                    font-size: 0.95rem;
                }
                .link {
                    color: var(--primary);
                    cursor: pointer;
                    font-weight: 600;
                }
                .link:hover { text-decoration: underline; }
                .form-group {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                }
                .field-error {
                    color: #fca5a5;
                    font-size: 0.75rem;
                    margin-top: 2px;
                    display: block;
                }
            `}</style>
        </div>
    );
};

export default Register;
