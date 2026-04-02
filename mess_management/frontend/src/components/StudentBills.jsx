import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useNotify } from '../context/NotificationContext';

const StudentBills = () => {
    const { showNotify } = useNotify();
    const [bills, setBills] = useState([]);
    const [currentPlan, setCurrentPlan] = useState('Monthly');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [dashboardStats, setDashboardStats] = useState(null);
    const navigate = useNavigate();

    const fetchDashboardData = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }
        try {
            const res = await axios.get('/api/student/bills/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setBills(res.data.bills || res.data || []);

            const profileRes = await axios.get('/api/profile/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setCurrentPlan(profileRes.data.mess_plan || 'Monthly');

            const statsRes = await axios.get('/api/student/dashboard-stats/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setDashboardStats(statsRes.data || null);
        } catch (err) {
            console.error("Error fetching bills:", err);
            setError('Failed to load bills.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, [navigate]);

    const handleDeleteBill = async (billId) => {
        const confirmed = await showNotify("Are you sure you want to remove this unpaid bill? This action cannot be undone.", {
            type: 'confirm',
            status: 'warning',
            title: 'Confirm Removal'
        });

        if (confirmed) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`/api/student/bills/${billId}/delete/`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                // Refresh data to update stats as well
                fetchDashboardData();
                showNotify("Bill removed successfully", { status: 'success' });
            } catch (err) {
                showNotify("Failed to delete bill", { status: 'error' });
            }
        }
    };

    const handleUpdatePlan = async (plan) => {
        // Confirmation Step
        const confirmed = await showNotify(`Are you sure you want to change your billing plan to ${plan}?`, {
            type: 'confirm',
            status: 'info',
            title: 'Confirm Plan Change'
        });

        if (!confirmed) return;

        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/student/update-billing-plan/',
                { billing_plan: plan },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            // Fetch ALL data again to update bills list AND stats (Current Payment Due)
            fetchDashboardData();

            showNotify(`Billing plan updated to ${plan}`, { status: 'success' });
        } catch (err) {
            showNotify("Failed to update plan", { status: 'error' });
        }
    };

    return (
        <div className="dashboard-content dashboard-bg">
            <div className="dashboard-header">
                <div>
                    <h2 className="page-title">My Bills</h2>
                    <div className="welcome-text">Track your payments and dues</div>
                </div>
            </div>

            {/* Expiry Reminder Banner */}
            {dashboardStats && dashboardStats.reminder_message && (
                <div className={`expiry-reminder-banner ${dashboardStats.expiry_status}`}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>⚠️</span>
                        {dashboardStats.reminder_message}
                    </div>
                </div>
            )}

            {/* Summary Cards Section */}
            {dashboardStats && (
                <div className="summary-cards-section">
                    <div className="summary-card">
                        <div className="summary-card-icon" style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5' }}>₹</div>
                        <div className="summary-card-content">
                            <div className="summary-card-label">Current Payment Due</div>
                            <div className="summary-card-value">₹ {dashboardStats.current_payment_due.toLocaleString()}</div>
                        </div>
                    </div>

                    <div className="summary-card">
                        <div className="summary-card-icon" style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#86efac' }}>✓</div>
                        <div className="summary-card-content">
                            <div className="summary-card-label">Total Paid (This Year)</div>
                            <div className="summary-card-value">₹ {dashboardStats.total_paid_this_year.toLocaleString()}</div>
                        </div>
                    </div>

                    <div className="summary-card">
                        <div className="summary-card-icon" style={{ background: 'rgba(56, 189, 248, 0.2)', color: '#7dd3fc' }}>📅</div>
                        <div className="summary-card-content">
                            <div className="summary-card-label">Current Plan Validity</div>
                            {dashboardStats.current_plan ? (
                                <>
                                    {/* Plan Type & Amount */}
                                    <div style={{ fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-header)', marginBottom: '8px' }}>
                                        {dashboardStats.current_plan.plan_type}
                                    </div>

                                    {/* Dates */}
                                    <div style={{ fontSize: '0.9rem', color: '#7dd3fc', marginBottom: '12px' }}>
                                        {dashboardStats.current_plan.start_date} → {dashboardStats.current_plan.end_date}
                                    </div>

                                    {/* Days Remaining - Large Display */}
                                    {dashboardStats.progress_data && (
                                        <div style={{ background: 'rgba(255, 255, 255, 0.03)', borderRadius: '10px', padding: '16px', textAlign: 'center', marginTop: '8px' }}>
                                            <div style={{
                                                fontSize: '3rem', fontWeight: '800', lineHeight: '1', marginBottom: '4px',
                                                color: dashboardStats.progress_data.remaining_days > 10
                                                    ? '#86efac'
                                                    : dashboardStats.progress_data.remaining_days > 3
                                                        ? '#fbbf24'
                                                        : '#fca5a5'
                                            }}>
                                                {dashboardStats.progress_data.remaining_days}
                                            </div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px', fontWeight: '600' }}>
                                                Days Remaining
                                            </div>
                                            <div className="progress-bar-bg">
                                                <div
                                                    className="progress-bar-fill"
                                                    style={{
                                                        width: `${Math.min(100 - (dashboardStats.progress_data.remaining_days / dashboardStats.progress_data.total_days * 100), 100)}%`,
                                                        background: dashboardStats.progress_data.remaining_days > 10
                                                            ? '#22c55e'
                                                            : dashboardStats.progress_data.remaining_days > 3
                                                                ? '#f59e0b'
                                                                : '#ef4444'
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <div className="summary-card-value" style={{ color: 'var(--text-muted)' }}>No Active Plan</div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {loading ? (
                <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '2rem' }}>Loading bills...</div>
            ) : error ? (
                <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-red)', borderRadius: 'var(--radius-md)' }}>{error}</div>
            ) : (
                <div style={{ maxWidth: '1000px' }}>
                    <h3 style={{ fontSize: '1.4rem', marginBottom: '1rem', color: 'var(--text-header)' }}>Billing Plans</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>Select your preferred billing cycle.</p>
                    <div style={{
                        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem', marginBottom: '3rem'
                    }}>
                        {[
                            { id: 'Daily', label: 'Per Day', price: '₹ 150', icon: '☀️' },
                            { id: 'Weekly', label: 'Per Week', price: '₹ 1,000', icon: '📅' },
                            { id: 'Monthly', label: 'Per Month', price: '₹ 3,500', icon: '🏛️' },
                            { id: 'Semi-Annually', label: 'Per 6 Months', price: '₹ 18,000', icon: '⏳' },
                            { id: 'Annually', label: 'Per Year', price: '₹ 32,000', icon: '🏆' },
                        ].map((plan) => (
                            <div
                                key={plan.id}
                                className={`glass-card ${currentPlan === plan.id ? 'active' : ''}`}
                                onClick={() => handleUpdatePlan(plan.id)}
                                style={{
                                    textAlign: 'center', cursor: 'pointer', transition: 'all 0.3s',
                                    border: currentPlan === plan.id ? '1px solid var(--primary)' : 'var(--glass-border)',
                                    background: currentPlan === plan.id ? 'rgba(56, 189, 248, 0.1)' : 'var(--bg-card)',
                                    boxShadow: currentPlan === plan.id ? '0 0 20px rgba(56, 189, 248, 0.2)' : 'var(--glass-shadow)',
                                    display: 'flex', flexDirection: 'column', alignItems: 'center'
                                }}
                            >
                                <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>{plan.icon}</div>
                                <h4 style={{ marginBottom: '0.5rem', fontSize: '1.1rem', color: 'var(--text-header)' }}>{plan.label}</h4>
                                <div style={{ color: 'var(--primary)', fontWeight: '700', fontSize: '1.2rem' }}>{plan.price}</div>
                                {currentPlan === plan.id && (
                                    <div style={{ marginTop: 'auto', width: '100%' }}>
                                        <div style={{
                                            marginTop: '10px', marginBottom: '5px', fontSize: '0.7rem', fontWeight: '800',
                                            color: '#86efac', textTransform: 'uppercase', background: 'rgba(34, 197, 94, 0.1)',
                                            padding: '4px', borderRadius: '4px', display: 'inline-block'
                                        }}>
                                            Selected
                                        </div>

                                        {/* Case 1: Unpaid Bill Exists -> Pay Now */}
                                        {bills.find(b => b.billing_type === plan.id && b.payment_status === 'Unpaid') ? (
                                            <button
                                                className="primary-btn"
                                                style={{ width: '100%', marginTop: '8px', padding: '8px', fontSize: '0.85rem' }}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    const unpaidBill = bills.find(b => b.billing_type === plan.id && b.payment_status === 'Unpaid');
                                                    navigate(`/student/checkout/${unpaidBill.id}`);
                                                }}
                                            >
                                                Pay Now
                                            </button>
                                        ) : (
                                            /* Case 2: No Unpaid Bill -> Check if Plan is Active or Needs Renewal */
                                            (!dashboardStats?.current_plan || dashboardStats.current_plan.plan_type !== plan.label) && (
                                                <button
                                                    className="primary-btn"
                                                    style={{ width: '100%', marginTop: '8px', padding: '8px', fontSize: '0.85rem', background: 'var(--accent-orange)' }}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleUpdatePlan(plan.id);
                                                    }}
                                                >
                                                    Activate Plan
                                                </button>
                                            )
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <h3 style={{ fontSize: '1.4rem', marginBottom: '1.5rem', color: 'var(--text-header)' }}>Recent Invoices</h3>
                    {
                        bills.length === 0 ? (
                            <div className="glass-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                                <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>📜</div>
                                <p>No bills generated yet.</p>
                                <p style={{ fontSize: '0.9rem' }}>Select a billing plan above to generate your first invoice and start your mess subscription.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
                                {bills.map((bill) => (
                                    <div key={bill.id} className="glass-card" style={{ padding: '1.5rem' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: 'var(--glass-border)' }}>
                                            <span style={{ fontWeight: '700', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '1px' }}>{bill.billing_type}</span>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <span className={`status-badge ${bill.payment_status.toLowerCase()}`}>
                                                    {bill.payment_status}
                                                </span>
                                                {bill.payment_status === 'Unpaid' && (
                                                    <button
                                                        style={{
                                                            background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#ef4444',
                                                            padding: '4px 8px', borderRadius: '6px', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                        }}
                                                        onClick={() => handleDeleteBill(bill.id)}
                                                        title="Remove this bill"
                                                    >
                                                        🗑️
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.95rem', color: 'var(--text-muted)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span>Period:</span>
                                                <span>{bill.start_date} - {bill.end_date}</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span>Base Price:</span>
                                                <span>₹ {bill.base_amount}</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span>GST (18%):</span>
                                                <span>₹ {bill.tax_amount}</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', paddingTop: '10px', borderTop: '1px dashed var(--border-color)', color: 'var(--text-header)', fontWeight: '700', fontSize: '1.1rem' }}>
                                                <span>Total Amount:</span>
                                                <span>₹ {bill.total_amount}</span>
                                            </div>
                                        </div>
                                        {bill.payment_status === 'Unpaid' && (
                                            <button
                                                className="primary-btn"
                                                style={{ width: '100%', marginTop: '1rem', padding: '10px' }}
                                                onClick={() => navigate(`/student/checkout/${bill.id}`)}
                                            >
                                                Pay Now
                                            </button>
                                        )}
                                        {bill.payment_status === 'Paid' && (
                                            <button
                                                className="secondary-btn"
                                                style={{ width: '100%', marginTop: '1rem', padding: '10px', fontSize: '0.9rem' }}
                                                onClick={() => navigate(`/student/receipt/${bill.id}`)}
                                            >
                                                Download Receipt
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )
                    }
                </div >
            )}
        </div >
    );
};

export default StudentBills;
