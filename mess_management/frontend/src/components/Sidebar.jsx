import React from 'react';
import { NavLink } from 'react-router-dom';

const Sidebar = ({ role, logout, theme, toggleTheme, isOpen, setIsOpen }) => {
    return (
        <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
            <div style={{ marginBottom: '2rem', paddingLeft: '1rem', display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '40px', height: '40px', background: 'linear-gradient(135deg, #38bdf8, #0ea5e9)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                        🍽️
                    </div>
                    <span style={{ fontSize: '1.4rem', fontWeight: '700', letterSpacing: '0.5px', color: 'var(--text-main)' }}>MessMgmt</span>
                </div>
                <button
                    onClick={() => setIsOpen(false)}
                    className="mobile-close-btn"
                    style={{ background: 'none', border: 'none', fontSize: '1.5rem', color: 'var(--text-muted)', display: 'none' }}
                >
                    &times;
                </button>
            </div>

            <nav style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                flex: 1,
                overflowY: 'auto',
                minHeight: 0, /* Important for flex scrolling */
                paddingRight: '5px', /* Space for scrollbar */
                marginBottom: '10px'
            }} className="sidebar-nav">

                <h4 style={{
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    color: 'var(--text-muted)',
                    letterSpacing: '1px',
                    marginBottom: '5px',
                    marginTop: '0'
                }}>Menu</h4>

                <NavLink
                    to="/"
                    className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => setIsOpen(false)}
                    title="Go to Landing Page"
                >
                    🏠 Home
                </NavLink>

                {role === 'Admin' && (
                    <>
                        <div className="nav-divider"></div>
                        <NavLink to="/admin" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="Admin Statistics Dashboard">📊 Dashboard</NavLink>
                        <NavLink to="/admin/menu" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="Manage Daily Menu">🍽️ Menu Mgmt</NavLink>
                        <NavLink to="/admin/inventory" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="Stock & Supplies">📦 Inventory</NavLink>
                        <NavLink to="/admin/attendance" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="Daily Attendance Logs">📅 Attendance</NavLink>
                        <NavLink to="/admin/students" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="Manage Student Profiles">👥 Students</NavLink>
                        <NavLink to="/admin/history" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="Historical Records">📜 History</NavLink>
                        <NavLink to="/admin/reports" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="Financial & Meal Reports">📈 Reports</NavLink>
                    </>
                )}

                {role === 'Student' && (
                    <>
                        <div className="nav-divider"></div>
                        <NavLink to="/student" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="Student Overview">📊 Dashboard</NavLink>
                        <NavLink to="/student/profile" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="My Personal Information">👤 Profile</NavLink>
                        <NavLink to="/student/menu" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="View Today's Menu">🍴 Check Menu</NavLink>
                        <NavLink to="/student/bills" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="Financial Bills & History">💳 Payments</NavLink>
                        <NavLink to="/student/voting" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="Vote for Surprise Dish">🗳️ Voting</NavLink>
                        <NavLink to="/student/leaves" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="Apply for Absence">🚪 Apply Leave</NavLink>
                        <NavLink to="/student/feedback" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="Tell us about the food">💬 Feedback</NavLink>
                    </>
                )}

                {role === 'Staff' && (
                    <>
                        <div className="nav-divider"></div>
                        <NavLink to="/staff" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="Scan Student QR Codes">📷 Scan QR</NavLink>
                        <NavLink to="/menu" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} onClick={() => setIsOpen(false)} title="View Current Menu">📋 View Menu</NavLink>
                    </>
                )}
            </nav>

            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button
                    onClick={toggleTheme}
                    style={{
                        width: '100%',
                        background: 'rgba(255, 255, 255, 0.05)',
                        border: '1px solid var(--border-color)',
                        color: 'var(--text-main)',
                        padding: '10px',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        fontSize: '0.9rem',
                        fontWeight: '600'
                    }}
                >
                    {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
                </button>

                <button
                    onClick={logout}
                    className="logout-btn"
                    title="Logout from system"
                    style={{
                        width: '100%',
                        background: 'linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)',
                        color: 'white',
                        border: 'none',
                        padding: '12px',
                        borderRadius: '12px',
                        fontWeight: '700',
                        fontSize: '0.95rem',
                        letterSpacing: '0.5px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        cursor: 'pointer',
                        boxShadow: '0 4px 15px rgba(225, 29, 72, 0.4)',
                        transition: 'transform 0.2s',
                        zIndex: 10
                    }}
                    onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                >
                    <span style={{ fontSize: '1.2rem' }}>🚪</span> LOGOUT
                </button>
            </div>

            <style>{`
                .nav-divider {
                    height: 1px;
                    background: rgba(255,255,255,0.1);
                    margin: 5px 0;
                }
                .sidebar-nav::-webkit-scrollbar {
                    width: 4px;
                }
                .sidebar-nav::-webkit-scrollbar-thumb {
                    background: rgba(255,255,255,0.2);
                    borderRadius: 4px;
                }
                @media (max-width: 768px) {
                    .mobile-close-btn { display: block !important; }
                }
            `}</style>
        </aside>
    );
};

export default Sidebar;
