import axios from "axios";

import api from "./axiosConfig"

export const useUserApi = () => {
    const getProducts = async () => {
        try {
            const response = await api.get(
                `/api/products`
            );
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to fetch products');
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
    const getProductByName = async (name) => {
        try {
            const response = await api.get(
                `/api/products/name/${name}`
            );

            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to fetch product');
        }
    };

    const getRelatedProducts = async (categoryId, excludeId) => {
        try {
            const response = await api.get(
                `/api/products/related/${categoryId}?excludeId=${excludeId}`
            );
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to fetch related products');
        }
    };

    const createOrder = async (items, coupon) => {
        console.log(items, coupon);
        try {
            const response = await api.post(`/api/users/createOrder`, {
                items,
                coupon
            });
            return response.data
        } catch (err) {
            console.log(err)
            throw new Error(err.response?.data?.message || "Order failed")
        }
    };

    const checkOrder = async (orderId) => {
        try {
            const response = await api.get(`/api/users/checkOrder/${orderId}`);
            return response.data;
        } catch (err) {
            throw new Error("Order Not Found")
        }
    }

    const proceedToPay = async (orderId, address) => {
        console.log(orderId, address);
        try {
            const response = await api.post(`/api/users/proceedToPay/${orderId}`, {
                address
            });
            return response.data;
        } catch (err) {
            console.log(err.response.data.message);
            throw new Error(err.response?.data?.message || "Payment Failed")
        }
    }
    const paymentSuccess = async (razorpayResponse, orderId) => {
        try {
            const response = await api.post(`/api/users/paymentSuccess/${orderId}`, {
                razorpayResponse
            });
            return response.data;
        } catch (err) {
            throw new Error("Something went terribly wrong. Sorry for the inconvenience.");
        }
    }

    const getAddress = async (phone) => {
        try {
            const response = await api.get(`/api/users/getAddress/${phone}`);
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || "Address Not Found")
        }
    }
    const validateCoupon = async (couponCode) => {
        console.log(couponCode);
        try {
            const response = await api.get(`/api/users/coupon/validate/${couponCode}`);
            console.log(response.data);
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || "Invalid Coupon")
        }
    }
    const getTopProducts = async () => {
        try {
            const response = await api.get(`/api/users/get-top-products`,);
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || 'Failed to fetch Top Products.');
        }
    }

    const checkInStock = async (kart) => {
        try {
            const response = await api.post('/api/users/check-in-stock', { kart });
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.message || "error")
        }
    }




    return {
        getProducts,
        getProductById,
        getRelatedProducts,
        validateCoupon,
        getTopProducts,
        checkInStock,
        getProductByName,

        //order related
        createOrder,

        checkOrder,

        proceedToPay,

        paymentSuccess,

        getAddress,


    };
};
