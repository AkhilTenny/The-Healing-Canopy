import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAdminApi } from '@/actions/adminApi';

const EditProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { getProductById, updateProduct } = useAdminApi();

    const [name, setName] = useState('');
    const [quantities, setQuantities] = useState([{ quantity: '', price: '', mrp: '' }]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    // Fetch product details on mount
    useEffect(() => {
        const fetchProduct = async () => {
            setIsLoading(true);
            setError('');
            try {
                const product = await getProductById(id);
                setName(product.name || '');

                // Parse quantity data
                let parsedQuantities = [];
                if (product.quantity) {
                    if (typeof product.quantity === 'string') {
                        try {
                            parsedQuantities = JSON.parse(product.quantity);
                        } catch {
                            parsedQuantities = [];
                        }
                    } else if (Array.isArray(product.quantity)) {
                        parsedQuantities = product.quantity.map((q) => {
                            if (typeof q === 'string') {
                                try { return JSON.parse(q); } catch { return q; }
                            }
                            return q;
                        });
                        // Flatten if nested
                        if (parsedQuantities.length === 1 && Array.isArray(parsedQuantities[0])) {
                            parsedQuantities = parsedQuantities[0];
                        }
                    }
                }

                if (Array.isArray(parsedQuantities) && parsedQuantities.length > 0) {
                    setQuantities(
                        parsedQuantities.map((q) => ({
                            quantity: q.quantity || q.name || '',
                            price: q.price ?? '',
                            mrp: q.mrp ?? '',
                        }))
                    );
                } else {
                    setQuantities([{ quantity: '', price: '', mrp: '' }]);
                }
            } catch (err) {
                setError(err.message || 'Failed to fetch product details');
            } finally {
                setIsLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const handleAddQuantity = () => {
        setQuantities([...quantities, { quantity: '', price: '', mrp: '' }]);
    };

    const handleRemoveQuantity = (index) => {
        const newQuantities = quantities.filter((_, i) => i !== index);
        setQuantities(newQuantities);
    };

    const handleQuantityChange = (index, field, value) => {
        const newQuantities = [...quantities];
        newQuantities[index][field] = value;
        setQuantities(newQuantities);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        setSuccess('');
        setError('');

        try {
            const formData = new FormData();
            formData.append('name', name);
            formData.append('quantities', JSON.stringify(quantities));

            await updateProduct(formData, id);

            setSuccess('Product updated successfully!');
        } catch (err) {
            setError(err.message || 'Failed to update product');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                    <p className="text-gray-500 font-medium">Loading product...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow mt-6 relative z-10">
            {/* Back button */}
            <button
                onClick={() => navigate('/admin/edit-products')}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-indigo-600 mb-4 transition-colors"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Products
            </button>

            <h2 className="text-2xl font-bold mb-6 text-gray-800">Edit Product</h2>

            {/* Error */}
            {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm font-medium">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6 relative z-20">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                        Product Name
                    </label>
                    <Input
                        type="text"
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 bg-white text-black"
                        placeholder="e.g. Premium CBD Oil"
                    />
                </div>

                <div>
                    <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-medium text-gray-700">
                            Quantities and Prices
                        </label>
                        <button
                            type="button"
                            onClick={handleAddQuantity}
                            className="text-sm text-indigo-600 hover:text-indigo-800 flex items-center gap-1 font-medium bg-indigo-50 px-3 py-1 rounded-md"
                        >
                            + Add Quantity Option
                        </button>
                    </div>

                    <div className="space-y-3">
                        {quantities.map((item, index) => (
                            <div key={index} className="flex gap-4 items-start bg-gray-50 p-4 rounded-md border border-gray-200">
                                <div className="flex-1">
                                    <label className="block text-xs text-gray-700 font-semibold mb-1">Quantity (e.g. 10ml, 1kg)</label>
                                    <Input
                                        type="text"
                                        value={item.quantity}
                                        onChange={(e) => handleQuantityChange(index, 'quantity', e.target.value)}
                                        required
                                        placeholder="Quantity"
                                        className="w-full bg-white text-black border-gray-300"
                                    />
                                </div>
                                <div className="flex-1">
                                    <label className="block text-xs text-gray-700 font-semibold mb-1">MRP</label>
                                    <Input
                                        type="number"
                                        value={item.mrp}
                                        onChange={(e) => handleQuantityChange(index, 'mrp', e.target.value)}
                                        required
                                        min="0"
                                        step="0.01"
                                        placeholder="Original MRP"
                                        className="w-full bg-white text-black border-gray-300"
                                    />
                                </div>
                                <div className="flex-1">
                                    <label className="block text-xs text-gray-700 font-semibold mb-1">Selling Price</label>
                                    <Input
                                        type="number"
                                        value={item.price}
                                        onChange={(e) => handleQuantityChange(index, 'price', e.target.value)}
                                        required
                                        min="0"
                                        step="0.01"
                                        placeholder="Selling price"
                                        className="w-full bg-white text-black border-gray-300"
                                    />
                                </div>
                                {quantities.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveQuantity(index)}
                                        className="mt-6 px-3 py-2 text-red-600 hover:text-red-800 bg-red-100 rounded-md transition-colors font-medium border border-red-200"
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {success && (
                    <div className="text-green-700 font-medium bg-green-100 p-3 rounded-md border border-green-200">
                        {success}
                    </div>
                )}

                <div className="flex gap-3">
                    <Button
                        type="submit"
                        disabled={isSaving}
                        className={`flex-1 flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                            isSaving ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'
                        } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500`}
                    >
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                    <Button
                        type="button"
                        onClick={() => navigate('/admin/edit-products')}
                        className="px-6 py-3 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                    >
                        Cancel
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default EditProduct;
