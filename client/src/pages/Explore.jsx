import React, { useState, useEffect } from 'react';
import { useUserApi } from '../actions/userApi';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
const API_BASE_URL = import.meta.env.VITE_API_URL;

function Explore() {
  const { getProducts } = useUserApi();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImages, setSelectedImages] = useState({});

  useEffect(() => {
    fetchProducts();
    window.scrollTo(0,0);
  }, []);

  const fetchProducts = async () => {
    try {
      const data = await getProducts();
      setProducts(data);
      // Extract unique categories
      const uniqueCategories = [...new Set(data.map(product => product.category.name))];
      setCategories(uniqueCategories);
      // Initialize selected images for each product
      const initialSelectedImages = {};
      data.forEach(product => {
        initialSelectedImages[product.productId] = 0;
      });
      setSelectedImages(initialSelectedImages);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (productId, index) => {
    setSelectedImages(prev => ({
      ...prev,
      [productId]: index
    }));
  };

  const filteredProducts = selectedCategory === 'all' 
    ? products 
    : products.filter(product => product.category.name === selectedCategory);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-2xl font-fredoka text-orivano-red">Loading products...</div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <div className="flex-grow flex items-center justify-center">
          <div className="text-2xl font-fredoka text-red-500">Error: {error}</div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow bg-[url('/images/chipsBg2.png')] py-20">
        <div className="container mx-auto px-4">
          {/* Category Section */}
          <div className="mb-12 bg-white rounded-3xl py-5 bg-opacity-80 shadow-xl">
            <h2 className="text-4xl font-fredoka text-orivano-red mb-8 text-center">Shop by Category</h2>
            <div className="flex flex-wrap justify-center gap-4 px-4">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`px-6 py-2 rounded-full font-semibold transition-all ${
                  selectedCategory === 'all'
                    ? 'bg-orivano-red text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All Products
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-6 py-2 rounded-full font-semibold transition-all ${
                    selectedCategory === category
                      ? 'bg-orivano-red text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <div key={product.productId} className="group">
                <div className="bg-white rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                                    <Link to={`/products/${product.productId}`}>

                  <div className="aspect-square rounded-lg overflow-hidden bg-gradient-to-br from-white to-gray-50 mb-4">
                    <img
                      src={`/api/${product.images[selectedImages[product.productId]]}`}
                      alt={product.name}
                      className="w-full h-full object-contain group-hover:scale-110 transform transition-all duration-300"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = '/images/placeholder.png';
                      }}
                    />
                  </div>
                  {product.images.length > 1 && (
                    <div className="grid grid-cols-4 gap-2 mb-4">
                      {product.images.map((image, index) => (
                        <button
                          key={index}
                          onClick={() => handleImageChange(product.productId, index)}
                          className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                            selectedImages[product.productId] === index
                              ? 'border-orivano-red'
                              : 'border-transparent hover:border-orivano-red/50'
                          }`}
                        >
                          <img
                            src={`/api/${image}`}
                            alt={`${product.name} view ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                  <h3 className="font-semibold text-lg mb-2 group-hover:text-orivano-red transition-colors">
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-2">
                    <p className="text-green-700 font-bold">₹{product.sellingPrice}</p>
                    <p className="text-gray-500 line-through">₹{product.mrp}</p>
                  </div>{
                    product.stock ?
                    <button className="w-full mt-4 rounded-full bg-white border-2 border-orivano-red text-orivano-red py-2 font-bold hover:bg-orivano-red hover:text-white transition-colors">
                      Try Now
                    </button>
                    :
                    <button className="w-full mt-4 rounded-full bg-gray-50 border-2 border-gray-400 textr-gray-400 py-2 font-bold hover:bg-gray-500 hover:text-white  hover:border-gray-700 transition-colors">
                      Out Of Stock
                    </button>
                  }
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-12">
              <p className="text-2xl font-fredoka text-gray-600">No products found in this category</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default Explore; 