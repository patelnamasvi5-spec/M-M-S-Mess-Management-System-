import React, { useState } from 'react';
import axios from 'axios';
import heroBg from '../assets/hero-bg.png';
import { useNotify } from '../context/NotificationContext';

const ForgotPassword = () => {
    const { showNotify } = useNotify();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [resetLink, setResetLink] = useState('');

    const handleRequestReset = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await axios.post('/api/auth/forgot-password/', { email });
            showNotify(res.data.message, { status: 'success' });
            if (res.data.link) {
                setResetLink(res.data.link);
            }
        } catch (err) {
            showNotify(err.response?.data?.error || "User not found.", { status: 'error' });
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
                        <div style={{ fontSize: '3rem', marginBottom: '10px' }}>🔑</div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white' }}>Forgot Password</h1>
                        <p style={{ color: 'var(--text-muted)' }}>Enter your registered email to receive a reset link</p>
                    </div>

                    <form onSubmit={handleRequestReset}>
                        <div style={{ marginBottom: '2rem' }}>
                            <label>Registered Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="example@email.com"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="primary-btn"
                            style={{ width: '100%' }}
                            disabled={loading}
                        >
                            {loading ? 'Sending...' : 'SEND RESET LINK'}
                        </button>
                    </form>

                    {resetLink && (
                        <div className="reset-mock-link" style={{ marginTop: '20px', padding: '15px', background: 'rgba(56, 189, 248, 0.1)', borderRadius: '8px', border: '1px solid var(--primary)' }}>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '5px' }}>[Development Mode] Reset Link:</p>
                            <a href={resetLink} style={{ color: 'var(--primary)', wordBreak: 'break-all', fontSize: '0.9rem' }}>{resetLink}</a>
                        </div>
                    )}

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

export default ForgotPassword;
