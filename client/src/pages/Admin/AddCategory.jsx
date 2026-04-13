import React, { useState,useEffect } from 'react';
import { useNavigate,useLocation, replace } from 'react-router-dom';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAdminApi } from '@/actions/adminApi';
import { useToast } from '@/hooks/use-toast';




import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,DialogFooter
} from "@/components/ui/dialog"
import { toast } from 'sonner';


const AddCategory = () => {
    
    const { navigate } = useNavigate();
    const { toast } = useToast();
    const [formData, setFormData] = useState({
        name: '',
        key: '',
        CategoryImage: null
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [selectedCategory,setSelectedCategory] = useState({
        _id:null,
        name:null,
        key:null,
    })
    const [categories,setCategories] = useState([]);
    const { addCategory,getCategories,deleteCategory } = useAdminApi();
    const [deleteDialogOpen,setDeleteDialogOpen] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };


    const handleImageChange = (e) => {
        const file = e.target.files[0];
        setFormData(prev => ({
            ...prev,
            CategoryImage: file
        }));
    };

    const fetchCategories=async()=>{
                try{
                    const res = await getCategories();
                    setCategories(res)
                }catch(err){
                    setError(err.message || "failed to fetch categories")
                    throw new Error(err.message)
                }
            }

    console.log(categories);

    useEffect(()=>{
        fetchCategories();
    },[])

    const handleDelete = async()=>{
        try{
            const response = await deleteCategory(selectedCategory._id);
            toast({

                title: "Successfully Deleted category",
                description: response, 
                variant: "success",
            })
            setCategories(categories.filter(item=> item._id !== selectedCategory._id));
        }catch(err){
            
            toast({
                title: "Failed to delete category",
                description: err.message, 
                variant: "destructive",
            })
        }finally{
            setDeleteDialogOpen(false);
            navigate(location.pathname,{replace:true});
        }
    }


    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setIsLoading(true);

        try {
            await addCategory( formData);
            setSuccess('Category added successfully!');
            setFormData({ name: '', key: '' ,CategoryImage: null});

        } catch (err) {
            setError(err.message || 'Failed to add category');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-4">
            <div className='flex items-center gap-4  h-20 bg-white rounded-xl p-6 shadow-sm mb-4 '>
                    <h2 className='text-2xl font-fredoka text-gray-800'>Manage Categories</h2>
            </div>

            <div className='gap-4 mb-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3'>
                {categories.map((category)=>(
                    <div key={category._id} className="bg-white rounded-xl p-6 shadow-sm flex  justify-between">
                        <div className="flex flex-col font-sans gap-2">
                        <h2>Catgeroy: {category.name}</h2>
                        <p>Key: {category.key}</p>
                        </div>
                        <div className='flex items-center'>
                        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                            <DialogTrigger
                            onClick={()=>{
                                setSelectedCategory(category)
                            }}
                            className='bg-orivano-red font-bold text-white py-2 px-3 rounded-md'  >Delete</DialogTrigger>
                            <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Do you want to delete the category called <span className='text-orivano-red font-bold '>{selectedCategory.name}</span> ?</DialogTitle>
                                <DialogDescription>
                                This action cannot be undone. This will permanently delete the category.
                                </DialogDescription>
                                <DialogFooter>  
                                <Button variant="destructive" 
                                onClick={() => handleDelete(selectedCategory?._id)}
                                className='bg-orivano-red font-bold text-white mt-3'>Confirm</Button>
                                </DialogFooter>
                            </DialogHeader>
                            </DialogContent>
                        </Dialog>
                        </div>

                    </div>
                ))}
            </div>

            
            
            <div className="bg-white rounded-xl p-6 mt-4 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <h2 className="text-2xl font-fredoka text-gray-800">Add New Category</h2>
                </div>

                <div className="space-y-6">
                    {/* Category key section */}
                    <form onSubmit={handleSubmit}>
                        <div className="space-y-2">
                    
                    <Label htmlFor="key">Category Key</Label>
                    <div className="flex items-center gap-2">
                        <Input
                        id="key"
                        name="key"
                        type="number"
                        placeholder="Enter Category Key "
                        // value={formData.categoryKey}
                        onChange={handleChange}
                        className="flex-1"
                        />
                    </div>
                    </div>

                    {/* category Name section */}
                    <div className="space-y-2">
                    <Label htmlFor="name">Category Name</Label>
                    <div className="flex items-center gap-2">
                        <Input
                        id="name"
                        name="name"
                        type="text"
                        placeholder="Enter category name"
                        // value={formData.discountPercentage}
                        onChange={handleChange}
                        className="flex-1"
                        />
                    </div>
                    </div>

                    <div className="space-y-2">
                    <Label htmlFor="image">Category Image</Label>
                    <div className="flex items-center gap-2">
                        <Input
                        type="file"
                        accept="image/*"
                        id="image"
                        name="CategoryImage"
                        placeholder="Enter discount percentage"
                        // value={formData.discountPercentage}
                        onChange={(e)=>{
                            handleImageChange(e)
                        }}
                        className="flex-1"
                        />
                    </div>
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end">
                    <Button 
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className="bg-orivano-red mt-4 text-xl font-bold hover:bg-orivano-red/90"
                    >
                        {isLoading ? "Adding..." : 'Add Category'}
                    </Button>
                    {error && <p className="text-red-500  py-3 px-4 font-semibold rounded-md w-full bg-yellow-300 text-center text-sm mb-2">&#9888; {error}</p>}

                    </div>
                    </form>
                    
                </div>
                </div>
        </div>
    );
};

export default AddCategory; 