
import { useEffect, useState } from 'react'
import {
  UserRound,
  MapPin,
  Sprout,
  Droplets,
  Save,
  RotateCcw,
} from 'lucide-react'
import './FarmerProfile.css'

const STORAGE_KEY = 'terraspectra_farmer_profile'

const initialProfile = {
  fullName: '',
  email: '',
  phone: '',
  farmName: '',
  state: '',
  district: '',
  village: '',
  landArea: '',
  soilType: '',
  soilPH: '',
  irrigation: '',
  currentCrop: '',
  plantingDate: '',
}

function FarmerProfile() {
  const [profile, setProfile] = useState(initialProfile)
  const [message, setMessage] = useState('')

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) {
        setProfile({ ...initialProfile, ...JSON.parse(saved) })
      }
    } catch {
      setMessage('Could not load saved profile.')
    }
  }, [])

  function handleChange(event) {
    const { name, value } = event.target
    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }))
    setMessage('')
  }

  function handleSubmit(event) {
    event.preventDefault()

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
      setMessage('Farmer profile saved successfully!')
    } catch {
      setMessage('Unable to save profile in this browser.')
    }
  }

  function resetProfile() {
    setProfile(initialProfile)
    localStorage.removeItem(STORAGE_KEY)
    setMessage('Profile form cleared.')
  }

  return (
    <div className="farmer-profile">
      <div className="profile-heading">
        <div>
          <span className="profile-eyebrow">FARMER WORKSPACE</span>
          <h2>Farmer Profile</h2>
          <p>Manage your personal and agricultural information.</p>
        </div>
        <div className="profile-icon">
          <UserRound size={32} />
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <section className="profile-section">
          <h3><UserRound size={19} /> Personal Information</h3>

          <div className="profile-grid">
            <label>
              Full name *
              <input
                name="fullName"
                value={profile.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </label>

            <label>
              Email address
              <input
                type="email"
                name="email"
                value={profile.email}
                onChange={handleChange}
                placeholder="Enter your email"
              />
            </label>

            <label>
              Mobile number
              <input
                type="tel"
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                placeholder="Enter mobile number"
              />
            </label>
          </div>
        </section>

        <section className="profile-section">
          <h3><MapPin size={19} /> Farm Location</h3>

          <div className="profile-grid">
            <label>
              Farm name
              <input
                name="farmName"
                value={profile.farmName}
                onChange={handleChange}
                placeholder="Enter farm name"
              />
            </label>

            <label>
              State
              <input
                name="state"
                value={profile.state}
                onChange={handleChange}
                placeholder="Enter state"
              />
            </label>

            <label>
              District
              <input
                name="district"
                value={profile.district}
                onChange={handleChange}
                placeholder="Enter district"
              />
            </label>

            <label>
              Village
              <input
                name="village"
                value={profile.village}
                onChange={handleChange}
                placeholder="Enter village"
              />
            </label>

            <label>
              Total land area (acres)
              <input
                type="number"
                min="0"
                step="0.01"
                name="landArea"
                value={profile.landArea}
                onChange={handleChange}
                placeholder="Example: 2.5"
              />
            </label>
          </div>
        </section>

        <section className="profile-section">
          <h3><Sprout size={19} /> Soil & Crop Information</h3>

          <div className="profile-grid">
            <label>
              Soil type
              <select
                name="soilType"
                value={profile.soilType}
                onChange={handleChange}
              >
                <option value="">Select soil type</option>
                <option value="Red soil">Red soil</option>
                <option value="Black soil">Black soil</option>
                <option value="Alluvial soil">Alluvial soil</option>
                <option value="Sandy soil">Sandy soil</option>
                <option value="Clay soil">Clay soil</option>
                <option value="Loamy soil">Loamy soil</option>
                <option value="Unknown">Not sure</option>
              </select>
            </label>

            <label>
              Soil pH (optional)
              <input
                type="number"
                min="0"
                max="14"
                step="0.1"
                name="soilPH"
                value={profile.soilPH}
                onChange={handleChange}
                placeholder="Example: 6.5"
              />
            </label>

            <label>
              Current crop
              <input
                name="currentCrop"
                value={profile.currentCrop}
                onChange={handleChange}
                placeholder="Example: Paddy"
              />
            </label>

            <label>
              Planting date
              <input
                type="date"
                name="plantingDate"
                value={profile.plantingDate}
                onChange={handleChange}
              />
            </label>

            <label>
              Irrigation source
              <select
                name="irrigation"
                value={profile.irrigation}
                onChange={handleChange}
              >
                <option value="">Select water source</option>
                <option value="Rainfed">Rainfed</option>
                <option value="Borewell">Borewell</option>
                <option value="Canal">Canal</option>
                <option value="Drip irrigation">Drip irrigation</option>
                <option value="Open well">Open well</option>
                <option value="Other">Other</option>
              </select>
            </label>
          </div>
        </section>

        {message && (
          <p className="profile-message" role="status">{message}</p>
        )}

        <div className="profile-actions">
          <button type="button" className="profile-reset" onClick={resetProfile}>
            <RotateCcw size={17} /> Reset
          </button>

          <button type="submit" className="profile-save">
            <Save size={17} /> Save Profile
          </button>
        </div>
      </form>
    </div>
  )
}

export default FarmerProfile
