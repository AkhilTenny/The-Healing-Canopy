import React, { useState, useEffect } from 'react'
import { useUserApi } from '../actions/userApi';
import { Link } from 'react-router-dom';
const API_BASE_URL = import.meta.env.VITE_API_URL;

const {getRelatedProducts} = useUserApi();


function RelatedProducts(props) {
  const [relatedProducts, setRelatedProducts] = useState([]);

  useEffect(() => {
    const fetchRelatedProducts = async () => {
      const data = await getRelatedProducts(props.category, props.productId);
      setRelatedProducts(data);
    };
    fetchRelatedProducts();
  }, [props.category, props.productId]);

  return (
    <div>
       {relatedProducts.length > 0 && (
            <div className="mt-16">
              <h2 className="text-3xl font-fredoka  text-red-500 mb-8">You May Also Like</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedProducts.map((relatedProduct) => (
                  <Link
                    key={relatedProduct.productId}
                    to={`/products/${relatedProduct.productId}`}
                    className="group"
                  >
                    <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                      <div className="aspect-square rounded-lg overflow-hidden bg-gradient-to-br from-white to-gray-50 mb-4">
                        <img
                          src={`/api/${relatedProduct.images[0]}`}
                          alt={relatedProduct.name}
                          className="w-full h-full object-contain group-hover:scale-110 transform transition-all duration-300"
                        />
                      </div>
                      <h3 className="font-semibold text-lg mb-2 group-hover:text-red-500 transition-colors">
                        {relatedProduct.name}
                      </h3>
                      <div className="flex items-center gap-2">
                        <p className="text-green-700 font-bold">₹{relatedProduct.sellingPrice}</p>
                        <p className="text-gray-500 line-through">₹{relatedProduct.mrp}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
    </div>
  )
}

export default RelatedProducts
