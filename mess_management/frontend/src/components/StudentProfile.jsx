import React, { useState, useEffect } from 'react';
import axios from 'axios';

const StudentProfile = () => {
    const [profile, setProfile] = useState({
        username: '',
        roll_number: '',
        email: '',
        hostel_name: '',
        room_number: '',
        contact_number: '',
        mess_plan: '',
        allergy_nuts: false,
        allergy_dairy: false,
        allergy_gluten: false,
        allergy_eggs: false,
        allergy_soy: false,
        allergy_other: '',
        role: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        const token = localStorage.getItem('token');
        try {
            const res = await axios.get('/api/profile/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setProfile(res.data);
        } catch (err) {
            setError('Failed to load profile details.');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setLoading(true);

        const token = localStorage.getItem('token');
        try {
            // Simulate a slightly longer process for UX
            await new Promise(resolve => setTimeout(resolve, 800));

            await axios.put('/api/profile/', profile, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setMessage('Profile updated successfully! ✨');
            setIsEditing(false);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to update profile.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setProfile({
            ...profile,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    if (loading && !profile.username) return <div className="main-content">Loading...</div>;

    return (
        <div>
            <div style={{ marginBottom: '2rem' }}>
                <h2 className="page-title">My Profile</h2>
                <div className="page-subtitle">Manage your personal and hostel information</div>
            </div>

            <div className="dashboard-grid animate-fade-in" style={{ gridTemplateColumns: 'minmax(300px, 400px) 1fr' }}>
                {/* Visual Identity Card */}
                <div className="glass-card" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
                    <div className="avatar-large">
                        {profile.username?.[0]?.toUpperCase()}
                    </div>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>{profile.username}</h3>
                    <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>{profile.role} • {profile.roll_number}</p>

                    <div style={{ padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', textAlign: 'left', fontSize: '0.95rem', border: 'var(--glass-border)' }}>
                        <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-muted)' }}>📍 Hostel</span>
                            <strong>{profile.hostel_name}</strong>
                        </div>
                        <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-muted)' }}>🚪 Room</span>
                            <strong>{profile.room_number}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <span style={{ color: 'var(--text-muted)' }}>🍽️ Plan</span>
                            <strong>{profile.mess_plan}</strong>
                        </div>
                    </div>
                </div>

                {/* Edit Form Card */}
                <div className="glass-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', borderBottom: 'var(--glass-border)', paddingBottom: '1rem' }}>
                        <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Basic Details</h3>
                        <button
                            className="secondary-btn"
                            onClick={() => setIsEditing(!isEditing)}
                        >
                            {isEditing ? 'Cancel' : 'Edit Profile'}
                        </button>
                    </div>

                    <form onSubmit={handleUpdate}>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <div className="form-group">
                                <label>Username</label>
                                <input type="text" value={profile.username} disabled style={{ opacity: 0.5 }} />
                            </div>
                            <div className="form-group">
                                <label>Email Address</label>
                                <input type="email" value={profile.email} disabled style={{ opacity: 0.5 }} />
                            </div>
                            <div className="form-group">
                                <label>Roll Number</label>
                                <input type="text" value={profile.roll_number} disabled style={{ opacity: 0.5 }} />
                            </div>
                            <div className="form-group">
                                <label>Contact Number</label>
                                <input
                                    type="text"
                                    name="contact_number"
                                    value={profile.contact_number}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    placeholder="Enter your mobile number"
                                />
                            </div>
                            <div className="form-group">
                                <label>Hostel Name</label>
                                <input
                                    type="text"
                                    name="hostel_name"
                                    value={profile.hostel_name}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                />
                            </div>
                            <div className="form-group">
                                <label>Room Number</label>
                                <input
                                    type="text"
                                    name="room_number"
                                    value={profile.room_number}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                />
                            </div>
                            <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                <label style={{ marginBottom: '15px', color: 'var(--primary)', fontWeight: '600' }}>Food Allergies & Intolerances</label>
                                <div className="allergy-checkbox-grid">
                                    {[
                                        { key: 'allergy_nuts', label: '🥜 Nuts' },
                                        { key: 'allergy_dairy', label: '🥛 Dairy' },
                                        { key: 'allergy_gluten', label: '🍞 Gluten' },
                                        { key: 'allergy_eggs', label: '🥚 Eggs' },
                                        { key: 'allergy_soy', label: '🫘 Soy' },
                                    ].map(allergy => (
                                        <label key={allergy.key} className="checkbox-container">
                                            <input
                                                type="checkbox"
                                                name={allergy.key}
                                                checked={profile[allergy.key]}
                                                onChange={handleChange}
                                                disabled={!isEditing}
                                                style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                                            />
                                            <span style={{ fontSize: '0.9rem' }}>{allergy.label}</span>
                                        </label>
                                    ))}
                                </div>

                                <label style={{ marginTop: '20px' }}>Other Allergies (comma separated)</label>
                                <input
                                    type="text"
                                    name="allergy_other"
                                    value={profile.allergy_other || ''}
                                    onChange={handleChange}
                                    disabled={!isEditing}
                                    placeholder="e.g. Seafood, Mushrooms..."
                                />
                            </div>
                        </div>

                        {isEditing && (
                            <button
                                type="submit"
                                className="primary-btn"
                                style={{ width: '100%', marginTop: '2rem' }}
                                disabled={loading}
                            >
                                {loading ? 'Saving Changes...' : 'Save Profile Changes'}
                            </button>
                        )}
                    </form>

                    {message && (
                        <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(34, 197, 94, 0.1)', color: '#86efac', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
                            ✅ {message}
                        </div>
                    )}
                    {error && (
                        <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                            ❌ {error}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default StudentProfile;
