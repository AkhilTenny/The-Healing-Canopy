  import React, { useEffect, useState } from 'react'
  import { useAdminApi } from '../../actions/adminApi';
  import { Link } from 'react-router-dom';
  const API_BASE_URL = import.meta.env.VITE_API_URL;


  function EditProducts() {
    const { getAllProducts } = useAdminApi();
    const [error, setError] = useState(false);
    const [success, setSuccess] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [products, setProducts] = useState([]);
    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const data = await getAllProducts();
            setProducts(data);
        } catch (err) {
            console.error('Error fetching products:', err);
            setError(err.message || 'Failed to fetch products');  
        } finally {
            setIsLoading(false);
        }
        
      }
      {console.log(products)}
      function formatDate(isoString) {
        const date = new Date(isoString);
        return date.toLocaleString(); // Uses system's local format
      }
    return (
      <div className="container mx-auto px-4 py-8">
        <div className='text-center mb-12'>
            <h1 className='text-3xl font-bold text-gray-900'>Edit Products</h1>
            <p className='mt-2 text-gray-600'>Edit the existing products in the store</p>
        </div>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>  
          {
            (isLoading) ? (
              <div className='text-center'>
                <div className='animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900 mx-auto'></div>
                <p className='mt-4 text-gray-600'>Loading products...</p>
              </div>
            ) : (error) ? (
              <div className='text-center'>
                <p className='mt-4 text-red-600'>{error}</p>
              </div>
            ) : (products.length === 0) ? (
              <div className='text-center'>
                <p className='text-red-300 text-2xl font-bold'>No products found</p>
              </div>
            ) : (products.length === 0 ) ? (
              <div className='text-center'>
                <p className='text-red-300 text-2xl font-bold'>No products found</p>
              </div>
            ) : (
              products.map((product,index) => (
                <Link key={index} to={`/admin/edit-product/${product.productId}`}>  
               
                  <div key={product.productID} className='bg-white shadow-md rounded-md p-4 hover:shadow-lg transition-shadow duration-200'>
                  
                    <div className='flex justify-between'>
                      <div >
                        <img src={`/api/${product.images[0]}`} alt={product.name} className='w-20 h-20 object-cover rounded-md' />
                      </div>
                      <div className='flex flex-col gap-1 ml-3'>
                        <h2 className='text-lg font-bold text-gray-900'>{product.name}</h2>
                        {/* <p className='text-gray-600'>{product.category.name}</p> */}
                        <p className='text-gray-600'>{product.stock}</p>
                        <p className='text-gray-600'>Created At: {formatDate(product.createdAt)}</p>
                        <p className='text-gray-600'>Updated At: {formatDate(product.updatedAt)}</p>
                      </div>
                      
                    </div>
                  </div>
                </Link>
              ))
            )
              
          }
      </div>
      </div>
    )
  }
  
  export default EditProducts
  