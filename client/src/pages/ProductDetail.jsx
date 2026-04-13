import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { ShoppingCart, Minus, Plus } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useUserApi } from "../actions/userApi";
import { useKartContext } from "../context/KartContext";
import RelatedProducts from "../components/RelatedProducts";
import APP_CONSTANTS from "@/contants";
const API_BASE_URL = import.meta.env.VITE_API_URL;

const ProductDetail = () => {
  const { id } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [product, setProduct] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [orderError,setOrderError] = useState(null);
  const [images, setImages] = useState([]);
  const { getProductById,createOrder } = useUserApi();
  const { addToKart } = useKartContext();
  const coupon = {
    couponName:null,
    discountPercentage:0,
  }
  const navigate = useNavigate();
  
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const data = await getProductById(id);
        setProduct({...data,quantity:1});
        setImages(data.images);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);
  console.log(images)
  // Handle quantity changes
  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
      setProduct({...product,quantity:quantity - 1 });
    }
  };
  
  const handleBuyNow = async() => {
    if (product) {
      try{ 
        const kart = [product];
        const response = await createOrder(kart,coupon);
        const orderId = response.orderId;
        navigate(`/verify-otp/${orderId}`);
      }catch(err){
        console.log(err);
        setOrderError(err.message)
      } 


    }
  };

  const increaseQuantity = () => {
    setQuantity(quantity + 1);
    setProduct({...product,quantity:quantity + 1});

  };
  console.log(product);

  
  const handleAddToCart = () => {
    if (product) {
      addToKart(product, quantity);
      // Reset quantity after adding to cart
      setQuantity(1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-10">
          <div className="text-center">
            <h1 className="text-3xl font-fredoka text-orivano-red">Loading...</h1>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-10">
          <div className="text-center">
            <h1 className="text-3xl font-fredoka text-orivano-red">Error: {error}</h1>
            <Link to="/" className="mt-4 inline-block snack-btn">
              Back to Home
            </Link>
          </div>
        </main>
      </div>
    );
  }
  
  if (!product) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-grow container mx-auto px-4 py-10">
          <div className="text-center">
            <h1 className="text-3xl font-fredoka text-orivano-red">Product Not Found</h1>
            <Link to="/" className="mt-4 inline-block snack-btn">
              Back to Home
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow bg-background py-2 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <Link to="/" className="text-red-500 hover:text-red-600 flex items-center gap-2 mb-8">
            <span>←</span> Back to Home
          </Link>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-6">
              {/*product image display section*/}
              <div className="aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-white to-gray-50 p-8 border border-gray-100 shadow-sm">
                <img
                  src={`/api/${product.images[selectedImage]}`}
              
                    alt={product.name}
                  className="w-full h-full object-contain  hover:scale-110 transform transition-all duration-300 ease-in-out"
                  />
              </div>
              {product.images && product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-4">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`aspect-square rounded-xl overflow-hidden bg-white p-2 border-2 transition-all hover:shadow-md ${
                        selectedImage === index
                          ? 'border-red-500 shadow-lg'
                          : 'border-transparent hover:border-red-200'
                      }`}
                    >
                      <img
                        src={`/api/${image}`}
                        alt={`${product.name} view ${index + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info Section */}
            <div className="space-y-6">
              <h1 className="text-4xl font-fredoka text-red-500">{product.name}</h1>
              <div className="flex items-center gap-4">
                <p className="text-3xl font-sans font-bold text-green-700">₹{product.sellingPrice}</p>
                <p className="text-xl font-sans line-through text-gray-500">₹{product.mrp}</p>
              </div>
              <p className="text-muted-foreground">{product.description}</p>

              {/* Quantity Selector */}
              <div className="space-y-4">
                <h3 className="font-semibold text-foreground">Quantity</h3>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={decreaseQuantity}
                    className="p-2 rounded-md bg-secondary hover:bg-secondary/80 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-xl font-semibold w-12 text-center">
                    {quantity}
                  </span>
                  <button
                    onClick={increaseQuantity}
                    className="p-2 rounded-md bg-secondary hover:bg-secondary/80 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <p className="text-muted-foreground" >Free Shipping for orders over &#8377;{APP_CONSTANTS.FREE_DELIVERY_MINIMUM}</p>
              <div className="space-y-4">
                {
                  product.stock?
                (<button 
                  className="w-full py-3 px-4 bg-red-500 text-white rounded-md font-semibold hover:bg-red-600 transition-colors"
                  onClick={handleBuyNow}
                >
                  Buy Now
                </button>)
                :
                (<button 
                  className="w-full py-3 px-4 bg-gray-500 text-white cursor-not-allowed rounded-md font-semibold hover:bg-gray-600 transition-colors"
                  disabled
                >
                  Out Of Stock
                </button>)

                }
                {
                  product.stock &&
                    (
                      <button
                        onClick={handleAddToCart}
                        className="w-full py-3 px-4 border-2 border-red-500 text-red-500 rounded-md font-semibold flex items-center justify-center space-x-2 hover:bg-red-50 transition-colors"
                      >
                        <ShoppingCart className="w-5" />
                        <span>Add to Cart</span>
                      </button>
                    )
                }
                {orderError && 
                  <p
                     className="w-full py-2 px-3  text-red-500 bg-yellow-400 rounded-md font-semibold flex items-center justify-center space-x-2 "

                  > 
                  &#9888; {orderError}
                   </p>
                }
 
              </div>

              {/* Product Details */}
              <div className="space-y-6 pt-8 border-t border-border">
                <div>
                  <h3 className="text-lg font-fredoka text-foreground mb-2">
                    Product Details
                  </h3>
                  <p className="text-muted-foreground">{product.description}</p>
                </div>

                {/* Ingredients */}
                <div>
                  <h3 className="text-lg font-fredoka text-foreground mb-2">
                    Ingredients
                  </h3>
                  <p className="text-muted-foreground">{product.ingredients.join(', ')}</p>
                </div>
              </div>
            </div>
          </div>

         <RelatedProducts category={product.category._id} productId={product.productId}/>
         
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProductDetail;
