import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminHistory = () => {
    const [historyData, setHistoryData] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    // Sorting
    const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });

    // Date Filter
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    useEffect(() => {
        fetchHistory();
    }, []);

    useEffect(() => {
        applyFilters();
    }, [historyData, startDate, endDate, sortConfig]);

    const fetchHistory = async () => {
        try {
            const token = localStorage.getItem('token');
            const res = await axios.get('/api/admin/meal-history/', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setHistoryData(res.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching history:", err);
            setError("Failed to load history data.");
            setLoading(false);
        }
    };

    const applyFilters = () => {
        let data = [...historyData];

        // 1. Date Filter
        if (startDate) {
            data = data.filter(item => item.date >= startDate);
        }
        if (endDate) {
            data = data.filter(item => item.date <= endDate);
        }

        // 2. Sorting
        if (sortConfig.key) {
            data.sort((a, b) => {
                const aVal = a[sortConfig.key];
                const bVal = b[sortConfig.key];

                if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
                if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
                return 0;
            });
        }

        setFilteredData(data);
        setCurrentPage(1); // Reset to page 1 on filter/sort change
    };

    const requestSort = (key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    // Pagination Logic
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);

    const getSortIcon = (key) => {
        if (sortConfig.key !== key) return '↕️';
        return sortConfig.direction === 'asc' ? '↑' : '↓';
    };

    return (
        <div className="dashboard-content dashboard-bg">
            <div className="dashboard-header">
                <div>
                    <h2 className="page-title">Meal History</h2>
                    <div className="welcome-text">Detailed daily attendance logs</div>
                </div>
            </div>

            <div className="glass-card table-container animate-fade-in" style={{ padding: '0' }}>

                {/* Filters */}
                <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ color: 'var(--text-muted)' }}>From:</span>
                        <input
                            type="date"
                            className="date-input"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ color: 'var(--text-muted)' }}>To:</span>
                        <input
                            type="date"
                            className="date-input"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                    <button
                        className="secondary-btn"
                        onClick={() => { setStartDate(''); setEndDate(''); }}
                        style={{ padding: '8px 16px', fontSize: '0.9rem' }}
                    >
                        Clear Filters
                    </button>
                    <div style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                        Total Records: {filteredData.length}
                    </div>
                </div>

                {/* Table */}
                <div style={{ overflowX: 'auto' }}>
                    <table className="custom-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.05)', textAlign: 'left' }}>
                                <th onClick={() => requestSort('date')} style={{ cursor: 'pointer', padding: '15px' }}>
                                    Date {getSortIcon('date')}
                                </th>
                                <th onClick={() => requestSort('Breakfast')} style={{ cursor: 'pointer', padding: '15px' }}>
                                    Breakfast {getSortIcon('Breakfast')}
                                </th>
                                <th onClick={() => requestSort('Lunch')} style={{ cursor: 'pointer', padding: '15px' }}>
                                    Lunch {getSortIcon('Lunch')}
                                </th>
                                <th onClick={() => requestSort('Dinner')} style={{ cursor: 'pointer', padding: '15px' }}>
                                    Dinner {getSortIcon('Dinner')}
                                </th>
                                <th onClick={() => requestSort('Total')} style={{ cursor: 'pointer', padding: '15px' }}>
                                    Total {getSortIcon('Total')}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ padding: '30px', textAlign: 'center' }}>Loading history...</td></tr>
                            ) : error ? (
                                <tr><td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: '#fca5a5' }}>{error}</td></tr>
                            ) : currentItems.length > 0 ? (
                                currentItems.map((item, idx) => (
                                    <tr key={idx} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '15px' }}>{new Date(item.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                                        <td style={{ padding: '15px' }}>{item.Breakfast}</td>
                                        <td style={{ padding: '15px' }}>{item.Lunch}</td>
                                        <td style={{ padding: '15px' }}>{item.Dinner}</td>
                                        <td style={{ padding: '15px', fontWeight: 'bold', color: 'var(--primary)' }}>{item.Total}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="5" style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>No records found for this period.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {!loading && !error && filteredData.length > 0 && (
                    <div style={{ padding: '20px', display: 'flex', justifyContent: 'center', gap: '10px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                        <button
                            className="secondary-btn"
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            style={{ opacity: currentPage === 1 ? 0.5 : 1 }}
                        >
                            Previous
                        </button>
                        <span style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>
                            Page {currentPage} of {totalPages}
                        </span>
                        <button
                            className="secondary-btn"
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                            style={{ opacity: currentPage === totalPages ? 0.5 : 1 }}
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>

            <style>{`
                .date-input {
                    background: var(--bg-input);
                    border: 1px solid var(--border-color);
                    padding: 8px;
                    border-radius: 6px;
                    color: var(--text-main);
                    outline: none;
                }
                .date-input:focus {
                    border-color: var(--primary);
                }
                .custom-table th {
                    color: var(--text-muted);
                    font-weight: 600;
                    user-select: none;
                }
                .custom-table th:hover {
                    color: var(--text-main);
                    background: rgba(128,128,128,0.1);
                }
                .custom-table td {
                    color: var(--text-main);
                }
                .secondary-btn {
                    background: var(--bg-input);
                    color: var(--text-main);
                    border: 1px solid var(--border-color);
                    padding: 8px 16px;
                    border-radius: 6px;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .secondary-btn:hover:not(:disabled) {
                    background: var(--border-color);
                }
            `}</style>
        </div>
    );
};

export default AdminHistory;
