import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNotify } from '../context/NotificationContext';

const AdminMenu = () => {
    const { showNotify } = useNotify();
    const [menuData, setMenuData] = useState([]);
    const [activeDay, setActiveDay] = useState(new Date().toLocaleDateString('en-US', { weekday: 'long' }));
    const [editing, setEditing] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [currentItem, setCurrentItem] = useState({
        item_name: '',
        ingredients: '',
        contains_nuts: false,
        contains_dairy: false,
        contains_gluten: false,
        contains_eggs: false,
        contains_soy: false,
        category: 'Breakfast'
    });
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    useEffect(() => {
        fetchMenu();
    }, []);

    const fetchMenu = async () => {
        try {
            const res = await axios.get('/api/menu/');
            setMenuData(res.data);
        } catch (err) {
            console.error("Error fetching menu:", err);
        }
    };

    const getMealItems = (day, mealType) => {
        if (!menuData) return [];
        const dayMenu = menuData.find(m => m.day === day && m.meal_type === mealType);
        return dayMenu ? dayMenu.menu_items : [];
    };

    const handleAddItem = async (e) => {
        e.preventDefault();

        const existingItems = getMealItems(activeDay, currentItem.category);
        const isDuplicate = existingItems.some(item => item.item_name.toLowerCase() === currentItem.item_name.trim().toLowerCase());
        if (isDuplicate) {
            showNotify("already exit", { status: 'warning' });
            return;
        }

        const token = localStorage.getItem('token');
        try {
            // In a real system, we'd add to MenuItem first, then link to WeeklyMenu
            // For now, let's assume we update the specific day's menu
            await axios.post('/api/admin/menu/items/', {
                ...currentItem,
                day: activeDay
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setShowModal(false);
            fetchMenu();
            showNotify("Dish added to menu successfully", { status: 'success' });
        } catch (err) {
            console.error("Error adding item:", err);
            showNotify("Failed to add item. Ensure you are an Admin.", { status: 'error' });
        }
    };

    const handleRemoveItem = async (itemId, category) => {
        if (!itemId) {
            showNotify("Invalid Item ID", { status: 'error' });
            return;
        }

        const confirmed = await showNotify("Are you sure you want to remove this dish?", {
            type: 'confirm',
            status: 'warning',
            title: 'Confirm Removal'
        });

        if (!confirmed) return;

        const token = localStorage.getItem('token');
        try {
            await axios.delete('/api/admin/menu/items/', {
                headers: { Authorization: `Bearer ${token}` },
                params: {
                    item_id: itemId,
                    day: activeDay,
                    category: category
                }
            });
            fetchMenu();
            showNotify("Dish removed successfully", { status: 'success' });
        } catch (err) {
            console.error("Error removing item:", err);
            const data = err.response?.data;
            let errMsg = data?.error || data?.detail || err.message || "Failed to remove item";
            if (data?.details) errMsg += `: ${data.details}`;
            showNotify(errMsg, { status: 'error' });
        }
    };

    const toggleAllergen = (field) => {
        setCurrentItem({ ...currentItem, [field]: !currentItem[field] });
    };

    return (
        <div className="dashboard-content dashboard-bg">
            <div className="dashboard-header">
                <div>
                    <h2 className="page-title">Manage Menu</h2>
                    <div className="welcome-text">Update weekly meal plans</div>
                </div>
                <button
                    className="primary-btn"
                    onClick={() => setEditing(!editing)}
                    style={{ background: editing ? 'var(--text-muted)' : 'linear-gradient(135deg, var(--primary), #0ea5e9)' }}
                >
                    {editing ? 'Cancel Editing' : 'Edit Menu'}
                </button>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '10px' }}>
                {days.map(day => (
                    <button
                        key={day}
                        onClick={() => setActiveDay(day)}
                        style={{
                            background: activeDay === day ? 'var(--primary)' : 'rgba(255, 255, 255, 0.05)',
                            color: activeDay === day ? '#0f172a' : 'var(--text-muted)',
                            border: activeDay === day ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                            borderRadius: '20px',
                            padding: '8px 20px',
                            minWidth: '80px',
                            fontWeight: activeDay === day ? '700' : '500',
                            boxShadow: activeDay === day ? '0 0 15px rgba(56, 189, 248, 0.4)' : 'none',
                            cursor: 'pointer',
                            transition: 'all 0.3s'
                        }}
                    >
                        {day.substring(0, 3)}
                    </button>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
                {['Breakfast', 'Lunch', 'Dinner'].map(meal => (
                    <div key={meal} className="glass-card">
                        <div style={{ marginBottom: '1.5rem', borderBottom: 'var(--glass-border)', paddingBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ fontSize: '1.3rem', margin: 0 }}>{meal}</h3>
                            <span style={{ fontSize: '1.2rem' }}>
                                {meal === 'Breakfast' ? '☕' : meal === 'Lunch' ? '🍛' : '🍲'}
                            </span>
                        </div>
                        <ul style={{ listStyle: 'none', padding: 0, marginBottom: '1.5rem', minHeight: '100px' }}>
                            {getMealItems(activeDay, meal).map((item, idx) => (
                                <li key={idx} style={{ padding: '10px 0', borderBottom: '1px dashed rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <div style={{ fontWeight: '500', color: 'var(--text-main)' }}>{item.item_name}</div>
                                        {item.ingredients && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.ingredients}</div>}
                                    </div>
                                    {editing && (
                                        <button
                                            style={{ background: 'none', border: 'none', color: '#fca5a5', cursor: 'pointer', fontSize: '1.1rem', padding: '4px' }}
                                            onClick={() => handleRemoveItem(item.id, meal)}
                                            title="Remove Item"
                                        >
                                            ✖
                                        </button>
                                    )}
                                </li>
                            ))}
                            {getMealItems(activeDay, meal).length === 0 && (
                                <li style={{ padding: '1rem', textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic', background: 'rgba(255,255,255,0.02)', borderRadius: '8px' }}>
                                    No items explicitly listed.
                                </li>
                            )}
                        </ul>
                        {editing && (
                            <button
                                className="secondary-btn"
                                style={{ width: '100%', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                                onClick={() => {
                                    setCurrentItem({ ...currentItem, category: meal });
                                    setShowModal(true);
                                }}
                            >
                                <span>+</span> Add Dish
                            </button>
                        )}
                    </div>
                ))}
            </div>

            {/* Add Item Modal */}
            {showModal && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                    background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(8px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
                    animation: 'fadeIn 0.3s ease'
                }}>
                    <div className="glass-card" style={{ maxWidth: '500px', width: '90%', padding: '2rem', border: '1px solid rgba(56, 189, 248, 0.3)', boxShadow: '0 0 50px rgba(56, 189, 248, 0.1)' }}>
                        <h3 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', color: 'var(--text-main)' }}>Add New Dish</h3>
                        <div style={{ marginBottom: '1.5rem', padding: '10px', background: 'var(--primary-glow)', borderRadius: '8px', color: 'var(--primary)', fontSize: '0.9rem' }}>
                            Adding to: <strong>{activeDay} • {currentItem.category}</strong>
                        </div>

                        <form onSubmit={handleAddItem}>
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label>Dish Name</label>
                                <input
                                    type="text"
                                    required
                                    value={currentItem.item_name}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (/^[a-zA-Z\s]*$/.test(val)) {
                                            setCurrentItem({ ...currentItem, item_name: val });
                                        }
                                    }}
                                    placeholder="e.g. Paneer Butter Masala"
                                    autoFocus
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                <label>Ingredients / Description</label>
                                <textarea
                                    value={currentItem.ingredients}
                                    onChange={(e) => setCurrentItem({ ...currentItem, ingredients: e.target.value })}
                                    placeholder="e.g. Paneer, Butter, Cream, Spices"
                                    rows="2"
                                />
                            </div>

                            <div style={{ marginBottom: '2rem' }}>
                                <label style={{ marginBottom: '10px', display: 'block', color: 'var(--text-muted)' }}>Allergens</label>
                                <div className="allergy-checkbox-grid">
                                    {[
                                        { key: 'contains_nuts', label: '🥜 Nuts' },
                                        { key: 'contains_dairy', label: '🥛 Dairy' },
                                        { key: 'contains_gluten', label: '🍞 Gluten' },
                                        { key: 'contains_eggs', label: '🥚 Eggs' },
                                        { key: 'contains_soy', label: '🫘 Soy' },
                                    ].map(allergy => (
                                        <label key={allergy.key} className="checkbox-container">
                                            <input
                                                type="checkbox"
                                                checked={currentItem[allergy.key]}
                                                onChange={() => toggleAllergen(allergy.key)}
                                                style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }}
                                            />
                                            <span style={{ fontSize: '0.9rem' }}>{allergy.label}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '15px' }}>
                                <button type="submit" className="primary-btn" style={{ flex: 1 }}>Add Dish</button>
                                <button type="button" className="secondary-btn" onClick={() => setShowModal(false)} style={{ flex: 1 }}>Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminMenu;
