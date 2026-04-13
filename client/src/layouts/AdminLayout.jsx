import React, { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAdminToken } from '../context/TokenContext';

const AdminLayout = () => {
    const { adminToken } = useAdminToken();
    const location = useLocation();

    // Check if admin token exists in localStorage
    const isAuthenticated = localStorage.getItem('adminToken') !== null;

    // If not authenticated, redirect to login
    if (!isAuthenticated) {
        return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }

    return (
        <div className="min-h-screen bg-gray-100">
           
            <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminLayout; 