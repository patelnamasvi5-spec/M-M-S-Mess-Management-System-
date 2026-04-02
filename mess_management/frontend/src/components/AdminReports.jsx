import React, { useState } from 'react';
import AdminStudents from './AdminStudents';
import AdminLeaves from './AdminLeaves';
import AdminFeedbacks from './AdminFeedbacks';
import AdminPayments from './AdminPayments';
import AdminAttendance from './AdminAttendance';
import AdminWellness from './AdminWellness';
import AdminHeadcount from './AdminHeadcount';

const AdminReports = () => {
    const [activeTab, setActiveTab] = useState('students');

    const tabs = [
        { id: 'students', label: 'Students', icon: '👥' },
        { id: 'leaves', label: 'Leaves', icon: '🚪' },
        { id: 'feedbacks', label: 'Feedbacks', icon: '💬' },
        { id: 'payments', label: 'Payments', icon: '💰' },
        { id: 'attendance', label: 'Attendance', icon: '✅' },
        { id: 'headcount', label: 'Headcount & History', icon: '📊' },
        { id: 'wellness', label: 'Wellness & Voting', icon: '🛡️' },
    ];

    return (
        <div className="dashboard-content dashboard-bg">
            <div className="dashboard-header">
                <div>
                    <h2 className="page-title">System Reports</h2>
                    <div className="welcome-text">Comprehensive overview of all system data</div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div className="report-tabs-container">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        className={`report-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                        onClick={() => setActiveTab(tab.id)}
                    >
                        <span className="tab-icon">{tab.icon}</span>
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="tab-content animate-fade-in" style={{ animationDuration: '0.4s' }}>
                {activeTab === 'students' && <AdminStudents />}
                {activeTab === 'leaves' && <AdminLeaves />}
                {activeTab === 'feedbacks' && <AdminFeedbacks />}
                {activeTab === 'payments' && <AdminPayments />}
                {activeTab === 'attendance' && <AdminAttendance />}
                {activeTab === 'headcount' && <AdminHeadcount />}
                {activeTab === 'wellness' && <AdminWellness />}
            </div>

            <style>{`
                .report-tabs-container {
                    display: flex;
                    gap: 12px;
                    padding: 8px;
                    margin-bottom: 2rem;
                    border-radius: 16px;
                    background: rgba(15, 23, 42, 0.6);
                    border: 1px solid rgba(255,255,255,0.05);
                    overflow-x: auto;
                    scrollbar-width: none; /* Firefox */
                }
                .report-tabs-container::-webkit-scrollbar {
                    display: none; /* Chrome/Safari */
                }
                .report-tab-btn {
                    flex: 1;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 10px;
                    background: transparent;
                    color: var(--text-muted);
                    border: 1px solid transparent;
                    padding: 14px 20px;
                    border-radius: 12px;
                    font-weight: 600;
                    white-space: nowrap;
                    cursor: pointer;
                    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    min-width: 140px;
                }
                .report-tab-btn:hover {
                    background: rgba(255,255,255,0.05);
                    color: white;
                    transform: translateY(-2px);
                }
                .report-tab-btn.active {
                    background: linear-gradient(135deg, rgba(56, 189, 248, 0.2), rgba(14, 165, 233, 0.2));
                    color: #38bdf8;
                    border: 1px solid rgba(56, 189, 248, 0.3);
                    box-shadow: 0 4px 12px rgba(56, 189, 248, 0.1);
                }
                .tab-icon { font-size: 1.2rem; }
                
                /* Reset internal dashboard-content padding when nested */
                .tab-content .dashboard-content {
                    padding: 0 !important;
                    min-height: auto !important;
                }
                .tab-content .dashboard-header {
                    display: none !important; /* Hide redundant titles */
                }
            `}</style>
        </div>
    );
};

export default AdminReports;
