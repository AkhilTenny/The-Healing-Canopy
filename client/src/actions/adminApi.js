import axios from "axios";
import { useAdminToken } from "../context/TokenContext";

import api from "./axiosConfig"


export const useAdminApi = () => {
    const { adminToken } = useAdminToken();

    const headers = {
        'Authorization': `Bearer ${adminToken}`
    }

    const adminLogin = async (username, password) => {
        try {
            const response = await api.post(`/api/admin/login`, {
                username,
                password
            });
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'An error occurred during login' };
        }
    };

    const getAdminProfile = async () => {
        try {
            const response = await api.get(
                `/api/admin/profile`,
                { headers }
            );
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Failed to fetch admin profile' };
        }
    };



    const checkAdminToken = async () => {
        try {
            const response = await api.get(
                "api/admin/check-admin-token",
                { headers }
            )
            return response.data;
        } catch (err) {
            throw new Error(err.response.data.message || "No valid admin token found");
        }
    }

    const getCategories = async () => {
        try {
            const response = await api.get(
                `/api/admin/categories`,
                { headers }
            );
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to fetch categories');
        }
    };

    const getProductById = async (id) => {
        try {
            const response = await api.get(
                `/api/products/${id}`
            );
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to fetch product');
        }
    };

    const changeStock = async (productId, status) => {
        try {
            const response = await api.post(
                `/api/admin/change-stock-status/${productId}`,
                { status: status },
                { headers }
            );
            return response.data.product;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to change Status of the product');
        }
    }

    const addCategory = async (categoryData) => {
        try {
            const response = await api.post(
                `/api/admin/categories`,
                categoryData,
                {
                    headers: {
                        ...headers,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to add category');
        }
    };

    const deleteCategory = async (id) => {
        try {
            const response = await api.delete(
                `/api/admin/categories/${id}`,
                { headers }
            )
            return response.data.message;
        } catch (err) {
            throw new Error(err.response?.data?.message || "Failed to delete category")
        }
    }

    const addProduct = async (formData) => {
        try {
            const response = await api.post(
                `/api/admin/products`,
                formData,
                {
                    headers: {
                        ...headers,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to add product');
        }
    };

    const updateProduct = async (formData, id) => {

        try {
            const response = await api.post(
                `/api/admin/edit-product/${id}`,
                formData,
                {
                    headers: {
                        ...headers,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to update product');
        }
    };

    const getAllProducts = async () => {
        try {
            const response = await api.get(
                `/api/admin/products/all-products`,
                { headers });
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to fetch products.');
        }
    };

    const setTopProducts = async (topProducts) => {
        try {
            const response = await api.post(
                `/api/admin/set-top-products`,
                topProducts,
                { headers },

            );
            return response.data;

        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to set Top Products, Sorry.');
        }
    }

    const getTopProducts = async () => {
        try {
            const response = await api.get(`/api/admin/get-top-products`, { headers });
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to fetch Top Products.');
        }
    }

    const deleteProduct = async (id) => {
        console.log("id", id)
        try {
            const response = await api.delete(`/api/admin/delete-product/${id}`, { headers });
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to delete product.');
        }
    }

    const getOrdersByStatus = async (status) => {
        try {
            const response = await api.get(
                `/api/admin/orders/${status}`,
                { headers }
            );
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to fetch orders');
        }
    };

    const getOrdersByStatusAndTime = async (status) => {
        try {
            const response = await api.get(
                `/api/admin/orders/time/${status}`,
                { headers }
            );
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to fetch orders');
        }
    }

    const addCoupon = async (couponData) => {
        try {
            const response = await api.post(`/api/admin/coupon`, couponData, { headers });
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to add coupon');
        }
    };

    const getCoupons = async () => {
        try {
            const response = await api.get(`/api/admin/coupon`, { headers });
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to fetch coupons');
        }
    };
    const deleteCoupon = async (id) => {
        try {
            const response = await api.delete(`/api/admin/coupon/${id}`, { headers });
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to delete coupon');
        }
    };

    const sentOrderConfirmationEmail = async (orderId) => {
        try {
            const response = await api.get(`/api/admin/confirm-email/${orderId}`, { headers });
            return response.data;
        } catch (err) {
            throw new Error(err.message || "failed to sent confirmation email to user")
        }
    }

    const fastTwoApiWalletBallance = async () => {
        try {
            const response = await api.get(`/api/admin/fast-two-api-wallet-ballance`, { headers });
            return { ballance: response.data.ballance, smsCount: response.data.sms_count };
        } catch (err) {
            throw new Error(err.message || "failed to fetch wallet ballance")
        }
    }

    const changeOrderStatus = async (orderId, status) => {
        try {
            const response = await api.put(`/api/admin/order/change-status/${orderId}`, { status: status }, { headers });
            return { message: response.data.message, success: response.data.success };
        } catch (err) {
            throw new Error(err.message || "failed to update order status in the server")
        }
    }

    const getUserAnalytics = async () => {
        try {
            const response = await api.get(`/api/admin/user-analytics`, { headers });
            return response.data;
        } catch (err) {
            throw new Error(err.message || "failed to fetch user analytics")
        }
    }



    return {
        addCategory,
        getCategories,
        deleteCategory,
        addProduct,
        adminLogin,
        getAdminProfile,
        getAllProducts,
        getProductById,
        updateProduct,
        setTopProducts,
        getTopProducts,
        deleteProduct,
        getOrdersByStatus,
        getOrdersByStatusAndTime,
        addCoupon,
        getCoupons,
        deleteCoupon,
        sentOrderConfirmationEmail,
        fastTwoApiWalletBallance,
        changeOrderStatus,
        changeStock,
        checkAdminToken,
        getUserAnalytics
    };
};

