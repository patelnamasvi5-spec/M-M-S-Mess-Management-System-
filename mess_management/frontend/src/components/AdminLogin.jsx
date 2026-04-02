import React from 'react';
import Login from './Login';

const AdminLogin = ({ setAuth }) => {
    return <Login setAuth={setAuth} isAdmin={true} />;
};

export default AdminLogin;
