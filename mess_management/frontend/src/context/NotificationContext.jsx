import React, { createContext, useContext, useState } from 'react';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
    const [config, setConfig] = useState({
        isOpen: false,
        title: '',
        message: '',
        type: 'alert', // 'alert' or 'confirm'
        status: 'info', // 'info', 'success', 'warning', 'error'
        onConfirm: null,
        onCancel: null
    });

    const showNotify = (message, options = {}) => {
        return new Promise((resolve) => {
            setConfig({
                isOpen: true,
                title: options.title || (options.type === 'confirm' ? 'Confirm Action' : 'Notification'),
                message,
                type: options.type || 'alert',
                status: options.status || 'info',
                onConfirm: () => {
                    setConfig(prev => ({ ...prev, isOpen: false }));
                    if (options.onConfirm) options.onConfirm();
                    resolve(true);
                },
                onCancel: () => {
                    setConfig(prev => ({ ...prev, isOpen: false }));
                    if (options.onCancel) options.onCancel();
                    resolve(false);
                }
            });
        });
    };

    return (
        <NotificationContext.Provider value={{ showNotify }}>
            {children}
            {config.isOpen && (
                <div className="global-notification-overlay">
                    <div className="global-notification-modal glass-modal">
                        <div className={`notification-icon ${config.status}`}>
                            {config.status === 'success' && '✅'}
                            {config.status === 'error' && '❌'}
                            {config.status === 'warning' && '⚠️'}
                            {config.status === 'info' && 'ℹ️'}
                        </div>
                        <h3>{config.title}</h3>
                        <p>{config.message}</p>
                        <div className="notification-actions">
                            {config.type === 'confirm' && (
                                <button className="notif-btn secondary-notif" onClick={config.onCancel}>Cancel</button>
                            )}
                            <button className={`notif-btn primary-notif ${config.status}`} onClick={config.onConfirm}>OK</button>
                        </div>
                    </div>
                    <style>{`
                        .global-notification-overlay {
                            position: fixed;
                            top: 0;
                            left: 0;
                            width: 100%;
                            height: 100%;
                            background: rgba(15, 23, 42, 0.4);
                            backdrop-filter: blur(12px);
                            -webkit-backdrop-filter: blur(12px);
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            z-index: 9999;
                        }
                        .glass-modal {
                            background: rgba(30, 41, 59, 0.7);
                            backdrop-filter: blur(20px);
                            -webkit-backdrop-filter: blur(20px);
                            border: 1px solid rgba(255, 255, 255, 0.15);
                            padding: 2.5rem;
                            border-radius: 32px;
                            max-width: 420px;
                            width: 90%;
                            text-align: center;
                            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.8),
                                        inset 0 0 20px rgba(255, 255, 255, 0.05);
                            animation: glassNotifAppear 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
                        }
                        @keyframes glassNotifAppear {
                            from { transform: scale(0.9); opacity: 0; }
                            to { transform: scale(1); opacity: 1; }
                        }
                        .notification-icon { font-size: 3.5rem; margin-bottom: 1.2rem; filter: drop-shadow(0 0 10px rgba(255,255,255,0.1)); }
                        .glass-modal h3 { color: white; margin-bottom: 0.8rem; font-size: 1.6rem; font-weight: 800; letter-spacing: -0.5px; }
                        .glass-modal p { color: #cbd5e1; margin-bottom: 2.2rem; line-height: 1.6; font-size: 1.05rem; }
                        .notification-actions { display: flex; gap: 1rem; }
                        .notif-btn { 
                            flex: 1; 
                            padding: 14px; 
                            border-radius: 16px; 
                            font-weight: 700; 
                            cursor: pointer; 
                            transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                            border: none;
                            text-transform: uppercase;
                            letter-spacing: 1px;
                            font-size: 0.85rem;
                        }
                        .secondary-notif { background: rgba(255,255,255,0.1); color: white; }
                        .secondary-notif:hover { background: rgba(255,255,255,0.2); transform: translateY(-2px); }
                        .primary-notif.success { background: linear-gradient(135deg, #22c55e, #16a34a); color: white; box-shadow: 0 10px 15px -3px rgba(34, 197, 94, 0.3); }
                        .primary-notif.error { background: linear-gradient(135deg, #ef4444, #dc2626); color: white; box-shadow: 0 10px 15px -3px rgba(239, 68, 68, 0.3); }
                        .primary-notif.warning { background: linear-gradient(135deg, #f59e0b, #d97706); color: white; box-shadow: 0 10px 15px -3px rgba(245, 158, 11, 0.3); }
                        .primary-notif.info { background: linear-gradient(135deg, #3b82f6, #2563eb); color: white; box-shadow: 0 10px 15px -3px rgba(59, 130, 246, 0.3); }
                        .primary-notif:hover { filter: brightness(1.2); transform: translateY(-3px); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2); }
                        .primary-notif:active { transform: translateY(-1px); }
                    `}</style>
                </div>
            )}
        </NotificationContext.Provider>
    );
};

export const useNotify = () => useContext(NotificationContext);
