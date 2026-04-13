import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import { Button } from "@/components/ui/button";
import { CheckCircle } from 'lucide-react';
import { useKartContext } from '../../context/KartContext';

function PaymentSuccess() {
  const navigate = useNavigate();
  const { clearKart } = useKartContext();
  useEffect(() => {
    clearKart();

    const timer = setTimeout(() => {
      navigate('/');
    }, 5000);
    return () => clearTimeout(timer);
  }, [navigate,clearKart]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-10">
        <div className="max-w-2xl mx-auto text-center">
          <div className="mb-8">
            <CheckCircle className="w-20 h-20 text-green-500 mx-auto" />
          </div>
          <h1 className="text-4xl font-fredoka text-orivano-red mb-4">
            Thank You for Your Purchase!
          </h1>
          <p className="text-gray-600 text-lg mb-8">
            Your order has been successfully placed. 
          </p>
          <p className="text-gray-500 mb-8">
            You will be redirected to the home page in 5 seconds...
          </p>
          <Button
            onClick={() => navigate('/')}
            className="bg-orivano-red hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg text-lg transition-colors"
          >
            Order More Food
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default PaymentSuccess; 