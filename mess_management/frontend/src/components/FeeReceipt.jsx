import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const FeeReceipt = () => {
    const { billId } = useParams();
    const navigate = useNavigate();
    const [bill, setBill] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem('token');
            try {
                const [billRes, profileRes] = await Promise.all([
                    axios.get('/api/student/bills/', { headers: { Authorization: `Bearer ${token}` } }),
                    axios.get('/api/profile/', { headers: { Authorization: `Bearer ${token}` } })
                ]);

                const currentBill = billRes.data.bills.find(b => b.id.toString() === billId);
                setBill(currentBill);
                setProfile(profileRes.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [billId]);

    const handlePrint = () => {
        window.print();
    };

    if (loading) return <div style={{ color: 'white', padding: '20px' }}>Generating Receipt...</div>;
    if (!bill) return <div style={{ color: 'white', padding: '20px' }}>Receipt not found.</div>;

    return (
        <div className="receipt-page">
            <div className="receipt-controls no-print">
                <button className="dashboard-btn secondary-btn" onClick={() => navigate('/student/bills')}>← Back to Bills</button>
                <button className="dashboard-btn primary-btn-dash" onClick={handlePrint}>Download as PDF (Print)</button>
            </div>

            <div className="receipt-content">
                <div className="receipt-header">
                    <div className="brand">
                        <span className="logo">🍽️</span>
                        <h1>MessMgmt Portal</h1>
                    </div>
                    <div className="receipt-title">
                        <h2>FEE RECEIPT</h2>
                        <p>Official Academic Year 2025-26</p>
                    </div>
                </div>

                <div className="receipt-info-grid">
                    <div className="info-block">
                        <h4>STUDENT INFORMATION</h4>
                        <p><strong>Name:</strong> {profile?.username}</p>
                        <p><strong>Roll No:</strong> {profile?.roll_number}</p>
                        <p><strong>Hostel:</strong> {profile?.hostel_name}</p>
                        <p><strong>Room:</strong> {profile?.room_number}</p>
                    </div>
                    <div className="info-block" style={{ textAlign: 'right' }}>
                        <h4>RECEIPT DETAILS</h4>
                        <p><strong>Receipt No:</strong> RCPT-{bill.id}-{Date.now().toString().slice(-4)}</p>
                        <p><strong>Date:</strong> {new Date(bill.payment_date || Date.now()).toLocaleDateString()}</p>
                        <p><strong>Status:</strong> <span className="status-badge-paid">PAID</span></p>
                    </div>
                </div>

                <table className="receipt-table">
                    <thead>
                        <tr>
                            <th>Description</th>
                            <th>Period</th>
                            <th style={{ textAlign: 'right' }}>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>
                                <strong>Mess Subscription ({bill.billing_type})</strong><br />
                                <small>Base charges for full mess services</small>
                            </td>
                            <td>{bill.start_date} to {bill.end_date}</td>
                            <td style={{ textAlign: 'right' }}>₹ {bill.base_amount}</td>
                        </tr>
                        <tr>
                            <td>
                                <strong>Goods & Services Tax (GST)</strong><br />
                                <small>Standard tax rate at 18% (9% CGST + 9% SGST)</small>
                            </td>
                            <td>---</td>
                            <td style={{ textAlign: 'right' }}>₹ {bill.tax_amount}</td>
                        </tr>
                    </tbody>
                    <tfoot>
                        <tr style={{ background: '#f8fafc' }}>
                            <td colSpan="2" style={{ textAlign: 'right' }}><strong>GRAND TOTAL</strong></td>
                            <td style={{ textAlign: 'right' }}><strong>₹ {bill.total_amount}</strong></td>
                        </tr>
                    </tfoot>
                </table>

                <div className="transaction-details">
                    <h4>TRANSACTION SUMMARY</h4>
                    <div className="transaction-row">
                        <span>Payment Mode:</span>
                        <strong>{bill.payment_mode || 'Online'}</strong>
                    </div>
                    <div className="transaction-row">
                        <span>Transaction ID:</span>
                        <strong>{bill.transaction_id || 'N/A'}</strong>
                    </div>
                </div>

                <div className="receipt-footer">
                    <div className="seal">
                        <div className="seal-circle">VERIFIED</div>
                        <p>Digitally Signed</p>
                    </div>
                    <div className="disclaimer">
                        <p>This is a computer-generated receipt and does not require a physical signature.</p>
                        <p>For any queries, please contact the Mess Administration Office.</p>
                    </div>
                </div>
            </div>

            <style>{`
                .receipt-page {
                    background: #f8fafc;
                    min-height: 100vh;
                    padding: 40px 20px;
                    color: #1e293b;
                    font-family: 'Inter', sans-serif;
                }
                .receipt-controls {
                    max-width: 800px;
                    margin: 0 auto 30px;
                    display: flex;
                    justify-content: space-between;
                }
                .receipt-content {
                    background: white;
                    max-width: 800px;
                    margin: 0 auto;
                    padding: 60px;
                    box-shadow: 0 10px 25px rgba(0,0,0,0.05);
                    border-radius: 4px;
                    position: relative;
                }
                .receipt-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    border-bottom: 2px solid #e2e8f0;
                    padding-bottom: 30px;
                    margin-bottom: 40px;
                }
                .brand { display: flex; align-items: center; gap: 15px; }
                .brand .logo { font-size: 2.5rem; }
                .brand h1 { font-size: 1.5rem; margin: 0; font-weight: 800; color: #0f172a; }
                .receipt-title { text-align: right; }
                .receipt-title h2 { font-size: 2rem; margin: 0; color: #3b82f6; letter-spacing: 2px; }
                .receipt-title p { margin: 5px 0 0; color: #64748b; font-size: 0.9rem; }

                .receipt-info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
                .info-block h4 { font-size: 0.8rem; color: #94a3b8; letter-spacing: 1px; margin-bottom: 12px; }
                .info-block p { margin: 5px 0; font-size: 0.95rem; }
                .status-badge-paid { background: #dcfce7; color: #166534; padding: 4px 12px; border-radius: 99px; font-weight: 700; font-size: 0.8rem; }

                .receipt-table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
                .receipt-table th { background: #f1f5f9; text-align: left; padding: 12px 15px; font-size: 0.85rem; color: #475569; }
                .receipt-table td { padding: 20px 15px; border-bottom: 1px solid #f1f5f9; font-size: 0.95rem; }
                .receipt-table small { color: #64748b; }
                .receipt-table tfoot td { padding: 20px 15px; font-size: 1.1rem; }

                .transaction-details { background: #f8fafc; padding: 25px; border-radius: 8px; margin-bottom: 40px; }
                .transaction-details h4 { font-size: 0.8rem; color: #94a3b8; margin-bottom: 15px; }
                .transaction-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 0.9rem; }
                
                .receipt-footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 60px; }
                .seal { text-align: center; }
                .seal-circle { 
                    width: 90px; height: 90px; border: 3px dashed #cbd5e1; border-radius: 50%;
                    display: flex; align-items: center; justify-content: center;
                    font-weight: 800; color: #cbd5e1; font-size: 0.8rem; transform: rotate(-15deg);
                    margin-bottom: 10px;
                }
                .seal p { font-size: 0.75rem; color: #94a3b8; margin: 0; }
                .disclaimer { text-align: right; max-width: 400px; }
                .disclaimer p { font-size: 0.75rem; color: #94a3b8; line-height: 1.5; margin: 0; }

                @media print {
                    .no-print { display: none !important; }
                    .receipt-page { background: white; padding: 0; }
                    .receipt-content { box-shadow: none; max-width: 100%; padding: 0; }
                }
            `}</style>
        </div>
    );
};

export default FeeReceipt;
