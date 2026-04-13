import React from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import TermsAndConditionsInfo from '../components/TermsAndConditionsInfo';


function TermsAndConditions() {
  return (
    <div>
      <Header />
      <main className="flex-grow container mx-auto px-4 py-10">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-fredoka text-orivano-red mb-8">Terms and Conditions</h1>
          <TermsAndConditionsInfo />
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default TermsAndConditions
