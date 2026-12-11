
import React from 'react'
import './CropGallery.css'

const crops = [
  {
    name: 'Rice',
    season: 'Kharif',
    description: 'Paddy crop',
    image: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Wheat',
    season: 'Rabi',
    description: 'Cereal crop',
    image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Cotton',
    season: 'Kharif',
    description: 'Commercial crop',
    image: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Maize',
    season: 'Kharif',
    description: 'Food crop',
    image: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Tomato',
    season: 'Vegetable',
    description: 'Vegetable crop',
    image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Chilli',
    season: 'Vegetable',
    description: 'Spice crop',
    image: 'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Potato',
    season: 'Vegetable',
    description: 'Root crop',
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Sugarcane',
    season: 'Commercial',
    description: 'Cash crop',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=700&q=80',
  },
]

export default function CropGallery() {
  return (
    <section className="crop-gallery">
      <div className="crop-gallery-heading">
        <div>
          <h2>Explore Your Crops</h2>
          <p>Discover crops and their growing seasons.</p>
        </div>
        <span className="crop-count">{crops.length} Crops</span>
      </div>

      <div className="crop-grid">
        {crops.map((crop) => (
          <article className="crop-card" key={crop.name}>
            <div className="crop-image-container">
              <img
                src={crop.image}
                alt={`${crop.name} crop`}
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.src =
                    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=700&q=80'
                }}
              />
              <span className="crop-season">{crop.season}</span>
            </div>

            <div className="crop-info">
              <h3>{crop.name}</h3>
              <p>{crop.description}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
