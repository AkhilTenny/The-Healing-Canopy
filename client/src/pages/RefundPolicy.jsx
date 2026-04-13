import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';

function RefundPolicy() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-10">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-fredoka text-orivano-red mb-8">Refund and Cancellation Policy</h1>
          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
            <p className="text-gray-600 mb-6">Effective Date: March 15, 2024</p>

            <div className="space-y-8">
              {/* Introduction */}
              <section>
                <p className="text-gray-700 mb-6">
                  At Orivano Foods, we are committed to providing high-quality, healthy Kerala snacks. Please read our Refund and Cancellation Policy carefully before placing an order.
                </p>
              </section>

              {/* No Refund Policy */}
              <section>
                <h2 className="text-2xl font-fredoka text-gray-900 mb-4 flex items-center gap-2">
                  <span>❌</span> No Refund Policy
                </h2>
                <p className="text-gray-700">
                  Due to the perishable nature of our products, we do not offer refunds for any orders placed on our website. Once an order is confirmed and payment is processed, it is considered final and non-refundable.
                </p>
              </section>

              {/* No Cancellation Policy */}
              <section>
                <h2 className="text-2xl font-fredoka text-gray-900 mb-4 flex items-center gap-2">
                  <span>❌</span> No Cancellation Policy
                </h2>
                <p className="text-gray-700">
                  We do not allow cancellations once an order has been placed. Our processing team begins preparing your order immediately to ensure fast and fresh delivery. Therefore, please review your order carefully before confirming your purchase.
                </p>
              </section>

              {/* Important Note */}
              <section>
                <h2 className="text-2xl font-fredoka text-gray-900 mb-4 flex items-center gap-2">
                  <span>✅</span> Important Note
                </h2>
                <p className="text-gray-700">
                  By placing an order on Orivano Foods, you agree to this no refund and no cancellation policy. We encourage you to reach out to us before ordering if you have any questions about a product.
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

export default RefundPolicy;
