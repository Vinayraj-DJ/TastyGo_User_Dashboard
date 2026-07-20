import React, { useState } from 'react'
import TopBar from '../components/TopBar'
import ItemsDisplay from '../components/ItemsDisplay'
import Chains from '../components/Chains'
import FirmCollections from '../components/FirmCollections'

const LandingPage = () => {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div>
        <TopBar onSearch={(term) => setSearchTerm(term)} />
        <div className="landingSection">
        <ItemsDisplay />
        <Chains searchTerm={searchTerm} />
        <FirmCollections searchTerm={searchTerm} />
        </div>
    </div>
  )
}

export default LandingPage