
import React from 'react'
import './CropGallery.css'

const crops = [
  {
    name: 'Paddy',
    category: 'Rice cultivation',
    season: 'Kharif',
    emoji: '🌾',
    image:
      'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?w=800&auto=format&fit=crop',
  },
  {
    name: 'Cotton',
    category: 'Cotton farming',
    season: 'Kharif',
    emoji: '🌱',
    image:
      'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?w=600&auto=format&fit=crop',
  },
  {
    name: 'Chilli',
    category: 'Chilli cultivation',
    season: 'Vegetable',
    emoji: '🌶️',
    image:
      'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=800&auto=format&fit=crop',
  },
  {
    name: 'Maize',
    category: 'Maize farming',
    season: 'Kharif',
    emoji: '🌽',
    image:
      'https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=800&auto=format&fit=crop',
  },
  {
    name: 'Tomato',
    category: 'Vegetable crop',
    season: 'Vegetable',
    emoji: '🍅',
    image:
      'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=800&auto=format&fit=crop',
  },
  {
    name: 'Groundnut',
    category: 'Oilseed crop',
    season: 'Kharif',
    emoji: '🥜',
    image:
      'https://images.unsplash.com/photo-1567892737950-30c4db37cd89?w=800&auto=format&fit=crop',
  },
]

function CropGallery({ onScanCrop = () => {} }) {
  return (
    <section className="crop-library">
      <div className="crop-library-header">
        <div>
          <span className="crop-eyebrow">CROP LIBRARY</span>
          <h2>Select Your Crop</h2>
          <p>Choose a crop to open its plant scanner.</p>
        </div>

        <span className="crop-count">
          {crops.length} Crops Available
        </span>
      </div>

      <div className="crop-grid">
        {crops.map((crop) => (
          <article className="crop-card" key={crop.name}>
            <div className="crop-image-wrapper">
              <img
                src={crop.image}
                alt={`${crop.name} crop`}
                className="crop-image"
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.style.visibility = 'hidden'
                }}
              />
              <span className="crop-season">{crop.season}</span>
            </div>

            <div className="crop-card-content">
              <div className="crop-card-info">
                <h3>
                  <span>{crop.emoji}</span> {crop.name}
                </h3>
                <p>{crop.category}</p>
              </div>

              <button
                className="crop-scan-button"
                onClick={() => onScanCrop(crop)}
                type="button"
              >
                Scan This Crop
                <span>→</span>
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default CropGallery
