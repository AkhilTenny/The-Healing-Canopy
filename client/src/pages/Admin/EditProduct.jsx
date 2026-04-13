import React, { useEffect,useState } from 'react'
import { useParams,useNavigate } from 'react-router-dom';
import { useAdminApi } from '../../actions/adminApi';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

function EditProduct() {
  const API_BASE_URL = import.meta.env.VITE_API_URL;
  const { getProductById,updateProduct,deleteProduct,changeStock } = useAdminApi();
  const navigate = useNavigate();
  const { id } = useParams();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [buttonLoading,setButtonLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [product, setProduct] = useState(null);
  
  useEffect(() => {
    fetchProduct();
  }, []);


  const fetchProduct = async () => {
    try{
      const data = await getProductById(id);
      setProduct(data);
      

    }catch(err){
      setError(err.message);
    }finally{
      setIsLoading(false);
    }
  }

  async function changeStockStatus(){
    setButtonLoading(true);
    try{
        const stock = product.stock

        const data = await changeStock(product.productId,!stock);  
        setProduct(data);
    }catch(err){
      console.log(err);
      setError(err)
    }finally{
      setButtonLoading(false);
    }
    

  }

  function formatDate(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString(); // Uses system's local format
  }

  const handleImageChange = (e) =>{
    
    const imageField = e.target.name
    if(imageField === "images"){
      console.log("hai")
      const files = Array.from(e.target.files);
      setProduct({
        ...product,
        images : files  
      })
    }else if(imageField === "backgroundImage"){
      setProduct({
        ...product,
        backgroundImage : e.target.files[0]  
      })
    }
   
  }
  console.log(product)

  const handleDelete = async (id) =>{
    try{
      setIsLoading(true);
      await deleteProduct(id);
      setSuccess('Product deleted successfully!');
      navigate('/admin/edit-products');
    }catch(err){
      setError(err.message || "Failed to delete the product");
    }finally{
      setIsLoading(false);
    }
  }

  const handleSubmit = async (e) =>{
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try{
      
      const formDataToSend = new FormData();
            
            
      Object.keys(product).forEach(key => {
          if (key === 'ingredients') {
              formDataToSend.append(key, product[key]);
          } else if (key === 'images') {
            product[key].forEach(file => {
                  formDataToSend.append('images', file);
              });
          } else if (key === 'backgroundImage') {
              formDataToSend.append('backgroundImage', product[key]);
          } else if(key === 'category'){
            formDataToSend.append('category', product[key].name);
          }
          else {
              formDataToSend.append(key, product[key]);
          }
      });

      await updateProduct(formDataToSend,  id );
      setSuccess('Product updated successfully!');
            
    }catch(err){
      setError(err.message || "Failed to update the product")
    }finally{
      setIsLoading(false)
    }

  }



  const handleChange = (e) => {
    setProduct({
      ...product,
      [e.target.name]: e.target.value,
      updatedAt: new Date()
    });
  }
  return (
    <div className='flex flex-col gap-4 items-center justify-center'>
      <div className='flex justify-center items-center w-full'>
        <div className='flex  flex-col justify-between items-center'>
          <h1 className='text-3xl font-bold'>Edit Product</h1>
          <h1 className='text-gray-600 text-lg '>{product?.name}</h1>
        </div>
        
      </div>
      
        {
          isLoading ? (
            <div className='text-center items-center justify-center '>
              <div className='animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900 mx-auto'></div>
              <p className='mt-4 text-gray-600'>Loading product...</p>
            </div>
          ) : (
            <div className='flex flex-row gap-4 items-center justify-center w-full'>
              <div className='flex flex-col gap-1 items-center justify-center w-1/2'>
                <div className='flex flex-wrap gap-4 w-3/4 items-center justify-center'>
                  <h1 className='text-lg font-bold mt-4'>Background Image:</h1>
                  <img className='w-52' src={`/api/${product?.backgroundImage}`} alt="" />
                  <input
                                  type="file"
                                  name="backgroundImage"
                                  accept="image/*"
                                  onChange={(e) => handleImageChange(e)}
                                  required
                                  className="mt-1 block w-full"
                              />
                
              </div>
              <div className='flex flex-wrap gap-4 w-3/4 items-center justify-center'>
                <h1 className='text-lg font-bold mt-4'>Images:</h1>
                {
                  product?.images.map((image,index) => (
                    <img key={index} className='w-20 ' src={`/api/${image}`} alt={product?.name} />
                  ))
                }
                <input
                                type="file"
                                multiple
                                name="images"
                                accept="image/*"
                                onChange={(e) => handleImageChange(e)}
                                required
                                className="mt-1 block w-full"
                            />
                
              </div>
              <div className='flex flex-col gap-4 w-3/4'>
                <h1 className='text-lg mt-4'>Product ID: {product?.productId}</h1>
              </div>
              <div  className='w-3/4'>
                <h1 className='text-lg mt-4'> Category: {product?.category?.name}</h1>
              </div>
              
              <div className='w-3/4'>
                <h1 className='text-lg font-bold mt-4'>Product Name:</h1>
                  <input className='border-2 border-gray-300 rounded-md p-2 w-full' type="text" name='name' value={product?.name} onChange={(e) => handleChange(e)} />
              
              </div>
             
             <div className='w-3/4'>
             <h1 className='text-lg font-bold mt-4'>Product Description:</h1>
              <textarea className='border-2 border-gray-300 rounded-md p-2 w-full' type="text" name='description' value={product?.description} onChange={(e) => handleChange(e)} />
              
             </div>
              
              
              <div  className='w-3/4'>
                <h1 className='text-lg font-bold mt-4'>Ingredients:</h1>
                <input className='border-2 border-gray-300 rounded-md p-2 w-full' name='ingredients' type="text" value={product?.ingredients} onChange={(e) => handleChange(e)} />
              </div>
              <div  className='w-3/4 flex flex-row gap-4 items-center justify-center'>
                <h1 className='text-lg font-bold'>MRP:</h1>
                <input className='border-2 border-gray-300 rounded-md p-2 w-full' name='mrp' type="number" value={product?.mrp} onChange={(e) => handleChange(e)} />
              
                
                <h1 className='text-lg font-bold'>Selling Price:</h1>
                  <input className='border-2 border-gray-300 rounded-md p-2 w-full' name='sellingPrice' type="number" value={product?.sellingPrice} onChange={(e) => handleChange(e)} />
              </div>
              <div  className='w-full flex flex-row gap-4'>
                
                <h1 className='text-lg  mt-4'>createdAt: {formatDate(product?.createdAt)}</h1>
              
                
                <h1 className='text-lg  mt-4'>updatedAt: {formatDate(product?.updatedAt)}</h1>
              </div>
              
              
            </div>
            <div className='flex flex-col '>
              <button onClick={(e)=>{
                  handleSubmit(e)
                  }} 
                  className='bg-green-500 shadow-md hover:shadow-green-500/50 hover:bg-green-600 text-white mt-4 
                  font-bold px-4 py-2 rounded-md' 
                  >Update Product
                </button>

                {
                  product.stock?
                  (
                    <button
                    onClick={changeStockStatus}
                    className='bg-gray-500 shadow-md hover:shadow-gray-500/50 hover:bg-gray-600 text-white mt-4 
                  font-bold px-4 py-2 rounded-md' >
                      Make Out of Stock
                    </button>
                    ):(
                      <button
                      onClick={changeStockStatus}
                      className='bg-blue-500 shadow-md hover:shadow-blue-500/50 hover:bg-blue-600 text-white mt-4 
                           font-bold px-4 py-2 rounded-md'>
                        Make Available
                      </button>


                    )
                  
                }



                
                  <button className='bg-red-500 shadow-md hover:shadow-red-500/50 hover:bg-red-600 text-white mt-4 
                  font-bold px-4 py-2 rounded-md' 
                  >
                  <Dialog
                     className='bg-red-500 shadow-md hover:shadow-red-500/50 hover:bg-red-600 text-white mt-4 
                     font-bold px-4 py-2 rounded-md' 
                  >
                    <DialogTrigger>Delete Product</DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Are you absolutely sure?</DialogTitle>
                        <DialogDescription>
                          This action cannot be undone. This will permanently delete This Product
                          
                        </DialogDescription>
                        <div className='flex flex-row justify-between items-center'>                       
                          <DialogClose asChild>
                            <button className='bg-red-500 shadow-md hover:shadow-red-500/50 hover:bg-red-600 text-white mt-4 
                            font-bold px-4 py-2 rounded-md' 
                            > Cancel
                            </button>                        
                          </DialogClose>  
                          <button className='bg-green-500 shadow-md hover:shadow-green-500/50 hover:bg-green-600 text-white mt-4 
                          font-bold px-4 py-2 rounded-md' 
                          onClick={()=>{
                            handleDelete(product?._id)
                          }}
                          >Confirm</button> 

                        </div>
                      </DialogHeader>
                    </DialogContent>
                  </Dialog>
                  </button> 
                      {
                        (success) ? (
                          <div className='text-center'>
                            <p className='mt-4 text-green-600'>{success}</p>
                          </div>
                        ):
                        (error) ? (
                          <div className='text-center'>
                            <p className='mt-4 text-red-600'>{error}</p>
                          </div>
                        ) :
                        <div>
                          <h1>
                            {error}
                          </h1>
                        </div>
                      }

            </div>
             

            </div>  

            

          )
        }
       

    </div>
  )
}

export default EditProduct
