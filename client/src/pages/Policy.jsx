import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';

function Policy() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-10">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-fredoka text-orivano-red mb-8">Privacy Policy</h1>
          <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
            <p className="text-gray-600 mb-6">Effective Date: March 15, 2024</p>

            <div className="space-y-8">
              {/* Introduction */}
              <section>
                <p className="text-gray-700 mb-6">
                  At ORIVANO FOOD PRODUCTS, we value your privacy and are committed to protecting your personal information. This Privacy Policy explains what data we collect, how we use it, and how we keep it safe.
                </p>
              </section>

              {/* Information We Collect */}
              <section>
                <h2 className="text-2xl font-fredoka text-gray-900 mb-4 flex items-center gap-2">
                  <span>📌</span> 1. Information We Collect
                </h2>
                <p className="text-gray-700 mb-4">
                  We do not collect or store any user information unnecessarily.
                  We only collect the following personal details from users who place an order on our website:
                </p>
                <ul className="list-none text-gray-700 space-y-3 ml-4">
                  <li className="flex items-center gap-2">
                    <span>📞</span> Phone Number
                  </li>
                  <li className="flex items-center gap-2">
                    <span>📧</span> Email Address
                  </li>
                  <li className="flex items-center gap-2">
                    <span>📍</span> Shipping Address
                  </li>
                </ul>
              </section>

              {/* Why We Collect */}
              <section>
                <h2 className="text-2xl font-fredoka text-gray-900 mb-4 flex items-center gap-2">
                  <span>🚚</span> 2. Why We Collect This Information
                </h2>
                <p className="text-gray-700 mb-4">
                  We collect this information only for the purpose of order fulfillment, including:
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                  <li>Contacting you regarding your order</li>
                  <li>Delivering the purchased products</li>
                  <li>Providing order support (if needed)</li>
                </ul>
                <p className="text-gray-700 mt-4">
                  We do not collect any information for marketing or promotional use.
                </p>
              </section>

              {/* Data Sharing and Protection */}
              <section>
                <h2 className="text-2xl font-fredoka text-gray-900 mb-4 flex items-center gap-2">
                  <span>🔒</span> 3. Data Sharing and Protection
                </h2>
                <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                  <li>We do not share, sell, or rent your information to any third party.</li>
                  <li>Your information is used strictly for order processing and delivery purposes.</li>
                  <li>All collected data is stored securely, and access is limited to authorized personnel only.</li>
                </ul>
              </section>

              {/* No Unnecessary Data Collection */}
              <section>
                <h2 className="text-2xl font-fredoka text-gray-900 mb-4 flex items-center gap-2">
                  <span>❌</span> 4. No Unnecessary Data Collection
                </h2>
                <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                  <li>We do not collect any sensitive data, such as passwords, payment card numbers, or personal identity documents.</li>
                  <li>All payments are handled securely through our payment gateway partner (Razorpay). We do not store your card or UPI details on our servers.</li>
                </ul>
              </section>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default Policy;
