import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { useUserApi } from "../actions/userApi";


const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { getProducts } = useUserApi();

  const fetchProducts = async () => {
    try {
      const data = await getProducts();
      console.log('Fetched products:', data); // Debug log
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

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

  return (
    <div className="bg-[url('/images/chipsBg2.png')] py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12 bg-white rounded-3xl py-5 bg-opacity-80 shadow-xl">
          <h2 className="text-4xl font-fredoka text-orivano-red mb-4">Our Products</h2>
          <p className="text-xl max-w-2xl mx-auto">
            Discover our range of delicious, fun, and healthy snacks that will make your taste buds dance!
          </p>
        </div>
        {
          console.log(products)
        }

        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 lg:gap-8 gap-3">
          {products.map((product) => {
            console.log('Product:', product.name, 'Images:', product.images); // Debug log
            return (
              <div key={product.productId} className="product-card bg-gradient-to-b from-red to-white">
                <Link to={`/products/${product.productId}`} className="w-full block">
                  <div className="product-image">
                    <img
                      className="w-40 h-40 lg:w-80 lg:h-80 md:w-60 md:h-60 object-cover"
                      src={`/api/${product.images[0]}`}
                      alt={product.name}
                      onError={(e) => {
                        console.log('Image error for:', product.name, 'Path:', `/api/${product.images[0]}`); // Debug log
                        e.target.onerror = null;
                        e.target.src = '/images/placeholder.png';
                      }}
                    />
                  </div>
                  <h3 className="lg:text-2xl md:text-xl text-lg font-nunito mb-2">{product.name}</h3>
                  <div className="flex w-1/2 justify-around items-end">
                    <p className="mb-4 text-xl font-nunito font-bold text-green-700">&#8377;{product.sellingPrice}</p>
                    <p className="mb-4 text-l font-nunito line-through">&#8377;{product.mrp}</p>
                  </div>
                  {product.stock ?
                    <button className="w-full rounded-full bg-white border-2 border-orivano-red text-orivano-red py-2 font-bold hover:bg-orivano-red hover:text-white transition-colors">
                      Try Now
                    </button>
                    :
                    <button className="w-full rounded-full bg-gray-50 border-2 border-gray-400 textr-gray-400 py-2 font-bold hover:bg-gray-500 hover:text-white  hover:border-gray-700 transition-colors">
                      Out Of Stock
                    </button>

                  }

                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Products;
