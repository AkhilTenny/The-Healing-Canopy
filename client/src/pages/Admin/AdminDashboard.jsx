import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminToken } from '../../context/TokenContext';
import { useAdminApi } from '../../actions/adminApi.js';
import FastTwoApiBallanceButton from '../../components/admin/FastTwoApiBallanceButton';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const { setAdminToken } = useAdminToken();
    const { getOrdersByStatus } = useAdminApi();
    const [numberOfNewOrders, setNumberOfNewOrders] = useState(0);

    const handleLogout = () => {
        setAdminToken(null);
        const newOrders = getOrdersByStatus("Confirmed");
        setNumberOfNewOrders(newOrders.length);
        console.log(numberOfNewOrders);
        localStorage.removeItem('adminToken');
        navigate('/admin/login');
    };

    const fetchNewOrders = async () => {
        try {
            const data = await getOrdersByStatus("Confirmed");
            setNumberOfNewOrders(data.length);
        } catch (err) {
            console.log(err);
        }
    }
    useEffect(() => {
        fetchNewOrders();
    }, [])

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 bg-gray-500 rounded-lg shadow-lg lg:px-8 py-12">
            <div className="text-center w-full flex flex-col items-center mb-12">
                <div className="text-[#F0C060] text-3xl md:text-4xl font-bold tracking-wide" style={{ fontFamily: "'Playfair Display', serif" }}>
                    The Healing Canopy
                </div>
                <h1 className="text-3xl font-bold text-gray-900 mt-4">Admin Dashboard</h1>
                <p className="mt-2 text-gray-600">Manage your store's content</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* <button
                    onClick={() => navigate('/admin/add-product')}
                    className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                >
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Add Product</h2>
                    <p className="text-gray-600">Add new products to your store</p>
                </button>

                <button
                    onClick={() => navigate('/admin/add-category')}
                    className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                >
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Add Category</h2>
                    <p className="text-gray-600">Create new product categories</p>
                </button>

                <button
                    onClick={() => navigate('/admin/manage-orders')}
                    className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                >
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Manage Orders</h2>
                    <p className="text-gray-600">View and manage customer orders</p>
                </button>
                <button
                    onClick={() => navigate('/admin/edit-products')}
                    className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                >
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Edit Products</h2>
                    <p className="text-gray-600">Edit the existing products in the store</p>
                </button>
                <button
                    onClick={() => navigate('/admin/top-products')}
                    className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                >
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Top Products</h2>
                    <p className="text-gray-600">Edit the Top products of your store</p>
                </button>
                <button
                    onClick={() => navigate('/admin/add-coupon')}
                    className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                >
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Add Coupon</h2>
                    <p className="text-gray-600">Add new coupons to your store</p>
                </button>
                <button
                    onClick={() => navigate('/admin/manage-orders-manually')}
                    className="p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                >
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Manage Order Manually</h2>
                    <p className="text-gray-600">Manage your store orders with excel sheets</p>
                </button> */}
                <button
                    onClick={() => navigate('/admin/register-product')}
                    className="p-6  hover:scale-105 hover:bg-gray-300  transition-transform duration-300 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                >
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Register Product</h2>
                    <p className="text-gray-600">Register products to your Store</p>
                </button>
                <button
                    onClick={() => navigate('/admin/edit-products')}
                    className="p-6 hover:scale-105 hover:bg-gray-300  transition-transform duration-300 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                >
                    <h2 className="text-xl hover:white font-bold text-gray-900 mb-2">Edit Product</h2>
                    <p className="text-gray-600">Edit products in your Store</p>
                </button>
                <button
                    onClick={() => navigate('/admin/manage-orders')}
                    className="p-6 hover:scale-105 hover:bg-gray-300  transition-transform duration-300 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                >
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Manage Orders {numberOfNewOrders > 0 ? <span className="text-white bg-red-600 ml-2 rounded-full px-2 py-1 text-sm">{numberOfNewOrders}</span> : ''}</h2>
                    <p className="text-gray-600">Manage your store orders</p>
                </button>
                <button
                    onClick={() => navigate('/admin/user-analytics')}
                    className="p-6 hover:scale-105 hover:bg-gray-300  transition-transform duration-300 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                >
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">User Analytics</h2>
                    <p className="text-gray-600">View your store's user analytics</p>
                </button>

                <FastTwoApiBallanceButton />

            </div>

            <div className="mt-8 text-center  flex justify-center">
                <button
                    onClick={handleLogout}
                    className="px-4 py-2   text-red-600 hover:text-red-800 font-bold text-xl bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200"
                >
                    Logout
                </button>
            </div>
        </div>
    );
};

export default AdminDashboard; 