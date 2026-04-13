import React, { useState, useEffect } from 'react';
import { useAdminApi } from '../../actions/adminApi';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select";
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
    
const AddProduct = () => {
    const [categories, setCategories] = useState([]);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        ingredients: [''],
        mrp: '',
        sellingPrice: '',
        category: '',
        productImages: [],
        backgroundImage: null
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { getCategories, addProduct } = useAdminApi();

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const data = await getCategories();
            setCategories(data);
        } catch (err) {
            setError('Failed to fetch categories');
        }
    };

    const handleChange = (e) => {
        
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };


    const handleIngredientChange = (index, value) => {
        const newIngredients = [...formData.ingredients];
        newIngredients[index] = value;
        setFormData(prev => ({
            ...prev,
            ingredients: newIngredients
        }));
    };

    const addIngredientField = () => {
        setFormData(prev => ({
            ...prev,
            ingredients: [...prev.ingredients, '']
        }));
    };

    const removeIngredientField = (index) => {
        const newIngredients = formData.ingredients.filter((_, i) => i !== index);
        setFormData(prev => ({
            ...prev,
            ingredients: newIngredients
        }));
    };
    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);
        setFormData(prev => ({
            ...prev,
            productImages: files
        }));
    };

    const handleBackgroundImageChange = (e) => {
        setFormData(prev => ({
            ...prev,
            backgroundImage: e.target.files[0]
        }));
    };
    console.log(formData);
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsLoading(true);

        try {
            
            const formDataToSend = new FormData();
            
            
            Object.keys(formData).forEach(key => {
                if (key === 'ingredients') {
                    formDataToSend.append(key, JSON.stringify(formData[key]));
                } else if (key === 'productImages') {
                    formData[key].forEach(file => {
                        formDataToSend.append('productImages', file);
                    });
                } else if (key === 'backgroundImage') {
                    formDataToSend.append('backgroundImage', formData[key]);
                } else {
                    formDataToSend.append(key, formData[key]);
                }
            });

            await addProduct(formDataToSend );
            setSuccess('Product added successfully!');
            
            setFormData({
                name: '',
                description: '',
                ingredients: [''],
                mrp: '',
                sellingPrice: '',
                category: '',
                productImages: [],
                backgroundImage: null
            });
        } catch (err) {
            setError(err.message || 'Failed to add product');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6">
            <h2 className="text-2xl font-bold mb-6">Add New Product</h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                            Product Name
                        </label>
                        <Input
                            type="text"
                            id="name"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        />
                    </div>

                    <div>
                        <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                            Category
                        </label>
                        <Select
                            id="category"
                            name="category"
                            placeholder="Select a category"
                            onValueChange={(value) => setFormData(prev => ({...prev,category:value}))}
                            required
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        >
                            <SelectTrigger className="w-[180px]">
                                <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                            <SelectContent>
                            {categories.map(category => (
                                <SelectItem key={category._id}  value={category._id} className='text-gray-700'>
                                    {category.name}
                                </SelectItem>
                            ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                        Description
                    </label>
                    <Textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        required
                        rows="3"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Ingredients
                    </label>
                    {formData.ingredients.map((ingredient, index) => (
                        <div key={index} className="flex gap-2 mb-2">
                            <Input
                                type="text"
                                value={ingredient}
                                onChange={(e) => handleIngredientChange(index, e.target.value)}
                                required
                                className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                placeholder="Enter ingredient"
                            />
                            {index > 0 && (
                                <button
                                    type="button"
                                    onClick={() => removeIngredientField(index)}
                                    className="px-3 py-2 text-red-600 hover:text-red-800"
                                >
                                    Remove
                                </button>
                            )}
                        </div>
                    ))}
                    <button
                        type="button"
                        onClick={addIngredientField}
                        className="mt-2 text-sm text-indigo-600 hover:text-indigo-800"
                    >
                        + Add Ingredient
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="mrp" className="block text-sm font-medium text-gray-700">
                            MRP
                        </label>
                        <Input
                            type="number"
                            id="mrp"
                            name="mrp"
                            value={formData.mrp}
                            onChange={handleChange}
                            required
                            min="0"
                            step="0.01"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        />
                    </div>

                    <div>
                        <label htmlFor="sellingPrice" className="block text-sm font-medium text-gray-700">
                            Selling Price
                        </label>
                        <Input
                            type="number"
                            id="sellingPrice"
                            name="sellingPrice"
                            value={formData.sellingPrice}
                            onChange={handleChange}
                            required
                            min="0"
                            step="0.01"
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">
                        Product Images (3 images)
                    </label>
                    <Input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageChange}
                        required
                        className="mt-1 block w-full"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">
                        Background Image
                    </label>
                    <Input
                        type="file"
                        accept="image/*"
                        onChange={handleBackgroundImageChange}
                        required
                        className="mt-1 block w-full"
                    />
                </div>

                {error && (
                    <div className="text-red-500 text-sm">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="text-green-500 text-sm">
                        {success}
                    </div>
                )}

                <Button
                    type="submit"
                    disabled={isLoading}
                    className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white ${
                        isLoading ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'
                    } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500`}
                >
                    {isLoading ? 'Adding...' : 'Add Product'}
                </Button>
            </form>
        </div>
    );
};

export default AddProduct; 