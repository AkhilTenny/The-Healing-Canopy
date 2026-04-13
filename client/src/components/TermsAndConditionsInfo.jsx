import React from 'react'

function TermsAndConditionsInfo() {
  return (
    
      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100">
            <p className="text-gray-600 mb-6">Effective Date: March 15, 2024</p>

            <div className="space-y-8">
              {/* Introduction */}
              <section>
                <h2 className="text-2xl font-fredoka text-gray-900 mb-4">1. Introduction</h2>
                <p className="text-gray-700 mb-4">
                  This website is operated by ORIVANO FOOD PRODUCTS, offering a curated range of healthy Kerala snacks. All our products are:
                </p>
                <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                  <li>100% vegan</li>
                  <li>Made with pure coconut oil</li>
                  <li>Free from GMOs (Genetically Modified Organisms)</li>
                </ul>
                <p className="text-gray-700 mt-4">
                  Payments on our website are processed securely via Razorpay, ensuring your transaction details remain private and protected.
                </p>
              </section>

              {/* Product Information */}
              <section>
                <h2 className="text-2xl font-fredoka text-gray-900 mb-4">2. Product Information</h2>
                <p className="text-gray-700 mb-4">
                  We strive to provide accurate descriptions, images, and ingredient lists for all our snacks. However, minor variations in product appearance or packaging may occur.
                </p>
                <p className="text-gray-700 font-semibold mb-2">Please note:</p>
                <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                  <li>All snacks are made with natural, plant-based ingredients.</li>
                  <li>We do not add artificial preservatives or colors.</li>
                  <li>If you have allergies or dietary restrictions, please review ingredient information carefully before purchase.</li>
                </ul>
              </section>

              {/* Shipping and Delivery */}
              <section>
                <h2 className="text-2xl font-fredoka text-gray-900 mb-4">3. Shipping and Delivery</h2>
                <p className="text-gray-700 mb-4">
                  Once you place an order, our team will select the most suitable shipping partner to deliver your snacks. This selection process typically takes less than one day.
                </p>
                <p className="text-gray-700 font-semibold mb-2">After the shipping partner is confirmed:</p>
                <ul className="list-disc list-inside text-gray-700 space-y-2 ml-4">
                  <li>You will receive a confirmation email with shipping details and tracking information.</li>
                  <li>Delivery timelines may vary depending on your location and courier availability.</li>
                  <li>We aim to ensure prompt and safe delivery of your order.</li>
                </ul>
              </section>

              {/* Contact Information */}
              <section>
                <h2 className="text-2xl font-fredoka text-gray-900 mb-4">4. Contact Information</h2>
                <p className="text-gray-700 mb-4">For any queries or assistance, feel free to reach out to us:</p>
                <div className="space-y-2 text-gray-700">
                  <p>📧 Email: support@orivanofoods.com</p>
                  <p>📞 Phone: +91 9746981171</p>
                </div>
              </section>
            </div>
    </div>
  )
}

export default TermsAndConditionsInfo
