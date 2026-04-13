import React, { useState, useEffect } from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Percent, Tag } from 'lucide-react';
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



function AddCoupon() {
  const [formData, setFormData] = useState({
    couponName: '',
    discountPercentage: ''
  });
  const [coupons, setCoupons] = useState([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCoupon,setSelectedCoupon] = useState({
    _id:null,
    couponName:null,
    discountPercentage:0,
    usedBy:[]
  });

  const [loading, setLoading] = useState(false);
  const { addCoupon, getCoupons,deleteCoupon } = useAdminApi();
  const { toast } = useToast();
  const handleInputChange = (e) => {
 
    const { name, value } = e.target;    
    // For discount percentage, ensure it's a number between 0 and 100
    if (name === 'discountPercentage') {
      const numValue = parseFloat(value);
      if (numValue > 100) {
        toast({
          title: "Error",
          description: "Discount cannot be more than 100%",
        })
        return;
      }
      if (numValue < 0) {
        toast({
          title: "Error",
          description: "Discount cannot be negative",
        })
        return;
      }
    }

    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  useEffect(() => {
    const fetchCoupons = async () => {
      const response = await getCoupons();
      setCoupons(response);
    }
    fetchCoupons();
  }, []);

  const handleSubmit = async () => {
    try {
      setLoading(true);
      
      // Validate form data
      if (!formData.couponName.trim()) {
        toast({
          title: "Error",
          description: "Please enter a coupon name",
        })
        return;
      }

      if (!formData.discountPercentage) {
        toast({
          title: "Error",
          description: "Please enter a discount percentage",
        })
        return;
      }

      const response = await addCoupon(formData);
      toast({
        title: "Successfully Added coupon",
        description: "Coupon added successfully!", 
        variant: "success",
      })

      setCoupons([...coupons,response]);


      setFormData({
        couponName: '',
        discountPercentage: ''
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || 'Failed to add coupon',
        variant: "destructive",
      })
    } finally {
      setLoading(false);
    }
  };


  const handleDelete = async () => {
    const id = selectedCoupon._id;
    try {
      setLoading(true);
      const response = await deleteCoupon(id);
  
      toast({
        title: "Successfully Deleted coupon",
        description: "Coupon deleted successfully!", 
        variant: "success",
      })
      setCoupons(coupons.filter(coupon => coupon._id !== id));
    } catch (error) {
      toast({
        title: "Error",
        description: error.message || 'Failed to delete coupon',
        variant: "destructive",
      })
    }finally{
      setDeleteDialogOpen(false);
      setLoading(false);
    }
  }



  return (


    
    <div className="container mx-auto px-4 py-4">
      <div className='flex items-center gap-4  h-20 bg-white rounded-xl p-6 shadow-sm mb-4'>
        <Tag className="w-8 h-8 text-orivano-red" />
        <h2 className='text-2xl font-fredoka text-gray-800'>Manage Coupons</h2>
      </div>
      <div className="gap-4 mb-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {coupons.map((coupon) => (
          <div key={coupon._id} className="bg-white rounded-xl p-6 shadow-sm flex  justify-between">
            <div className="flex flex-col font-sans gap-2">
            <h2>Coupon: {coupon.couponName}</h2>
            <p>Discount: {coupon.discountPercentage}%</p>
            <p>Used By: {coupon.usedBy.length} users</p>
            </div>
            <div className='flex items-center'>
              <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogTrigger
                  onClick={()=>{
                    setSelectedCoupon(coupon)
                  }}
                 className='bg-orivano-red font-bold text-white py-2 px-3 rounded-md'  >Delete</DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Do you want to delete the coupon called <span className='text-orivano-red font-bold '>{selectedCoupon.couponName}</span> ?</DialogTitle>
                    <DialogDescription>
                      This action cannot be undone. This will permanently delete the coupon.
                    </DialogDescription>
                    <DialogFooter>  
                      <Button variant="destructive" 
                      onClick={() => handleDelete(coupon?._id)}
                      className='bg-orivano-red font-bold text-white mt-3'>Confirm</Button>
                    </DialogFooter>
                  </DialogHeader>
                </DialogContent>
              </Dialog>
            </div>

          </div>
          
        ))}
      </div>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <Tag className="w-8 h-8 text-orivano-red" />
            <h2 className="text-2xl font-fredoka text-gray-800">Add New Coupon</h2>
          </div>

          <div className="space-y-6">
            {/* Coupon Name */}
            <div className="space-y-2">
              <Label htmlFor="couponName">Coupon Name</Label>
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-gray-400" />
                <Input
                  id="couponName"
                  name="couponName"
                  type="text"
                  placeholder="Enter coupon name"
                  value={formData.couponName}
                  onChange={handleInputChange}
                  className="flex-1"
                />
              </div>
            </div>

            {/* Discount Percentage */}
            <div className="space-y-2">
              <Label htmlFor="discountPercentage">Discount Percentage</Label>
              <div className="flex items-center gap-2">
                <Percent className="w-4 h-4 text-gray-400" />
                <Input
                  id="discountPercentage"
                  name="discountPercentage"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Enter discount percentage"
                  value={formData.discountPercentage}
                  onChange={handleInputChange}
                  className="flex-1"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end">
              <Button 
                onClick={handleSubmit}
                disabled={loading}
                className="bg-orivano-red text-xl font-bold hover:bg-orivano-red/90"
              >
                {loading ? "Adding..." : 'Add Coupon'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddCoupon;
