import { useState, useEffect } from "react";
import { indexedDBStorage } from "../services/browser.storage.service";

const ProductImageCell = ({ row, curr }) => {
  {
    const [images, setImages] = useState(null);
    const [loaded, setLoaded] = useState(false);

    useEffect(() => {
      const fetchImages = async () => {
        const imagePromises = (row?.[curr] || []).map((imgUrl) =>
          indexedDBStorage.get(imgUrl)
        );
        const results = await Promise.all(imagePromises);
        setImages(results);
        setLoaded(true);
      };

      fetchImages();
    }, [row, curr]);

    return (
      <div className='flex gap-2 flex-wrap h-[100px] items-center'>
        {loaded ? (
          images?.length > 0 ? (
            images.map((imgSrc, index) => (
              <img
                key={`${imgSrc}-${index}`}
                alt={`Produk ${index + 1}`}
                src={imgSrc || "https://placehold.co/100?text=Error"}
                className='w-[75px] h-[50px] object-cover'
              />
            ))
          ) : (
            <span className='text-gray-400'>No images</span>
          )
        ) : (
          <div className='w-[75px] h-[50px] bg-gray-100 animate-pulse'></div>
        )}
      </div>
    );
  }
};

export default ProductImageCell;
