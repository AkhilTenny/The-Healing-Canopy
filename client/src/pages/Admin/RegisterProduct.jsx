import React, { useState } from 'react';
import { useNavigate } from "react-router-dom"
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAdminApi } from '@/actions/adminApi';
const RegisterProduct = () => {
    const { addProduct } = useAdminApi();
    const [name, setName] = useState('');
    const [quantities, setQuantities] = useState([{ quantity: '', price: '', mrp: '' }]);
    const [isLoading, setIsLoading] = useState(false);
    const [success, setSuccess] = useState('');

    const navigate = useNavigate();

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
        setIsLoading(true);
        setSuccess('');

        try {
            const formData = new FormData();
            formData.append('name', name);
            // Assuming quantities needs to be sent as a stringified JSON array
            formData.append('quantities', JSON.stringify(quantities));

            await addProduct(formData);

            setSuccess('Product registered successfully!');
            setName('');
            setQuantities([{ quantity: '', price: '', mrp: '' }]);
        } catch (error) {
            console.error('Error adding product:', error);
            // Add a simple error message to success or a new error state if preferred, 
            // but for now logging to console to keep it simple.
        } finally {
            setIsLoading(false);
        }
    };

    return (

        <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow mt-6 relative z-10">
            <button
                onClick={() => navigate('/admin/dashboard')}
                className="text-gray-500 hover:text-gray-700 mb-4 inline-flex items-center gap-1 text-sm font-medium transition-colors"
            >
                ← Back to Dashboard
            </button>
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Register Product Variations</h2>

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

                <Button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${isLoading ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'
                        } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500`}
                >
                    {isLoading ? 'Registering...' : 'Register Product'}
                </Button>
            </form>
        </div>
    );
};

export default RegisterProduct;
