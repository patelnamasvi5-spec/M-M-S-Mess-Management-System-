import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import heroBg from '../assets/hero-modern.png';

const LandingPage = () => {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const features = [
        { icon: '📅', title: 'Weekly Menu', desc: 'Planned variety from breakfast to dinner with healthy & foodie options.' },
        { icon: '💳', title: 'Easy Billing', desc: 'Transparent billing and simple online payment tracking.' },
        { icon: '✅', title: 'Live Attendance', desc: 'Real-time attendance tracking for seamless mess operations.' },
        { icon: '🚪', title: 'Leave Management', desc: 'Apply for leave easily and track status in real-time.' },
        { icon: '💬', title: 'Feedback Loop', desc: 'Voice your concerns directly to the management for instant resolution.' },
        { icon: '🍏', title: 'Health First', desc: 'Special focus on nutrition with daily fruit bowls and fresh ingredients.' },
    ];

    return (
        <div className="landing-wrapper">
            {/* SEO meta tags would go in index.html, but structure here favors it */}

            {/* Modern Navigation */}
            <nav className={`modern-nav ${scrolled ? 'scrolled' : ''}`}>
                <div className="nav-container">
                    <div className="logo" onClick={() => navigate('/')}>
                        <span className="logo-emoji">🥘</span> MessIt
                    </div>
                    <div className="nav-links">
                        <a href="#features">Features</a>
                        <a href="#about">About</a>
                        <button className="nav-btn secondary" onClick={() => navigate('/login')}>Login</button>
                        <button className="nav-btn primary" onClick={() => navigate('/register')}>Sign Up</button>
                    </div>
                </div>
            </nav>

            {/* Premium Hero Section */}
            <section className="hero-section" style={{ backgroundImage: `url(${heroBg})` }}>
                <div className="hero-overlay"></div>
                <div className="hero-content">
                    <div className="badge">Premium Mess Management</div>
                    <h1 className="hero-title">Experience Dining <br /><span>Redefined</span></h1>
                    <p className="hero-description">
                        Manage your mess lifestyle with elegance. From nutritious breakfasts to
                        gourmet dinners, we ensure every meal is an experience worth having.
                    </p>
                    <div className="hero-actions">
                        <button className="action-btn main" onClick={() => navigate('/register')}>Get Started</button>
                        <button className="action-btn sub" onClick={() => navigate('/login')}>View Menu</button>
                    </div>

                    {/* Stats bar */}
                    <div className="stats-glass">
                        <div className="stat-item">
                            <span className="stat-num">500+</span>
                            <span className="stat-label">Students</span>
                        </div>
                        <div className="stat-divider"></div>
                        <div className="stat-item">
                            <span className="stat-num">100%</span>
                            <span className="stat-label">Hygiene</span>
                        </div>
                        <div className="stat-divider"></div>
                        <div className="stat-item">
                            <span className="stat-num">24/7</span>
                            <span className="stat-label">Support</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* About Section */}
            <section id="about" className="about-section">
                <div className="about-container">
                    <div className="about-content">
                        <div className="about-badge">Our Story</div>
                        <h2 className="about-title">Revolutionizing Mess Dining</h2>
                        <p className="about-text">
                            <strong>MessIt</strong> is a smart mess management platform designed to simplify daily dining operations for hostels, PGs, and institutions.
                            We bridge the gap between students and mess administration by offering a transparent, hygienic, and technology-driven food management experience.
                        </p>
                        <p className="about-text">
                            From meal planning and attendance tracking to billing and feedback, MessIt ensures every process is seamless and efficient.
                            Our goal is to elevate the mess lifestyle by combining nutrition, convenience, and accountability—so every meal becomes an experience worth enjoying.
                        </p>
                    </div>
                    <div className="about-visual-box">
                        <div className="visual-circle"></div>
                        <span className="visual-icon">🚀</span>
                    </div>
                </div>
            </section>

            {/* technical Workflow Section */}
            <section id="workflow" className="workflow-section">
                <div className="section-head">
                    <h2 className="section-title">System Architecture</h2>
                    <p className="section-subtitle">A look into how MessIt handles your daily dining operations.</p>
                </div>

                <div className="workflow-grid">
                    <div className="workflow-card">
                        <h3>🧩 Core Logic (Django)</h3>
                        <div className="workflow-steps">
                            <div className="w-step">
                                <span>1</span>
                                <div>
                                    <h4>User Roles</h4>
                                    <p>Multi-role system for Admins (Management), Students (Users), and Staff (Operations).</p>
                                </div>
                            </div>
                            <div className="w-step">
                                <span>2</span>
                                <div>
                                    <h4>Dynamic Menu</h4>
                                    <p>Highly flexible menu model storing daily food items with calorie and health markers.</p>
                                </div>
                            </div>
                            <div className="w-step">
                                <span>3</span>
                                <div>
                                    <h4>Attendance Tracking</h4>
                                    <p>Real-time logging of meals consumed for accurate billing and logistics.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="workflow-card">
                        <h3>🔌 Powerful APIs</h3>
                        <div className="workflow-steps">
                            <div className="w-step">
                                <span>4</span>
                                <div>
                                    <h4>Authentication</h4>
                                    <p>JWT-based secure login and registration with automatic role assignment.</p>
                                </div>
                            </div>
                            <div className="w-step">
                                <span>5</span>
                                <div>
                                    <h4>Inventory CRUD</h4>
                                    <p>Full control over raw material stock with automated low-level alerts.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="workflow-card">
                        <h3>🖥️ Smart Frontend (React)</h3>
                        <div className="workflow-steps">
                            <div className="w-step">
                                <span>6</span>
                                <div>
                                    <h4>Role-based Dashboards</h4>
                                    <p>Personalized experiences for every user type, optimized for mobile and desktop.</p>
                                </div>
                            </div>
                            <div className="w-step">
                                <span>7</span>
                                <div>
                                    <h4>Live Menu & Stats</h4>
                                    <p>Real-time updates to menus and attendance charts using modern React hooks.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="features-section">
                <div className="section-head">
                    <h2 className="section-title">Our Smart Features</h2>
                    <p className="section-subtitle">Designed for efficiency, built for your convenience.</p>
                </div>
                <div className="features-grid">
                    {features.map((f, i) => (
                        <div key={i} className="feature-card">
                            <div className="f-icon">{f.icon}</div>
                            <h3 className="f-title">{f.title}</h3>
                            <p className="f-desc">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Healthy Choice Section */}
            <section className="health-promo">
                <div className="health-card-glass">
                    <div className="health-content">
                        <h2>Health Concious? We've Got You.</h2>
                        <p>We provide daily fresh fruit bowls, sprouts, and low-oil options to keep you energized and fit. Balanced nutrition is not just an option, it's our promise.</p>
                        <div className="health-tags">
                            <span>#Fresh</span>
                            <span>#Nutritious</span>
                            <span>#Balanced</span>
                        </div>
                    </div>
                    <div className="health-visual">🥗</div>
                </div>
            </section>

            {/* Footer */}
            <footer className="modern-footer">
                <div className="footer-content">
                    <div className="footer-brand">
                        <div className="logo">🍲 MessIt</div>
                        <p>Simplifying mess management for hostels and institutions.</p>
                    </div>
                    <div className="footer-links">
                        <h4>Quick Links</h4>
                        <a href="/">Home</a>
                        <a href="/login">Login</a>
                        <a href="/register">Register</a>
                    </div>
                </div>
                <div className="footer-bottom">
                    &copy; 2025 MessIt Management. All rights reserved.
                </div>
            </footer>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700&display=swap');

                :root {
                    --primary: #38bdf8;
                    --primary-dark: #0ea5e9;
                    --dark-bg: #0f172a;
                    --glass: rgba(255, 255, 255, 0.05);
                    --glass-border: rgba(255, 255, 255, 0.1);
                    --text: #f8fafc;
                }

                .landing-wrapper {
                    font-family: 'Outfit', sans-serif;
                    background-color: var(--dark-bg);
                    color: var(--text);
                    scroll-behavior: smooth;
                    width: 100%;
                    min-height: 100vh;
                    overflow-x: hidden;
                }

                /* Navigation */
                .modern-nav {
                    position: fixed;
                    top: 0;
                    width: 100%;
                    z-index: 1000;
                    transition: all 0.4s ease;
                    padding: 1.5rem 0;
                }

                .modern-nav.scrolled {
                    background: rgba(15, 23, 42, 0.8);
                    backdrop-filter: blur(12px);
                    padding: 0.8rem 0;
                    border-bottom: 1px solid var(--glass-border);
                }

                .nav-container {
                    max-width: 1200px;
                    margin: 0 auto;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 0 2rem;
                }

                .logo {
                    font-size: 1.6rem;
                    font-weight: 700;
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    cursor: pointer;
                    letter-spacing: -1px;
                }

                .nav-links {
                    display: flex;
                    align-items: center;
                    gap: 2.5rem;
                }

                .nav-links a {
                    color: #cbd5e1;
                    text-decoration: none;
                    font-weight: 500;
                    transition: color 0.3s;
                }

                .nav-links a:hover { color: var(--primary); }

                .nav-btn {
                    padding: 0.6rem 1.4rem;
                    border-radius: 50px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s;
                    border: none;
                }

                .nav-btn.primary {
                    background: var(--primary);
                    color: white;
                }

                .nav-btn.secondary {
                    background: transparent;
                    color: white;
                    border: 1px solid var(--glass-border);
                }

                .nav-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 5px 15px rgba(56, 189, 248, 0.3);
                }

                /* Hero Section */
                .hero-section {
                    height: 100vh;
                    width: 100%;
                    background-size: cover;
                    background-position: center;
                    background-repeat: no-repeat;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    position: relative;
                }

                .hero-overlay {
                    position: absolute;
                    inset: 0;
                    background: linear-gradient(to bottom, rgba(15, 23, 42, 0.4), var(--dark-bg));
                }

                .hero-content {
                    position: relative;
                    z-index: 10;
                    max-width: 900px;
                    text-align: center;
                    animation: slideUp 1s cubic-bezier(0.16, 1, 0.3, 1);
                }

                .badge {
                    display: inline-block;
                    padding: 0.5rem 1.2rem;
                    background: var(--glass);
                    border: 1px solid var(--glass-border);
                    backdrop-filter: blur(8px);
                    border-radius: 50px;
                    font-size: 0.85rem;
                    text-transform: uppercase;
                    letter-spacing: 2px;
                    margin-bottom: 2rem;
                    color: var(--primary);
                }

                .hero-title {
                    font-size: clamp(3rem, 10vw, 5rem);
                    line-height: 1;
                    margin-bottom: 1.5rem;
                    font-weight: 700;
                }

                .hero-title span {
                    color: var(--primary);
                    background: linear-gradient(45deg, var(--primary), #a855f7);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                }

                .hero-description {
                    font-size: 1.25rem;
                    color: #94a3b8;
                    margin-bottom: 2.5rem;
                    max-width: 600px;
                    margin-inline: auto;
                    line-height: 1.6;
                }

                .hero-actions {
                    display: flex;
                    gap: 1.5rem;
                    justify-content: center;
                    margin-bottom: 4rem;
                }

                .action-btn {
                    padding: 1.1rem 2.8rem;
                    border-radius: 50px;
                    font-size: 1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .action-btn.main {
                    background: var(--primary);
                    color: white;
                    border: none;
                }

                .action-btn.sub {
                    background: var(--glass);
                    color: white;
                    border: 1px solid var(--glass-border);
                    backdrop-filter: blur(10px);
                }

                .action-btn:hover {
                    transform: scale(1.05);
                }

                /* Stats glass */
                .stats-glass {
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    gap: 3rem;
                    background: var(--glass);
                    backdrop-filter: blur(16px);
                    padding: 2rem 4rem;
                    border-radius: 30px;
                    border: 1px solid var(--glass-border);
                    margin-top: 2rem;
                }

                .stat-item {
                    display: flex;
                    flex-direction: column;
                    gap: 5px;
                }

                .stat-num {
                    font-size: 2rem;
                    font-weight: 700;
                    color: white;
                }

                .stat-label {
                    color: #64748b;
                    font-size: 0.9rem;
                    text-transform: uppercase;
                }

                .stat-divider {
                    height: 40px;
                    width: 1px;
                    background: var(--glass-border);
                }

                /* About Section */
                .about-section {
                    padding: 8rem 2rem;
                    background: linear-gradient(to bottom, var(--dark-bg), #111827);
                }

                .about-container {
                    max-width: 1200px;
                    margin: 0 auto;
                    display: flex;
                    align-items: center;
                    gap: 5rem;
                }

                .about-content { flex: 1; }
                .about-badge {
                    color: var(--primary);
                    text-transform: uppercase;
                    letter-spacing: 3px;
                    font-size: 0.9rem;
                    font-weight: 700;
                    margin-bottom: 1.5rem;
                }
                .about-title {
                    font-size: 3.5rem;
                    margin-bottom: 2rem;
                    line-height: 1.2;
                }
                .about-text {
                    font-size: 1.2rem;
                    color: #94a3b8;
                    line-height: 1.8;
                    margin-bottom: 1.5rem;
                }

                .about-visual-box {
                    flex: 1;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    position: relative;
                }

                .visual-circle {
                    width: 300px;
                    height: 300px;
                    background: radial-gradient(circle, var(--primary), transparent);
                    filter: blur(80px);
                    opacity: 0.3;
                    border-radius: 50%;
                }

                .visual-icon {
                    position: absolute;
                    font-size: 8rem;
                    animation: float 4s ease-in-out infinite;
                }

                @keyframes float {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-20px); }
                }

                /* Workflow Section */
                .workflow-section {
                    padding: 8rem 2rem;
                    background: #0f172a;
                }

                .workflow-grid {
                    max-width: 1200px;
                    margin: 0 auto;
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
                    gap: 3rem;
                }

                .workflow-card {
                    background: var(--glass);
                    padding: 3rem;
                    border-radius: 30px;
                    border: 1px solid var(--glass-border);
                }

                .workflow-card h3 {
                    font-size: 1.8rem;
                    color: var(--primary);
                    margin-bottom: 2.5rem;
                }

                .workflow-steps {
                    display: flex;
                    flex-direction: column;
                    gap: 2rem;
                }

                .w-step {
                    display: flex;
                    gap: 1.5rem;
                }

                .w-step span {
                    width: 32px;
                    height: 32px;
                    background: rgba(56, 189, 248, 0.1);
                    color: var(--primary);
                    border: 1px solid var(--primary);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                    font-weight: 700;
                    font-size: 0.9rem;
                }

                .w-step h4 { font-size: 1.1rem; margin-bottom: 0.5rem; }
                .w-step p { color: #64748b; font-size: 0.95rem; line-height: 1.5; }

                /* Features section */
                .features-section {
                    padding: 8rem 2rem;
                    max-width: 1200px;
                    margin: 0 auto;
                }

                .section-head {
                    text-align: center;
                    margin-bottom: 5rem;
                }

                .section-title {
                    font-size: 3rem;
                    margin-bottom: 1rem;
                }

                .section-subtitle {
                    color: #64748b;
                    font-size: 1.1rem;
                }

                .features-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                    gap: 2rem;
                }

                .feature-card {
                    background: var(--glass);
                    padding: 3rem;
                    border-radius: 24px;
                    border: 1px solid var(--glass-border);
                    transition: all 0.3s;
                }

                .feature-card:hover {
                    background: rgba(56, 189, 248, 0.05);
                    border-color: var(--primary);
                    transform: translateY(-10px);
                }

                .f-icon {
                    font-size: 2.5rem;
                    margin-bottom: 1.5rem;
                }

                .f-title {
                    font-size: 1.5rem;
                    margin-bottom: 1rem;
                }

                .f-desc {
                    color: #94a3b8;
                    line-height: 1.6;
                }

                /* Health section */
                .health-promo {
                    padding: 5rem 2rem;
                }

                .health-card-glass {
                    max-width: 1100px;
                    margin: 0 auto;
                    background: linear-gradient(135deg, rgba(34, 197, 94, 0.1), rgba(16, 185, 129, 0.1));
                    backdrop-filter: blur(20px);
                    border-radius: 40px;
                    padding: 4rem;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    border: 1px solid rgba(255, 255, 255, 0.05);
                }

                .health-content h2 { font-size: 2.5rem; margin-bottom: 1.5rem; }
                .health-content p { font-size: 1.1rem; color: #94a3b8; max-width: 600px; line-height: 1.7; }
                
                .health-tags { display: flex; gap: 1rem; margin-top: 2rem; }
                .health-tags span { 
                    padding: 0.4rem 1rem; 
                    background: rgba(34, 197, 94, 0.2); 
                    color: #4ade80;
                    border-radius: 50px;
                    font-size: 0.85rem;
                    font-weight: 600;
                }

                .health-visual { font-size: 8rem; }

                /* Footer */
                .modern-footer {
                    padding: 6rem 2rem 2rem;
                    border-top: 1px solid var(--glass-border);
                }

                .footer-content {
                    max-width: 1200px;
                    margin: 0 auto;
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 4rem;
                }

                .footer-brand p { color: #64748b; margin-top: 1rem; max-width: 300px; }
                .footer-links { display: flex; flex-direction: column; gap: 1rem; }
                .footer-links h4 { margin-bottom: 1rem; color: white; }
                .footer-links a { color: #64748b; text-decoration: none; transition: 0.3s; }
                .footer-links a:hover { color: var(--primary); }

                .footer-bottom { 
                    text-align: center; 
                    padding-top: 2rem; 
                    border-top: 1px solid var(--glass-border); 
                    color: #475569;
                    font-size: 0.9rem;
                }

                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(50px); }
                    to { opacity: 1; transform: translateY(0); }
                }

                @media (max-width: 900px) {
                    .nav-links a { display: none; }
                    .stats-glass { flex-direction: column; gap: 2rem; padding: 2rem; }
                    .stat-divider { display: none; }
                    .health-card-glass { flex-direction: column; text-align: center; padding: 3rem 2rem; }
                    .health-visual { margin-top: 2rem; }
                }
            `}</style>
        </div>
    );
};

export default LandingPage;
