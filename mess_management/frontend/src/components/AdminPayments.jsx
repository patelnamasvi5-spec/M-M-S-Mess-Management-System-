import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminPayments = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPayments = async () => {
            try {
                const token = localStorage.getItem('token');
                const res = await axios.get('/api/admin/payments/', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setPayments(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Error fetching payments", err);
            }
        };
        fetchPayments();
    }, []);

    if (loading) return <div className="dashboard-content">Loading Payments...</div>;

    return (
        <div className="dashboard-content">
            <div className="dashboard-header">
                <h2 className="page-title">Payment Tracking</h2>
            </div>

            <div className="glass-card section-card">
                <table className="inventory-table">
                    <thead>
                        <tr>
                            <th>Student ID</th>
                            <th>Bill #</th>
                            <th>Amount</th>
                            <th>Date</th>
                            <th>Mode</th>
                            <th>Transaction ID</th>
                        </tr>
                    </thead>
                    <tbody>
                        {payments.length > 0 ? payments.map(pay => (
                            <tr key={pay.id}>
                                <td style={{ fontWeight: '600' }}>{pay.student_roll}</td>
                                <td>#{pay.bill_id}</td>
                                <td style={{ color: '#86efac', fontWeight: '700' }}>₹ {pay.amount_paid}</td>
                                <td>{new Date(pay.payment_date).toLocaleDateString()}</td>
                                <td>
                                    <span className="status-badge paid" style={{ fontSize: '0.75rem' }}>{pay.payment_mode}</span>
                                </td>
                                <td style={{ fontSize: '0.8rem', opacity: 0.7 }}>{pay.transaction_id || 'N/A'}</td>
                            </tr>
                        )) : (
                            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No payments recorded.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>

            <style>{`
                .inventory-table {
                    width: 100%;
                    border-collapse: collapse;
                }
                .inventory-table th, .inventory-table td {
                    padding: 1.2rem;
                    text-align: left;
                    border-bottom: 1px solid rgba(255,255,255,0.1);
                }
            `}</style>
        </div>
    );
};

export default AdminPayments;
