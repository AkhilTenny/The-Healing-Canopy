import React, { useEffect, useState } from 'react'
import { useAdminApi } from '../../actions/adminApi';
const API_BASE_URL = import.meta.env.VITE_API_URL;

function TopProducts() {
  const { getAllProducts,setTopProducts,getTopProducts } = useAdminApi();
  const [products, setProducts] = useState({});
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);


  useEffect(() => {
    fetchProducts();
    fetchTopProducts(); 
  }, []);

  const fetchProducts = async () => {
    try {
      const data = await getAllProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTopProducts = async () => {
    try {
      const data = await getTopProducts();
      const topProductsArray = data.map((product)=>{
        return product.productId?._id;
      })
      console.log("topProductsArray",topProductsArray)
      setSelectedProducts(topProductsArray);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleProductSelect = (productId) => {
    setSelectedProducts(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      } else {
        if (prev.length < 10) {
          return [...prev, productId];
        }
        return prev;
      }
    });
  };


  const handleSetTopProducts = async () => {
    try{  
      setLoading(true);
      const response = await setTopProducts(selectedProducts)
      setSuccess(response.message);


    }catch(err){
      setError(err);
    }finally{
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-fredoka text-orivano-red">Loading products...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-fredoka text-red-500">Error: {error}</div>
      </div>
    );
  }
    if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl font-fredoka text-red-500">{success}</div>
      </div>
    );
  }



  return (
    <div className="min-h-screen pb-20">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-fredoka text-orivano-red mb-8">Select Top Products</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => (
            <button
              key={product.productId}
              onClick={() => handleProductSelect(product._id)}
              className={`p-4 rounded-lg border-2 transition-all ${
                selectedProducts.includes(product._id)
                  ? 'border-blue-500 bg-blue-100'
                  : 'border-gray-200 hover:border-blue-600'
              }`}
            >
              <div className="flex items-center gap-4">
                <img
                  src={`/api/${product.images[0]}`}
                  alt={product.name}
                  className="w-20 h-20 object-cover rounded-md"
                />
                <div className="text-left">
                  <h3 className="font-semibold text-lg">{product.name}</h3>
                  <p className="text-gray-600">₹{product.sellingPrice}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
      
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        <div className="container mx-auto">
          <div className="flex justify-between items-center">
            <p className="text-gray-600">
              Selected: {selectedProducts.length}/10 products
            </p>
            <button
              onClick={handleSetTopProducts}
              disabled={selectedProducts.length <2}
              className={`px-6 py-2 rounded-full font-semibold ${
                selectedProducts.length > 2 
                  ? 'bg-orivano-red text-white hover:bg-red-600'
                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
              }`}
            >
              Set Top Products
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TopProducts
