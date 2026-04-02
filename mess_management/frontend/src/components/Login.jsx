import React, { useState } from 'react';
import axios from 'axios';
import heroBg from '../assets/hero-bg.png';

const Login = ({ setAuth, isAdmin = false }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await axios.post('/api/auth/login/', { username, password });
            const { access, role, username: user } = res.data;

            if (isAdmin && role !== 'Admin') {
                setError('Access Denied. Admins only.');
                setLoading(false);
                return;
            }

            localStorage.setItem('token', access);
            localStorage.setItem('role', role);
            localStorage.setItem('username', user);

            setAuth({ token: access, role, username: user });

            // Redirect based on role or enforced admin path
            window.location.href = isAdmin ? '/admin' : `/${role.toLowerCase()}`;
        } catch (err) {
            console.error("Login Error:", err);
            setError(isAdmin ? 'Invalid Admin Credentials' : 'Invalid Credentials. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-wrapper" style={{ backgroundImage: `url(${heroBg})` }}>
            <div className="overlay"></div>

            <div className="login-container animate-fade-in">
                <div className="glass-card login-card" style={isAdmin ? { borderColor: 'rgba(249, 115, 22, 0.5)' } : {}}>
                    {/* Branding */}
                    <div className="header-section">
                        <div className="logo-emoji">{isAdmin ? '🛡️' : '🍲'}</div>
                        <h1 className="brand-name">
                            {isAdmin ? 'Admin Console' : 'MessIt'}
                        </h1>
                        <p className="subtitle-text">{isAdmin ? 'Restricted Access' : 'Sign in to continue'}</p>
                    </div>

                    <form onSubmit={handleLogin}>
                        <div className="form-field">
                            <label className="field-label">{isAdmin ? 'Admin Username' : 'Username'}</label>
                            <input
                                type="text"
                                className="auth-input"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder={isAdmin ? "admin" : "Enter your username"}
                                required
                            />
                        </div>
                        <div className="form-field" style={{ marginBottom: '2rem' }}>
                            <label className="field-label">Password</label>
                            <div className="input-with-icon">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    className="auth-input"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    required
                                />
                                <button
                                    type="button"
                                    className="eye-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? '👁️' : '👁️‍🗨️'}
                                </button>
                            </div>
                        </div>

                        {error && <div className="error-alert">{error}</div>}

                        <button
                            type="submit"
                            className="auth-submit-btn"
                            style={isAdmin ? { background: 'var(--secondary)' } : {}}
                            disabled={loading}
                        >
                            {loading ? 'Authenticating...' : (isAdmin ? 'ACCESS DASHBOARD' : 'LOG IN')}
                        </button>
                    </form>

                    <div className="footer-links-section">
                        {!isAdmin && (
                            <div className="signup-text">
                                <span>New User? </span>
                                <span className="highlight-link" onClick={() => window.location.href = '/register'}>
                                    Create an Account
                                </span>
                            </div>
                        )}
                        <div className="utility-links">
                            <span className="footer-link" onClick={() => window.location.href = '/forgot-password'}>
                                Forgot Password?
                            </span>
                            <span className="footer-link" onClick={() => window.location.href = isAdmin ? '/login' : '/admin/login'}>
                                {isAdmin ? 'Back to Login' : 'Login as Admin'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .login-wrapper {
                    height: 100vh;
                    width: 100vw;
                    background-size: cover;
                    background-position: center;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                }
                .overlay {
                    position: absolute;
                    top: 0; left: 0; right: 0; bottom: 0;
                    background: rgba(15, 23, 42, 0.7);
                    backdrop-filter: blur(8px);
                    z-index: 0;
                }
                .login-container {
                    position: relative;
                    z-index: 1;
                    width: 100%;
                    max-width: 440px;
                    padding: 20px;
                }
                .login-card {
                    padding: 2.5rem;
                    border: 1px solid rgba(255, 255, 255, 0.1);
                    background: rgba(30, 41, 59, 0.6);
                    backdrop-filter: blur(20px);
                    border-radius: 24px;
                }
                .header-section {
                    text-align: center;
                    margin-bottom: 2rem;
                }
                .logo-emoji {
                    font-size: 3rem;
                    margin-bottom: 0.5rem;
                }
                .brand-name {
                    font-size: 2.5rem;
                    font-weight: 700;
                    color: white;
                    margin-bottom: 0.5rem;
                    letter-spacing: 1px;
                }
                .subtitle-text {
                    color: rgba(255, 255, 255, 0.6);
                    font-size: 1rem;
                }
                .form-field {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                    margin-bottom: 1.5rem;
                }
                .field-label {
                    color: rgba(255, 255, 255, 0.9);
                    font-size: 0.9rem;
                    font-weight: 500;
                    margin-left: 2px;
                }
                .auth-input {
                    background: rgba(15, 23, 42, 0.6) !important;
                    border: 1px solid rgba(255, 255, 255, 0.1) !important;
                    color: white !important;
                    padding: 12px 16px !important;
                    border-radius: 12px;
                    font-size: 1rem;
                }
                .auth-input:focus {
                    border-color: var(--primary) !important;
                    outline: none;
                }
                .input-with-icon {
                    position: relative;
                }
                .eye-toggle {
                    position: absolute;
                    right: 12px;
                    top: 50%;
                    transform: translateY(-50%);
                    background: transparent;
                    border: none;
                    cursor: pointer;
                    color: rgba(255, 255, 255, 0.4);
                }
                .error-alert {
                    background: rgba(239, 68, 68, 0.2);
                    border: 1px solid rgba(239, 68, 68, 0.4);
                    color: #fca5a5;
                    padding: 10px;
                    border-radius: 8px;
                    margin-bottom: 1.5rem;
                    text-align: center;
                    font-size: 0.9rem;
                }
                .auth-submit-btn {
                    width: 100%;
                    padding: 14px;
                    border-radius: 12px;
                    background: linear-gradient(135deg, #0ea5e9, #38bdf8);
                    color: white;
                    font-weight: 700;
                    border: none;
                    font-size: 1rem;
                    letter-spacing: 1px;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 15px rgba(56, 189, 248, 0.2);
                }
                .auth-submit-btn:hover {
                    filter: brightness(1.1);
                    transform: translateY(-1px);
                    box-shadow: 0 6px 20px rgba(56, 189, 248, 0.3);
                }
                .footer-links-section {
                    margin-top: 2rem;
                    text-align: center;
                }
                .signup-text {
                    color: rgba(255, 255, 255, 0.6);
                    font-size: 0.95rem;
                    margin-bottom: 1rem;
                }
                .highlight-link {
                    color: var(--primary);
                    cursor: pointer;
                    font-weight: 600;
                }
                .highlight-link:hover {
                    text-decoration: underline;
                }
                .utility-links {
                    display: flex;
                    justify-content: center;
                    gap: 1.5rem;
                }
                .footer-link {
                    color: rgba(255, 255, 255, 0.8); /* CLEARER CONTRAST */
                    font-size: 0.85rem;
                    cursor: pointer;
                    transition: color 0.2s;
                }
                .footer-link:hover {
                    color: white;
                    text-decoration: underline;
                }
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fadeIn 0.6s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

export default Login;
