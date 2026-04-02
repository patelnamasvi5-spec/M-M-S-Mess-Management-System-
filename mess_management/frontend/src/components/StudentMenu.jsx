import React, { useState, useEffect } from 'react';
import axios from 'axios';

const StudentMenu = () => {
    const [menuData, setMenuData] = useState([]);
    const [activeDay, setActiveDay] = useState(new Date().toLocaleDateString('en-US', { weekday: 'long' }));
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [userAllergies, setUserAllergies] = useState([]);

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem('token');
            try {
                const [menuRes, profileRes] = await Promise.all([
                    axios.get('/api/menu/'),
                    axios.get('/api/profile/', { headers: { Authorization: `Bearer ${token}` } })
                ]);
                setMenuData(menuRes.data);

                const p = profileRes.data;
                const allergies = [];
                if (p.allergy_nuts) allergies.push('nuts');
                if (p.allergy_dairy) allergies.push('dairy');
                if (p.allergy_gluten) allergies.push('gluten');
                if (p.allergy_eggs) allergies.push('eggs');
                if (p.allergy_soy) allergies.push('soy');
                if (p.allergy_other) {
                    p.allergy_other.split(',').forEach(s => allergies.push(s.trim().toLowerCase()));
                }
                setUserAllergies(allergies);
            } catch (err) {
                console.error("Error fetching data:", err);
                setError("Could not load the menu.");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Helper to get items for a specific meal
    const getMealItems = (day, mealType) => {
        if (!menuData || menuData.length === 0) return [];
        const dayMenu = menuData.find(m => m.day === day && m.meal_type === mealType);
        if (!dayMenu || !dayMenu.menu_items) return [];
        return dayMenu.menu_items;
    };

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h2 className="page-title">Weekly Menu</h2>
                <div className="page-subtitle">Check what's cooking this week</div>
            </div>

            {/* Day Tabs */}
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
                            boxShadow: activeDay === day ? '0 0 15px rgba(56, 189, 248, 0.4)' : 'none'
                        }}
                    >
                        {day.substring(0, 3)}
                    </button>
                ))}
            </div>

            {loading ? (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Loading yummy details...</div>
            ) : error ? (
                <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--accent-red)', borderRadius: 'var(--radius-md)' }}>{error}</div>
            ) : (
                <div className="animate-fade-in" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
                    {/* Breakfast */}
                    <MenuCard
                        title="Breakfast"
                        time="7:30 AM - 10:00 AM"
                        icon="☕"
                        items={getMealItems(activeDay, 'Breakfast')}
                        userAllergies={userAllergies}
                    />

                    {/* Lunch */}
                    <MenuCard
                        title="Lunch"
                        time="12:30 PM - 2:00 PM"
                        icon="🍛"
                        items={getMealItems(activeDay, 'Lunch')}
                        userAllergies={userAllergies}
                    />

                    {/* Dinner */}
                    <MenuCard
                        title="Dinner"
                        time="7:30 PM - 9:00 PM"
                        icon="🍲"
                        items={getMealItems(activeDay, 'Dinner')}
                        userAllergies={userAllergies}
                    />
                </div>
            )}
        </div>
    );
};

const MenuCard = ({ title, time, icon, items, userAllergies }) => {
    const checkAllergies = (item) => {
        if (!item || !userAllergies || userAllergies.length === 0) return null;

        const found = [];
        if (item.contains_nuts && userAllergies.includes('nuts')) found.push('Nuts');
        if (item.contains_dairy && userAllergies.includes('dairy')) found.push('Dairy');
        if (item.contains_gluten && userAllergies.includes('gluten')) found.push('Gluten');
        if (item.contains_eggs && userAllergies.includes('eggs')) found.push('Eggs');
        if (item.contains_soy && userAllergies.includes('soy')) found.push('Soy');

        // Check via ingredients string as fallback/extra
        if (item.ingredients) {
            const itemIngreds = item.ingredients.toLowerCase().split(',').map(s => s.trim());
            userAllergies.forEach(a => {
                if (itemIngreds.includes(a) && !found.map(f => f.toLowerCase()).includes(a)) {
                    found.push(a.charAt(0).toUpperCase() + a.slice(1));
                }
            });
        }

        return found.length > 0 ? found : null;
    };

    return (
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '1.5rem', borderBottom: 'var(--glass-border)', paddingBottom: '1rem' }}>
                <div style={{
                    fontSize: '2.5rem', background: 'rgba(255, 255, 255, 0.05)', width: '60px', height: '60px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '12px'
                }}>
                    {icon}
                </div>
                <div>
                    <h3 style={{ fontSize: '1.4rem', color: 'var(--text-main)', margin: '0 0 4px 0' }}>{title}</h3>
                    <div style={{ color: 'var(--primary)', fontSize: '0.9rem', fontWeight: '600' }}>{time}</div>
                </div>
            </div>

            {items && items.length > 0 ? (
                <ul style={{ listStyle: 'none', padding: 0, margin: 0, flex: 1 }}>
                    {items.map((item, idx) => {
                        const allergensVal = typeof item === 'object' ? checkAllergies(item) : null;
                        const isRisky = allergensVal && allergensVal.length > 0;

                        return (
                            <li key={idx} style={{
                                padding: isRisky ? '12px' : '10px 0',
                                marginBottom: isRisky ? '15px' : '10px',
                                borderLeft: isRisky ? '4px solid #ef4444' : 'none',
                                paddingLeft: isRisky ? '15px' : '0',
                                background: isRisky ? 'rgba(239, 68, 68, 0.08)' : 'transparent',
                                borderRadius: isRisky ? '8px' : '0',
                                borderBottom: isRisky ? 'none' : '1px dashed var(--border-color)'
                            }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: isRisky ? '8px' : '0' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                                        <span style={{ fontWeight: isRisky ? '700' : 'normal', color: isRisky ? 'var(--accent-red)' : 'inherit' }}>
                                            {typeof item === 'string' ? item : item.item_name}
                                        </span>
                                        {isRisky && (
                                            <span style={{
                                                background: '#ef4444',
                                                color: 'white',
                                                padding: '2px 8px',
                                                borderRadius: '12px',
                                                fontSize: '0.7rem',
                                                fontWeight: '700',
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '4px'
                                            }}>
                                                ⚠️ ALLERGY
                                            </span>
                                        )}
                                    </div>
                                </div>
                                {typeof item === 'object' && item.ingredients && (
                                    <div style={{
                                        fontSize: '0.75rem', background: 'rgba(255,255,255,0.05)', padding: '2px 8px',
                                        borderRadius: '10px', marginTop: '5px', display: 'inline-block', color: 'var(--text-muted)'
                                    }}>
                                        Ingredients: {item.ingredients}
                                    </div>
                                )}
                                {isRisky && (
                                    <div style={{
                                        color: 'var(--accent-red)',
                                        fontSize: '0.85rem',
                                        marginTop: '8px',
                                        fontWeight: '600',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        background: 'rgba(239, 68, 68, 0.1)',
                                        padding: '8px',
                                        borderRadius: '6px',
                                        border: '1px solid rgba(239, 68, 68, 0.3)'
                                    }}>
                                        <span>🚫 Contains: {allergensVal.join(', ')} - Avoid</span>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <div style={{ color: 'var(--text-muted)', fontStyle: 'italic', textAlign: 'center', marginTop: '1rem' }}>Menu not updated yet.</div>
            )}
        </div>
    );
};

export default StudentMenu;
