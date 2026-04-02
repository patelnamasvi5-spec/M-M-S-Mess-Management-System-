import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotify } from '../context/NotificationContext';

const AdminInventory = () => {
    const { showNotify } = useNotify();
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [restockQty, setRestockQty] = useState({});

    // New Item State
    const [showAddModal, setShowAddModal] = useState(false);
    const [newItem, setNewItem] = useState({ name: '', unit: 'kg', quantity: 0, min_level: 10 });

    const fetchInventory = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/admin/inventory/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setInventory(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching inventory", err);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInventory();
    }, []);

    const handleAddItem = async () => {
        if (!newItem.name || !newItem.unit) return showNotify("Name and Unit are required", { status: 'warning' });
        if (newItem.quantity < 0 || newItem.min_level < 0) return showNotify("Values cannot be negative", { status: 'warning' });

        const isDuplicate = inventory.some(item => item.name.toLowerCase() === newItem.name.trim().toLowerCase());
        if (isDuplicate) {
            return showNotify("already exit", { status: 'warning' });
        }

        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/admin/inventory/', {
                item_name: newItem.name,
                unit: newItem.unit,
                quantity: newItem.quantity,
                minimum_level: newItem.min_level
            }, { headers: { Authorization: `Bearer ${token}` } });

            setShowAddModal(false);
            setNewItem({ name: '', unit: 'kg', quantity: 0, min_level: 10 });
            fetchInventory();
            showNotify("New item added successfully", { status: 'success' });
        } catch (err) {
            showNotify(err.response?.data?.error || "Failed to add item", { status: 'error' });
        }
    };

    const handleUpdateStock = async (itemId, type) => {
        let qty = restockQty[itemId];
        if (!qty || qty <= 0) return showNotify("Enter valid quantity", { status: 'warning' });

        // Find item details for the confirmation message
        const item = inventory.find(i => i.id === itemId);
        const itemName = item ? item.name : 'this item';
        const itemUnit = item ? item.unit : '';

        const actionVerb = type === 'add' ? 'add' : 'reduce';
        const preposition = type === 'add' ? 'to' : 'from';

        const confirmed = await showNotify(`Are you sure you want to ${actionVerb} ${qty} ${itemUnit} ${preposition} ${itemName}?`, {
            type: 'confirm',
            status: 'info',
            title: 'Confirm Stock Update'
        });

        if (!confirmed) return;

        // If type is reduce, convert to negative
        const finalQty = type === 'reduce' ? -Math.abs(qty) : Math.abs(qty);

        try {
            const token = localStorage.getItem('token');
            await axios.post('/api/admin/inventory/',
                { item_id: itemId, quantity: finalQty },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setRestockQty({ ...restockQty, [itemId]: '' });
            fetchInventory();
            showNotify(`Stock ${type === 'add' ? 'added' : 'reduced'} successfully`, { status: 'success' });
        } catch (err) {
            showNotify("Failed to update stock", { status: 'error' });
        }
    };

    const handleDeleteItem = async (itemId) => {
        const confirmed = await showNotify("Are you sure you want to remove this item from inventory?", {
            type: 'confirm',
            status: 'warning',
            title: 'Confirm Deletion'
        });

        if (!confirmed) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`/api/admin/inventory/?item_id=${itemId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchInventory();
            showNotify("Item removed from inventory", { status: 'success' });
        } catch (err) {
            showNotify("Failed to remove item", { status: 'error' });
        }
    };

    if (loading) return <div className="dashboard-content">Loading Inventory...</div>;

    return (
        <div className="dashboard-content">
            <div className="dashboard-header">
                <h2 className="page-title">Inventory Management</h2>
                <button
                    className="primary-btn"
                    onClick={() => setShowAddModal(true)}
                    style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                    <span style={{ fontSize: '1.2rem' }}>+</span> Add New Item
                </button>
            </div>

            <div className="glass-card section-card">
                <table className="inventory-table">
                    <thead>
                        <tr>
                            <th>Item Name</th>
                            <th>Stock Level</th>
                            <th>Unit</th>
                            <th>Status</th>
                            <th>Restock</th>
                        </tr>
                    </thead>
                    <tbody>
                        {inventory.map(item => (
                            <tr key={item.id}>
                                <td>{item.name}</td>
                                <td>{item.quantity}</td>
                                <td>{item.unit}</td>
                                <td>
                                    <span className={`status-badge ${item.is_low ? 'unpaid' : 'paid'}`}>
                                        {item.is_low ? 'Low Stock' : 'Secure'}
                                    </span>
                                </td>
                                <td>
                                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                        <input
                                            type="number"
                                            placeholder="Qty"
                                            min="0"
                                            value={restockQty[item.id] || ''}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                if (val >= 0) {
                                                    setRestockQty({ ...restockQty, [item.id]: val });
                                                }
                                            }}
                                            style={{ width: '70px', marginBottom: 0, padding: '8px', borderRadius: '8px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', color: 'var(--text-main)' }}
                                        />
                                        <button
                                            className="primary-btn"
                                            style={{ padding: '8px 12px', fontSize: '0.8rem' }}
                                            onClick={() => handleUpdateStock(item.id, 'add')}
                                        >
                                            Add
                                        </button>
                                        <button
                                            className="secondary-btn"
                                            style={{ padding: '8px 12px', fontSize: '0.8rem', background: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5', border: '1px solid rgba(239, 68, 68, 0.2)' }}
                                            onClick={() => handleUpdateStock(item.id, 'reduce')}
                                        >
                                            Reduce
                                        </button>
                                        <button
                                            className="delete-btn"
                                            style={{ background: 'transparent', border: 'none', color: '#fca5a5', cursor: 'pointer', fontSize: '1.2rem', padding: '0 5px' }}
                                            onClick={() => handleDeleteItem(item.id)}
                                            title="Delete Item"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add Item Modal */}
            {showAddModal && (
                <div className="modal-overlay">
                    <div className="glass-modal">
                        <h3>Add New Inventory Item</h3>
                        <div className="form-group">
                            <label>Item Name</label>
                            <input
                                type="text"
                                value={newItem.name}
                                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                                placeholder="e.g., Rice, Sugar"
                            />
                        </div>
                        <div className="form-group">
                            <label>Unit</label>
                            <select
                                value={newItem.unit}
                                onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                                style={{ width: '100%', padding: '12px', borderRadius: '12px', background: 'var(--bg-input)', border: '1px solid var(--border-color)', color: 'var(--text-main)' }}
                            >
                                <option value="kg">kg (Kilograms)</option>
                                <option value="g">g (Grams)</option>
                                <option value="ltr">ltr (Liters)</option>
                                <option value="ml">ml (Milliliters)</option>
                                <option value="pcs">pcs (Pieces)</option>
                                <option value="dozen">dozen (Dozens)</option>
                                <option value="pkt">pkt (Packets)</option>
                                <option value="box">box (Boxes)</option>
                                <option value="crate">crate (Crates)</option>
                                <option value="bag">bag (Bags)</option>
                                <option value="tin">tin (Tins)</option>
                                <option value="jar">jar (Jars)</option>
                                <option value="can">can (Cans)</option>
                                <option value="bottle">bottle (Bottles)</option>
                            </select>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Initial Quantity</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={newItem.quantity}
                                    onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                                />
                            </div>
                            <div className="form-group">
                                <label>Min Alert Level</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={newItem.min_level}
                                    onChange={(e) => setNewItem({ ...newItem, min_level: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="modal-actions">
                            <button className="secondary-btn" onClick={() => setShowAddModal(false)}>Cancel</button>
                            <button className="primary-btn" onClick={handleAddItem}>Save Item</button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .inventory-table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 1rem;
                }
                .inventory-table th, .inventory-table td {
                    padding: 1.2rem;
                    text-align: left;
                    border-bottom: 1px solid var(--border-color);
                    color: var(--text-main); 
                }
                .inventory-table th {
                    color: var(--primary);
                    text-transform: uppercase;
                    font-size: 0.85rem;
                    letter-spacing: 1px;
                }
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0,0,0,0.5);
                    backdrop-filter: blur(5px);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1000;
                }
                .glass-modal {
                    background: var(--bg-card);
                    backdrop-filter: blur(20px);
                    padding: 2rem;
                    border-radius: 20px;
                    width: 90%;
                    max-width: 400px;
                    border: 1px solid var(--border-color);
                    box-shadow: 0 20px 50px rgba(0,0,0,0.5);
                }
                .glass-modal h3 {
                    margin-bottom: 1.5rem;
                    color: var(--text-main);
                    text-align: center;
                }
                .form-group { margin-bottom: 1rem; }
                .form-group label { display: block; color: var(--text-muted); margin-bottom: 0.5rem; font-size: 0.9rem; }
                .form-group input { 
                    width: 100%; 
                    padding: 12px; 
                    border-radius: 12px; 
                    background: var(--bg-input); 
                    border: 1px solid var(--border-color); 
                    color: var(--text-main); 
                }
                .form-row { display: flex; gap: 1rem; }
                .modal-actions { display: flex; gap: 1rem; margin-top: 1.5rem; }
                .modal-actions button { flex: 1; padding: 12px; border-radius: 10px; cursor: pointer; border: none; font-weight: bold; }
            `}</style>
        </div>
    );
};

export default AdminInventory;
