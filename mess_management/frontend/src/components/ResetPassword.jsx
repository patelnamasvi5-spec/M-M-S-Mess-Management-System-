import React, { useState } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import heroBg from '../assets/hero-bg.png';
import { useNotify } from '../context/NotificationContext';

const ResetPassword = () => {
    const { token } = useParams();
    const { showNotify } = useNotify();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            showNotify("Passwords do not match!", { status: 'error' });
            return;
        }
        if (password.length < 6) {
            showNotify("Password must be at least 6 characters.", { status: 'error' });
            return;
        }

        setLoading(true);
        try {
            const res = await axios.post('/api/auth/reset-password/', {
                token,
                new_password: password
            });
            showNotify(res.data.message, { status: 'success' });
            setTimeout(() => {
                window.location.href = '/login';
            }, 2000);
        } catch (err) {
            showNotify(err.response?.data?.error || "Reset failed. Token might be invalid or expired.", { status: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-wrapper" style={{ backgroundImage: `url(${heroBg})` }}>
            <div className="overlay"></div>
            <div className="login-container animate-fade-in">
                <div className="glass-card login-card">
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🛡️</div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white' }}>Reset Password</h1>
                        <p style={{ color: 'var(--text-muted)' }}>Enter your new secure password</p>
                    </div>

                    <form onSubmit={handleResetPassword}>
                        <div style={{ marginBottom: '1.5rem', position: 'relative' }}>
                            <label>New Password</label>
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                style={{ paddingRight: '45px' }}
                            />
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
                        <div style={{ marginBottom: '2rem', position: 'relative' }}>
                            <label>Confirm New Password</label>
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                style={{ paddingRight: '45px' }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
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
                                {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                            </button>
                        </div>

                        <button
                            type="submit"
                            className="primary-btn"
                            style={{ width: '100%' }}
                            disabled={loading}
                        >
                            {loading ? 'Updating...' : 'RESET PASSWORD'}
                        </button>
                    </form>

                    <div className="footer-links">
                        <span className="link" onClick={() => window.location.href = '/login'}>
                            ← Back to Login
                        </span>
                    </div>
                </div>
            </div>

            <style>{`
                .login-wrapper {
                    height: 100vh; width: 100vw;
                    background-size: cover; background-position: center;
                    display: flex; align-items: center; justify-content: center;
                    position: relative;
                }
                .overlay {
                    position: absolute; top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(15, 23, 42, 0.75); backdrop-filter: blur(8px);
                    z-index: 0;
                }
                .login-container { position: relative; z-index: 1; width: 100%; max-width: 450px; padding: 20px; }
                .login-card { padding: 3rem; border: 1px solid rgba(255, 255, 255, 0.05); background: rgba(30, 41, 59, 0.6); }
                .footer-links { margin-top: 2rem; text-align: center; color: var(--text-muted); font-size: 0.95rem; }
                .link { color: var(--primary); cursor: pointer; font-weight: 600; transition: color 0.2s; }
                .link:hover { text-decoration: underline; color: white; }
            `}</style>
        </div>
    );
};

export default ResetPassword;
