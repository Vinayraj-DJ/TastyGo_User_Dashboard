import React, { useState, useEffect } from "react";
import { API_URL } from "../api";
import { Link } from "react-router-dom";

const FirmCollections = ({ searchTerm = "", selectedCity = "All" }) => {
  const [firmData, setFirmData] = useState([]);
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [activeCategory, setActiveCategory]= useState('all');

  const firmDataHandler = async () => {
    try {
      const response = await fetch(`${API_URL}/vendor/all-vendors`);
      const newFirmData = await response.json();
      setFirmData(newFirmData.vendors || []);
    } catch (error) {
      console.error("firm data not fetched", error);
    }
  };

  useEffect(() => {
    firmDataHandler();
  }, []);

  const filterHandler = (region, category) => {
    setSelectedRegion(region);
    setActiveCategory(category);
  };

  return (
    <>
      <h3>Restaurants with online food delivery in {selectedCity === 'All' ? 'Hyderabad & Bengaluru' : selectedCity}</h3>
      <div className="filterButtons">
        <button onClick={() => filterHandler("All", 'all')} className={activeCategory === 'all' ? 'activeButton': ''}>All</button>
        <button onClick={() => filterHandler("South-Indian" , 'south-indian')} className={activeCategory === 'south-indian' ? 'activeButton': ''} >South-Indian</button>
        <button onClick={() => filterHandler("North-Indian", 'north-indian')} className={activeCategory === 'north-indian' ? 'activeButton': ''} >North-Indian</button>
        <button onClick={() => filterHandler("Chinese", 'chinese')} className={activeCategory === 'chinese' ? 'activeButton': ''} >Chinese</button>
        <button onClick={() => filterHandler("Bakery", 'bakery')} className={activeCategory === 'bakery' ? 'activeButton': ''} >Bakery</button>
      </div>
      <section className="firmSection">
        {Array.isArray(firmData) && firmData.map((apple) => {
          if (!apple.firm || !Array.isArray(apple.firm)) return null;
          return apple.firm.map((item) => {
            const itemRegions = Array.isArray(item.region)
              ? item.region.map((r) => String(r).toLowerCase())
              : [String(item.region || "").toLowerCase()];

            const matchesSearch = !searchTerm || 
              item.firmName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
              item.area?.toLowerCase().includes(searchTerm.toLowerCase()) ||
              itemRegions.some(r => r.includes(searchTerm.toLowerCase()));

            // City Filter Check
            if (selectedCity !== 'All') {
              const normalizedArea = String(item.area || "").toLowerCase();
              const isHyd = ["hyd", "kukatpally", "banjara", "hyderabad", "madhapur", "gachibowli", "secunderabad"].some(kw => normalizedArea.includes(kw));
              const itemCity = isHyd ? "Hyderabad" : "Bengaluru";
              if (itemCity !== selectedCity) return null;
            }

            if (
              matchesSearch && (
                selectedRegion === "All" ||
                itemRegions.includes(selectedRegion.toLowerCase())
              )
            ) {
              return (
                <Link to={`/products/${item._id}/${item.firmName}`} className="link" key={item._id}>
                  <div className="zoomEffect">
                    <div className="firmGroupBox">
                      <div className="firmGroup">
                        <img src={
                          item.image
                            ? item.image.startsWith("data:") || item.image.startsWith("http://") || item.image.startsWith("https://")
                              ? item.image
                              : `${API_URL}/uploads/${item.image}`
                            : "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&q=80"
                        } 
                        onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&q=80";
                        }}
                        alt={item.firmName || "Firm Image"} />
                        <div className="firmOffer">{item.offer}</div>
                      </div>
                      <div className="firmDetails">
                        <strong>{item.firmName}</strong>
                        <br />
                        <div className="firmArea">
                          {Array.isArray(item.region) ? item.region.join(", ") : item.region}
                        </div>
                        <div className="firmArea">{item.area}</div>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            }
            return null;
          });
        })}
      </section>
    </>
  );
};

export default FirmCollections;
