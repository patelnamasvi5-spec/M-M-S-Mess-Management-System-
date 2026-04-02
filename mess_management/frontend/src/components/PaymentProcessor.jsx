import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const PaymentProcessor = () => {
    const { billId } = useParams();
    const navigate = useNavigate();
    const [bill, setBill] = useState(null);
    const [loading, setLoading] = useState(true);
    const [status, setStatus] = useState('selection'); // selection, processing, success, error
    const [paymentMethod, setPaymentMethod] = useState('card');
    const [progress, setProgress] = useState(0);
    const [isConfirmed, setIsConfirmed] = useState(false);
    const [upiId, setUpiId] = useState('');
    const [upiError, setUpiError] = useState('');

    useEffect(() => {
        const fetchBill = async () => {
            const token = localStorage.getItem('token');
            try {
                const res = await axios.get('/api/student/bills/', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                const currentBill = res.data.bills.find(b => b.id.toString() === billId);
                if (currentBill) {
                    setBill(currentBill);
                } else {
                    setStatus('error');
                }
            } catch (err) {
                setStatus('error');
            } finally {
                setLoading(false);
            }
        };
        fetchBill();
    }, [billId]);

    const handlePayment = async () => {
        setStatus('processing');
        let p = 0;
        const interval = setInterval(() => {
            p += Math.random() * 20;
            if (p >= 100) {
                p = 100;
                clearInterval(interval);
                finalizePayment();
            }
            setProgress(p);
        }, 400);
    };

    const finalizePayment = async () => {
        const token = localStorage.getItem('token');
        try {
            await axios.post('/api/student/process-payment/',
                { bill_id: billId, payment_mode: paymentMethod.toUpperCase() },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setStatus('success');
        } catch (err) {
            setStatus('error');
        }
    };

    const handleUpiChange = (e) => {
        let value = e.target.value.trim().toLowerCase().replace(/\s/g, '');
        setUpiId(value);

        const upiPattern = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/;
        if (!value) {
            setUpiError('UPI ID is required');
        } else if (!upiPattern.test(value)) {
            setUpiError('Enter valid UPI ID (example: name@okaxis)');
        } else {
            setUpiError('');
        }
    };

    const isPayDisabled = !isConfirmed || (paymentMethod === 'upi' && (upiError !== '' || upiId === ''));

    if (loading) return <div className="checkout-bg" style={{ display: 'flex', alignItems: 'center', justifyCenter: 'center', height: '100vh', color: 'white' }}>Initializing Secure Gateway...</div>;

    return (
        <div className="checkout-bg">
            <div className="checkout-container">
                {status === 'selection' && (
                    <div className="glass-card checkout-card slide-up">
                        <div className="checkout-header">
                            <h2>Complete Payment</h2>
                            <p>Bill ID: #{billId} • Amount: <strong>₹ {bill?.total_amount}</strong></p>
                        </div>

                        <div className="invoice-summary glass-card" style={{ marginBottom: '20px', padding: '15px' }}>
                            <div className="invoice-row"><span>Base Price</span><span>₹ {bill?.base_amount}</span></div>
                            <div className="invoice-row"><span>GST (18%)</span><span>₹ {bill?.tax_amount}</span></div>
                            <div className="invoice-row grand-total" style={{ borderTop: '1px solid rgba(255,255,255,0.1)', marginTop: '10px', paddingTop: '10px' }}>
                                <span>Grand Total</span>
                                <strong>₹ {bill?.total_amount}</strong>
                            </div>
                        </div>

                        <div className="payment-methods">
                            <div
                                className={`method-card ${paymentMethod === 'card' ? 'active' : ''}`}
                                onClick={() => setPaymentMethod('card')}
                            >
                                <div className="method-icon">💳</div>
                                <span>Credit / Debit Card</span>
                            </div>
                            <div
                                className={`method-card ${paymentMethod === 'upi' ? 'active' : ''}`}
                                onClick={() => setPaymentMethod('upi')}
                            >
                                <div className="method-icon">📱</div>
                                <span>UPI (Google Pay, PhonePe)</span>
                            </div>
                        </div>

                        {paymentMethod === 'card' && (
                            <div className="card-details-form fade-in">
                                <input type="text" placeholder="Card Number" defaultValue="4242 4242 4242 4242" />
                                <div style={{ display: 'flex', gap: '15px' }}>
                                    <input type="text" placeholder="MM/YY" style={{ flex: 1 }} defaultValue="12/28" />
                                    <input type="password" placeholder="CVV" style={{ flex: 1 }} defaultValue="***" />
                                </div>
                            </div>
                        )}

                        {paymentMethod === 'upi' && (
                            <div className="card-details-form fade-in">
                                <label style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '8px', display: 'block' }}>Enter UPI ID</label>
                                <input
                                    type="text"
                                    placeholder="example@upi"
                                    value={upiId}
                                    onChange={handleUpiChange}
                                    style={{ borderColor: upiError ? '#ef4444' : (upiId && !upiError ? '#22c55e' : 'rgba(255,255,255,0.1)') }}
                                />
                                {upiError ? (
                                    <div style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '4px' }}>{upiError}</div>
                                ) : upiId && (
                                    <div style={{ color: '#22c55e', fontSize: '0.8rem', marginTop: '4px' }}>✓ Valid UPI ID</div>
                                )}
                            </div>
                        )}

                        <div className="confirmation-row" style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <input
                                type="checkbox"
                                id="confirmCheck"
                                checked={isConfirmed}
                                onChange={(e) => setIsConfirmed(e.target.checked)}
                                style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                            />
                            <label htmlFor="confirmCheck" style={{ color: 'var(--text-muted)', fontSize: '0.9rem', cursor: 'pointer' }}>
                                I confirm that the above billing details are correct.
                            </label>
                        </div>

                        <button
                            className={`pay-btn ${isPayDisabled ? 'disabled' : ''}`}
                            onClick={handlePayment}
                            disabled={isPayDisabled}
                        >
                            Pay ₹ {bill?.total_amount} Securely
                        </button>

                        <div className="tax-footer">
                            <p>🔒 Secure 256-bit SSL encrypted payment</p>
                            <p style={{ fontSize: '0.7rem', marginTop: '5px' }}>Price includes CGST (9%) and SGST (9%). Digital receipt will be sent via email.</p>
                        </div>
                    </div>
                )}

                {status === 'processing' && (
                    <div className="glass-card checkout-card centered">
                        <div className="processing-loader">
                            <div className="spinner"></div>
                            <div className="progress-bar-container">
                                <div className="progress-bar" style={{ width: `${progress}%` }}></div>
                            </div>
                        </div>
                        <h3>Processing Payment...</h3>
                        <p>Please do not refresh or close this window.</p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="glass-card checkout-card centered success-view fade-in">
                        <div className="success-icon">✅</div>
                        <h2>Payment Successful!</h2>
                        <p>Your mess bill has been cleared.</p>
                        <div className="receipt-summary">
                            <div>Transaction ID: <strong>TXN-{Date.now()}</strong></div>
                            <div>Amount: <strong>₹ {bill?.total_amount}</strong></div>
                        </div>
                        <button className="primary-btn" onClick={() => navigate('/student/bills')} style={{ width: '100%', marginTop: '20px' }}>
                            Go Back to Bills
                        </button>
                    </div>
                )}

                {status === 'error' && (
                    <div className="glass-card checkout-card centered error-view fade-in">
                        <div className="error-icon">❌</div>
                        <h2>Payment Failed</h2>
                        <p>Something went wrong during the transaction.</p>
                        <button className="primary-btn" onClick={() => setStatus('selection')} style={{ width: '100%', marginTop: '20px' }}>
                            Try Again
                        </button>
                    </div>
                )}
            </div>

            <style>{`
                .checkout-bg {
                    min-height: 100vh;
                    background: radial-gradient(circle at top left, #1e293b, #0f172a);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                }
                .checkout-container { width: 100%; max-width: 500px; }
                .checkout-card { padding: 2.5rem; text-align: left; }
                .checkout-header { margin-bottom: 2rem; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 1rem; }
                .checkout-header h2 { font-size: 1.8rem; font-weight: 700; margin-bottom: 5px; color: white; }
                .checkout-header p { color: var(--text-muted); }
                
                .payment-methods { display: flex; flex-direction: column; gap: 12px; margin-bottom: 2rem; }
                .method-card {
                    padding: 15px;
                    border-radius: 12px;
                    background: rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.1);
                    display: flex; align-items: center; gap: 15px;
                    cursor: pointer; transition: all 0.3s;
                }
                .method-card:hover { background: rgba(255,255,255,0.06); border-color: var(--primary); }
                .method-card.active { background: rgba(56, 189, 248, 0.1); border-color: var(--primary); box-shadow: 0 0 15px rgba(56,189,248,0.2); }
                .method-icon { font-size: 1.5rem; }
                
                .card-details-form { margin-top: 20px; display: flex; flex-direction: column; gap: 12px; }
                .card-details-form input {
                    background: rgba(0,0,0,0.2);
                    border: 1px solid rgba(255,255,255,0.1);
                    padding: 12px; border-radius: 8px; color: white; font-size: 1rem;
                }
                
                .pay-btn {
                    width: 100%; padding: 18px; border-radius: 12px;
                    background: var(--primary); color: #0f172a;
                    font-size: 1.2rem; font-weight: 700; margin-top: 1.5rem;
                    transition: all 0.3s;
                    border: none;
                    cursor: pointer;
                }
                .pay-btn:hover:not(.disabled) { transform: translateY(-3px); box-shadow: 0 10px 20px rgba(56,189,248,0.4); }
                .pay-btn.disabled {
                    background: #334155;
                    color: #94a3b8;
                    cursor: not-allowed;
                    transform: none;
                    box-shadow: none;
                }
                .secure-text { text-align: center; font-size: 0.8rem; color: var(--text-muted); margin-top: 15px; }
                
                .centered { text-align: center; }
                .spinner {
                    width: 50px; height: 50px; border: 4px solid rgba(255,255,255,0.1);
                    border-top: 4px solid var(--primary); border-radius: 50%;
                    animation: spin 1s linear infinite; margin: 0 auto 20px;
                }
                .progress-bar-container { background: rgba(255,255,255,0.1); height: 6px; border-radius: 3px; overflow: hidden; margin-bottom: 1rem; }
                .progress-bar { background: var(--primary); height: 100%; transition: width 0.4s; }
                
                .success-icon { font-size: 4rem; color: #22c55e; margin-bottom: 1rem; }
                .error-icon { font-size: 4rem; color: #ef4444; margin-bottom: 1rem; }
                .receipt-summary { padding: 20px; background: rgba(0,0,0,0.2); border-radius: 12px; margin-top: 1rem; font-size: 0.9rem; color: var(--text-muted); }
                .receipt-summary div { margin-bottom: 5px; }

                .invoice-row { display: flex; justify-content: space-between; margin-bottom: 8px; color: var(--text-muted); font-size: 0.95rem; }
                .invoice-row.grand-total { color: white; font-size: 1.1rem; }
                .tax-footer { text-align: center; color: var(--text-muted); margin-top: 20px; font-size: 0.8rem; }

                @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
                .slide-up { animation: slideUp 0.5s ease; }
                .fade-in { animation: fadeIn 0.5s ease; }
                @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
            `}</style>
        </div>
    );
};

export default PaymentProcessor;
