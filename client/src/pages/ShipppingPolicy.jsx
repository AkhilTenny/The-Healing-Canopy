import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';

function ShipppingPolicy() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-10">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-fredoka text-orivano-red mb-8">Shipping Policy</h1>
          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
            <p className="text-gray-600 mb-6">Effective Date: March 15, 2024</p>

            <div className="space-y-8">
              {/* Introduction */}
              <section>
                <p className="text-gray-700 mb-6">
                  At ORIVANO FOOD PRODUCTS, we ensure to deliver your orders via the best carries available for your package.
                </p>
              </section>

              {/* Information We Collect */}
              <section>
                
                <p className="text-gray-700 mb-4">
                  Orders within India, orders are shipped through registered domestic courier companies and /or speed post only. Orders are shipped within Not Applicable or as per the delivery date agreed at the time of order confirmation and delivering of the shipment subject to Courier Company / post office norms. ORIVANO FOOD PRODUCTS is not liable for any delay in delivery by the courier company / postal authorities and only guarantees to hand over the consignment to the courier company or postal authorities within Not Applicable rom the date of the order and payment or as per the delivery date agreed at the time of order confirmation. Delivery of all orders will be to the address provided by the buyer. Delivery of our services will be confirmed on your mail ID as specified during registration. For any issues in utilizing our services you may contact our helpdesk on 8921242554 or orivanofoods@gmail.com
                </p>
               
              </section>

             
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default ShipppingPolicy;
