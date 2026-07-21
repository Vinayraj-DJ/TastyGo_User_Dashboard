import React, { useState } from 'react'
import { itemData } from '../data'

const ItemsDisplay = () => {
    const [displayItem, setDisplayItem] = useState(itemData)

    // Duplicate the items to make the looping marquee animation seamless
    const duplicatedItems = [...displayItem, ...displayItem];

    return (
        <div className="itemDisplaySection">
            <div className="marqueeContainer">
                <div className="marqueeContent">
                    {duplicatedItems.map((item, index) => {
                        return (
                            <div className="gallery" key={index}>
                                <img src={item.item_img} alt="food item" draggable="false" />
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}

export default ItemsDisplay