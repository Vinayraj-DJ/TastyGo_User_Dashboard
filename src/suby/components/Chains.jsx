import React, {useState, useEffect} from 'react'
import { API_URL } from '../api'
import { FaRegArrowAltCircleRight } from "react-icons/fa";
import { FaRegArrowAltCircleLeft } from "react-icons/fa";
import { MagnifyingGlass } from 'react-loader-spinner'
import { Link } from 'react-router-dom';

const Chains = ({ searchTerm = "", selectedCity = "All" }) => {
    const [vendorData, setVendorData] = useState([]);
    const [scrollPosition, setScrollPosition] = useState(0);
    const [loading, setLoading] = useState(true)

    const vendorFirmHandler = async()=>{
            try {
                    const response = await fetch(`${API_URL}/vendor/all-vendors`)
                    const newData = await response.json()
                    setVendorData(newData.vendors || []);
                    console.log("this is api Data ", newData)
            } catch (error) {
                console.error("failed to fetch data", error)
            } finally {
                setLoading(false)
            }
    }
            useEffect(()=>{
                vendorFirmHandler()
            }, [])

const handleScroll =(direction)=>{
        const gallery = document.getElementById("chainGallery");
        if (!gallery) return;
        
        // Find the first visible image card to get its exact width
        const images = gallery.querySelectorAll('.vendorBox img');
        let cardWidth = 200;
        for (let img of images) {
            if (img.clientWidth > 0) {
                cardWidth = img.clientWidth;
                break;
            }
        }
        const gap = 20; // Flex gap
        const scrollAmount = cardWidth + gap; // Scroll exactly one item + gap

        if(direction === "left"){
            gallery.scrollTo({
                left: gallery.scrollLeft - scrollAmount,
                behavior: "smooth"
            })
        }else if( direction === "right"){
            gallery.scrollTo({
                left: gallery.scrollLeft + scrollAmount,
                behavior: "smooth"
            })
        }
}


  return (
      <div className='mediaChainSection'>
        {loading && (
          <div className="loaderSection">
            <div className="loader">
              Your 🥣 is Loading...
            </div>
            <MagnifyingGlass
              visible={true}
              height="80"
              width="80"
              ariaLabel="magnifying-glass-loading"
              wrapperStyle={{}}
              wrapperClass="magnifying-glass-wrapper"
              glassColor="#c0efff"
              color="#e15b64"
            />
          </div>
        )}
        
        <div className="chainHeader">
          <h3 className='chainTitle'>Top restaurant chains in {selectedCity === 'All' ? 'Hyderabad & Bengaluru' : selectedCity}</h3>
          <div className="btnSection">
            <button onClick={()=>handleScroll("left")}>
              <FaRegArrowAltCircleLeft className='btnIcons'/>
            </button>
            <button onClick={()=>handleScroll("right")}>
              <FaRegArrowAltCircleRight className='btnIcons'/>
            </button>
          </div>
        </div>
        <section className="chainSection" id="chainGallery">
            {Array.isArray(vendorData) && vendorData.flatMap((vendor) => {
                if (!vendor.firm || !Array.isArray(vendor.firm)) return [];
                return vendor.firm.map((item) => {
                    if (searchTerm && !item.firmName?.toLowerCase().includes(searchTerm.toLowerCase())) {
                        return null;
                    }

                    // City Filter Check
                    if (selectedCity !== 'All') {
                        const normalizedArea = String(item.area || "").toLowerCase();
                        const isHyd = ["hyd", "kukatpally", "banjara", "hyderabad", "madhapur", "gachibowli", "secunderabad"].some(kw => normalizedArea.includes(kw));
                        const itemCity = isHyd ? "Hyderabad" : "Bengaluru";
                        if (itemCity !== selectedCity) return null;
                    }

                    return (
                        <div className="vendorBox" key={item._id}>
                            <Link to={`/products/${item._id}/${item.firmName}`} className="link">
                                <div className="firmImage">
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
                                </div>
                                <div className="firmDetails" style={{ marginTop: '8px', padding: '0 4px' }}>
                                    <strong style={{ display: 'block', fontSize: '1rem', color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '270px' }}>
                                        {item.firmName}
                                    </strong>
                                    <div className="firmArea" style={{ fontSize: '0.85rem', color: '#64748b', marginTop: '2px' }}>
                                        {item.area}
                                    </div>
                                </div>
                            </Link>
                        </div>
                    )
                })
            })}
        </section>
      </div>
  )
}

export default Chains