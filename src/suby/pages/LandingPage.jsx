import React, { useState } from 'react'
import TopBar from '../components/TopBar'
import ItemsDisplay from '../components/ItemsDisplay'
import Chains from '../components/Chains'
import FirmCollections from '../components/FirmCollections'

const LandingPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');

  return (
    <div>
        <TopBar onSearch={(term) => setSearchTerm(term)} onCityChange={setSelectedCity} selectedCity={selectedCity} />
        <div className="landingSection">
        <ItemsDisplay />
        <Chains searchTerm={searchTerm} selectedCity={selectedCity} />
        <FirmCollections searchTerm={searchTerm} selectedCity={selectedCity} />
        </div>
    </div>
  )
}

export default LandingPage