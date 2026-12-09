
import { useEffect, useState } from 'react'
import {
  LayoutDashboard,
  ScanLine,
  CloudSun,
  Sprout,
  CalendarDays,
  Wallet,
  History,
  Settings,
  Leaf,
  Bell,
  Menu,
  X,
  ChevronRight,
  Languages,
  UserRound,
  LogOut,
} from 'lucide-react'

import Login from './Login'
import FarmerProfile from './FarmerProfile'
import './App.css'

const API_URL = 'http://127.0.0.1:8000/api/analytics/crop-health'
const INFERENCE_API_URL = 'http://127.0.0.1:8000/api/inference/predict'

const navigation = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    group: 'MAIN MENU',
  },
  {
    id: 'scan',
    label: 'Plant Scanner',
    icon: ScanLine,
    group: 'MAIN MENU',
  },
  {
    id: 'weather',
    label: 'Weather & Irrigation',
    icon: CloudSun,
    group: 'FARM MANAGEMENT',
  },
  {
    id: 'crops',
    label: 'Crop Planner',
    icon: Sprout,
    group: 'FARM MANAGEMENT',
  },
  {
    id: 'calendar',
    label: 'Harvest Calendar',
    icon: CalendarDays,
    group: 'FARM MANAGEMENT',
  },
  {
    id: 'finance',
    label: 'Farm Finance',
    icon: Wallet,
    group: 'FARM MANAGEMENT',
  },
  {
    id: 'history',
    label: 'Scan History',
    icon: History,
    group: 'RECORDS',
  },
  {
    id: 'profile',
    label: 'Farmer Profile',
    icon: UserRound,
    group: 'RECORDS',
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    group: 'RECORDS',
  },
]

const pageInfo = {
  dashboard: {
    title: 'Farm Dashboard',
    subtitle:
      'Your farm at a glance. Monitor crop health and manage your activities.',
  },
  scan: {
    title: 'Plant Scanner',
    subtitle:
      'Capture or upload a plant photo to begin a health assessment.',
  },
  weather: {
    title: 'Weather & Irrigation',
    subtitle:
      'Weather information and irrigation planning for your farm.',
  },
  crops: {
    title: 'Crop Planner',
    subtitle:
      'Explore crop planning based on your farm conditions.',
  },
  calendar: {
    title: 'Harvest Calendar',
    subtitle:
      'Keep track of crop growth and upcoming harvest activities.',
  },
  finance: {
    title: 'Farm Finance',
    subtitle:
      'Organize your farm expenses, income and profit.',
  },
  history: {
    title: 'Scan History',
    subtitle:
      'Review your previous plant health assessments.',
  },
  profile: {
    title: 'Farmer Profile',
    subtitle:
      'Manage your personal information and farm details.',
  },
  settings: {
    title: 'Settings',
    subtitle:
      'Manage your farmer profile and app preferences.',
  },
}

function App() {
  const [activePage, setActivePage] = useState('dashboard')

  const [isLoggedIn, setIsLoggedIn] = useState(
    sessionStorage.getItem('terraspectra_logged_in') === 'true'
  )

  const [farmer, setFarmer] = useState(() => {
    try {
      return JSON.parse(
        sessionStorage.getItem('terraspectra_farmer') || 'null'
      )
    } catch {
      return null
    }
  })

  const [analytics, setAnalytics] = useState(null)
  const [analyticsError, setAnalyticsError] = useState('')

  const [inference, setInference] = useState(null)
  const [inferenceLoading, setInferenceLoading] = useState(false)
  const [inferenceError, setInferenceError] = useState('')

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Login handler
  function handleLogin(user) {
    sessionStorage.setItem('terraspectra_logged_in', 'true')
    sessionStorage.setItem(
      'terraspectra_farmer',
      JSON.stringify(user)
    )

    setFarmer(user)
    setIsLoggedIn(true)
    setActivePage('dashboard')
  }

  // Logout handler
  function handleLogout() {
    sessionStorage.removeItem('terraspectra_logged_in')
    sessionStorage.removeItem('terraspectra_farmer')

    setFarmer(null)
    setIsLoggedIn(false)
    setActivePage('dashboard')
    setMobileMenuOpen(false)
  }

  // Fetch crop analytics
  async function fetchAnalytics() {
    setAnalyticsError('')

    try {
      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error(
          `Analytics API error: ${response.status}`
        )
      }

      const data = await response.json()
      setAnalytics(data)
    } catch (error) {
      setAnalyticsError(
        error.message || 'Unable to load analytics.'
      )
    }
  }

  // Run existing hyperspectral inference
  async function runInference() {
    setInferenceLoading(true)
    setInferenceError('')
    setInference(null)

    try {
      const response = await fetch(INFERENCE_API_URL, {
        method: 'POST',
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail ||
            `Inference API error: ${response.status}`
        )
      }

      setInference(data)
    } catch (error) {
      setInferenceError(
        error.message || 'Unable to run AI inference.'
      )
    } finally {
      setInferenceLoading(false)
    }
  }

  // Load analytics after login
  useEffect(() => {
    if (isLoggedIn) {
      fetchAnalytics()
    }
  }, [isLoggedIn])

  function openPage(pageId) {
    setActivePage(pageId)
    setMobileMenuOpen(false)
  }

  const currentPage = pageInfo[activePage]
  const farmerName = farmer?.name || 'Farmer'

  // Show login screen when the user is logged out
  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />
  }

  return (
    <div className="ts-shell">

      {/* Mobile menu overlay */}
      {mobileMenuOpen && (
        <button
          className="ts-mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`ts-sidebar ${
          mobileMenuOpen ? 'ts-sidebar-open' : ''
        }`}
      >
        <div className="ts-brand">
          <div className="ts-brand-icon">
            <Leaf size={25} />
          </div>

          <div>
            <h2>TerraSpectra</h2>
            <span>SMART AGRICULTURE</span>
          </div>

          <button
            className="ts-close-menu"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        <div className="ts-farm-label">
          FARMER WORKSPACE
        </div>

        <nav className="ts-navigation">
          {[
            'MAIN MENU',
            'FARM MANAGEMENT',
            'RECORDS',
          ].map((group) => (
            <div className="ts-nav-group" key={group}>
              <p className="ts-nav-heading">{group}</p>

              {navigation
                .filter((item) => item.group === group)
                .map((item) => {
                  const Icon = item.icon

                  return (
                    <button
                      key={item.id}
                      className={`ts-nav-link ${
                        activePage === item.id ? 'active' : ''
                      }`}
                      onClick={() => openPage(item.id)}
                    >
                      <Icon size={19} />

                      <span>{item.label}</span>

                      {activePage === item.id && (
                        <ChevronRight size={16} />
                      )}
                    </button>
                  )
                })}
            </div>
          ))}
        </nav>

        <div className="ts-sidebar-bottom">
          <div className="ts-language-note">
            <Languages size={18} />

            <div>
              <strong>6 Languages</strong>
              <span>Multilingual support</span>
            </div>
          </div>

          <div className="ts-system-status">
            <span className="ts-status-dot" />
            TerraSpectra workspace
          </div>
        </div>
      </aside>

      {/* Main application */}
      <main className="ts-main">

        {/* Top navigation */}
        <header className="ts-topbar">
          <div className="ts-topbar-left">
            <button
              className="ts-menu-button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>
              <span className="ts-breadcrumb">
                TERRASPECTRA / FARMER APP
              </span>

              <h1>{currentPage.title}</h1>
            </div>
          </div>

          <div className="ts-topbar-right">
            <span className="ts-date-label">
              Smart Farming Platform
            </span>

            <button
              className="ts-notification-button"
              aria-label="Notifications"
            >
              <Bell size={19} />
            </button>

            <div className="ts-profile">
              <div className="ts-avatar">
                {farmerName.charAt(0).toUpperCase()}
              </div>

              <div>
                <strong>{farmerName}</strong>
                <span>My Farm</span>
              </div>
            </div>

            <button
              className="ts-logout-button"
              onClick={handleLogout}
              title="Logout"
            >
              <LogOut size={17} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* Page content */}
        <div className="ts-page-content">

          <div className="ts-page-intro">
            <div>
              <p className="ts-eyebrow">
                WELCOME TO TERRASPECTRA
              </p>

              <h2>{currentPage.title}</h2>
              <p>{currentPage.subtitle}</p>
            </div>
          </div>

          {/* Dashboard */}
          {activePage === 'dashboard' && (
            <Dashboard
              analytics={analytics}
              analyticsError={analyticsError}
              refreshAnalytics={fetchAnalytics}
              inference={inference}
              inferenceLoading={inferenceLoading}
              inferenceError={inferenceError}
              runInference={runInference}
            />
          )}

          {/* Farmer profile */}
          {activePage === 'profile' && (
            <FarmerProfile />
          )}

          {/* Other application pages */}
          {!['dashboard', 'profile'].includes(activePage) && (
            <FeaturePlaceholder page={activePage} />
          )}

          <footer className="ts-footer">
            <span>
              TerraSpectra · AI-Powered Smart Agriculture Platform
            </span>

            <span>
              Farmer Application · Development Version
            </span>
          </footer>
        </div>
      </main>
    </div>
  )
}

// Dashboard component
function Dashboard({
  analytics,
  analyticsError,
  refreshAnalytics,
  inference,
  inferenceLoading,
  inferenceError,
  runInference,
}) {
  return (
    <>
      <section className="ts-welcome-card">
        <div>
          <span>
            SMART FARMING • HEALTHIER CROPS
          </span>

          <h2>
            Grow better with intelligent farming.
          </h2>

          <p>
            Monitor crop health, understand farm conditions
            and make informed agricultural decisions.
          </p>
        </div>

        <div className="ts-welcome-art">
          <Sprout size={76} strokeWidth={1.2} />
        </div>
      </section>

      {/* Crop selection section */}
      <section className="ts-panel ts-crop-panel">
        <div className="ts-panel-heading">
          <div>
            <span className="ts-section-label">CROP LIBRARY</span>
            <h3>Explore Your Crops</h3>
            <p>Select a crop to access its farming tools in the next development stage.</p>
          </div>
        </div>

        <div className="ts-crop-grid">
          {[
            { name: 'Paddy', emoji: '🌾', note: 'Rice cultivation' },
            { name: 'Cotton', emoji: '🌱', note: 'Cotton farming' },
            { name: 'Chilli', emoji: '🌶️', note: 'Chilli cultivation' },
            { name: 'Maize', emoji: '🌽', note: 'Maize farming' },
            { name: 'Tomato', emoji: '🍅', note: 'Vegetable crop' },
            { name: 'Groundnut', emoji: '🥜', note: 'Oilseed crop' },
          ].map((crop) => (
            <article className="ts-crop-card" key={crop.name}>
              <div className="ts-crop-emoji">{crop.emoji}</div>
              <h4>{crop.name}</h4>
              <p>{crop.note}</p>
              <span>Crop tools coming soon</span>
            </article>
          ))}
        </div>
      </section>

      {/* Weather and precautions preview */}
      <section className="ts-farm-info-grid">
        <article className="ts-panel">
          <span className="ts-section-label">WEATHER MONITORING</span>
          <h3>Weather Overview</h3>
          <div className="ts-info-icon">🌤️</div>
          <p>Weather information will be displayed according to your farm location.</p>
          <span className="ts-info-status">Weather API integration planned</span>
        </article>

        <article className="ts-panel">
          <span className="ts-section-label">FARM SAFETY</span>
          <h3>General Precautions</h3>
          <ul className="ts-precaution-list">
            <li>Check the local weather forecast before irrigation.</li>
            <li>Avoid outdoor field activities during lightning or severe weather.</li>
            <li>Follow approved product labels and safety instructions when using pesticides.</li>
          </ul>
        </article>
      </section>


      <section className="ts-quick-actions">
        <div>
          <span className="ts-section-label">
            YOUR FARM OVERVIEW
          </span>

          <h3>Crop Health Analytics</h3>

          <p>
            Existing TerraSpectra hyperspectral research results.
          </p>
        </div>

        <button
          className="ts-secondary-button"
          onClick={refreshAnalytics}
        >
          Refresh analytics
        </button>
      </section>

      {analyticsError && (
        <div className="ts-message ts-message-warning">
          Could not load analytics: {analyticsError}.
          Check that the backend is running.
        </div>
      )}

      {analytics && (
        <>
          <div className="ts-stat-grid">
            <StatCard
              label="Total Pixels Analysed"
              value={
                analytics.total_valid_pixels?.toLocaleString() ?? '—'
              }
              note="Research dataset"
            />

            <StatCard
              label="Healthy Pixels"
              value={`${analytics.healthy_percentage ?? '—'}%`}
              note="Class 0"
            />

            <StatCard
              label="Stressed Pixels"
              value={`${analytics.stressed_percentage ?? '—'}%`}
              note="Class 1"
            />

            <StatCard
              label="Average Stress Probability"
              value={
                analytics.average_stress_probability ?? '—'
              }
              note="Model output"
            />
          </div>

          <section className="ts-panel">
            <div className="ts-panel-heading">
              <div>
                <h3>Crop Health Distribution</h3>
                <p>
                  Healthy and stressed pixels in the existing dataset
                </p>
              </div>

              <span className="ts-research-badge">
                Synthetic dataset
              </span>
            </div>

            <div className="ts-progress-row">
              <div className="ts-progress-label">
                <span>Healthy</span>
                <strong>
                  {analytics.healthy_percentage}%
                </strong>
              </div>

              <div className="ts-progress-track">
                <div
                  className="ts-progress-fill healthy"
                  style={{
                    width: `${analytics.healthy_percentage}%`,
                  }}
                />
              </div>
            </div>

            <div className="ts-progress-row">
              <div className="ts-progress-label">
                <span>Stressed</span>
                <strong>
                  {analytics.stressed_percentage}%
                </strong>
              </div>

              <div className="ts-progress-track">
                <div
                  className="ts-progress-fill stressed"
                  style={{
                    width: `${analytics.stressed_percentage}%`,
                  }}
                />
              </div>
            </div>

            <p className="ts-research-note">
              Research limitation: these results use synthetic
              hyperspectral data and are not validated for
              real-world crop diagnosis.
            </p>
          </section>
        </>
      )}

      {!analytics && !analyticsError && (
        <div className="ts-panel">
          <p>
            Loading your existing crop-health analytics...
          </p>
        </div>
      )}

      {/* Existing hyperspectral inference */}
      <section className="ts-panel ts-inference-panel">
        <div className="ts-panel-heading">
          <div>
            <h3>Hyperspectral AI Research Inference</h3>

            <p>
              Run the existing 3D-CNN on the stored research dataset.
            </p>
          </div>

          <button
            className="ts-primary-button"
            onClick={runInference}
            disabled={inferenceLoading}
          >
            {inferenceLoading
              ? 'Analyzing...'
              : 'Run AI Inference'}
          </button>
        </div>

        {inferenceError && (
          <div className="ts-message ts-message-warning">
            {inferenceError}
          </div>
        )}

        {inferenceLoading && (
          <p>
            AI model is processing the hyperspectral data...
          </p>
        )}

        {inference && (
          <div className="ts-inference-result">
            <div>
              <span>Healthy pixels</span>
              <strong>
                {inference.healthy_percentage}%
              </strong>
            </div>

            <div>
              <span>Stressed pixels</span>
              <strong>
                {inference.stressed_percentage}%
              </strong>
            </div>

            <div>
              <span>Model</span>
              <strong>{inference.model}</strong>
            </div>

            <p className="ts-research-note">
              Dataset type: {inference.dataset_type}.
              Real-world validation:{' '}
              {inference.real_world_validation ? 'Yes' : 'No'}.
            </p>
          </div>
        )}
      </section>
    </>
  )
}

// Dashboard statistic card
function StatCard({ label, value, note }) {
  return (
    <article className="ts-stat-card">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  )
}

// Placeholder pages for upcoming features
function FeaturePlaceholder({ page }) {
  const content = {
    scan: {
      icon: ScanLine,
      title: 'Plant health scanning',
      description:
        'The camera and photo-upload workflow will be developed here. It will use a separate RGB image model, not the existing hyperspectral model.',
      status: 'Camera scanning is planned for Day 24.',
    },

    weather: {
      icon: CloudSun,
      title: 'Weather and irrigation planning',
      description:
        'This page will show weather information and help farmers plan irrigation based on available farm details.',
      status: 'Weather integration is planned for Day 27.',
    },

    crops: {
      icon: Sprout,
      title: 'Smart crop recommendations',
      description:
        'Crop suggestions will consider soil, season, water availability, location and market information.',
      status: 'Crop planning is planned for Day 28.',
    },

    calendar: {
      icon: CalendarDays,
      title: 'Harvest and crop calendar',
      description:
        'Track planting dates, crop growth stages and expected harvest activities.',
      status: 'Calendar features are planned for Day 29.',
    },

    finance: {
      icon: Wallet,
      title: 'Farm expenses and profit',
      description:
        'Record farm expenses and income to calculate estimated costs and profit.',
      status: 'Farm finance is planned for Day 29.',
    },

    history: {
      icon: History,
      title: 'Plant scan history',
      description:
        'Previous plant scans and their results will be available here.',
      status: 'Scan history will be connected during feature integration.',
    },

    settings: {
      icon: Settings,
      title: 'Farmer settings',
      description:
        'Manage your preferred language and application settings here.',
      status: 'Settings will be developed in upcoming days.',
    },
  }

  const item = content[page]

  if (!item) return null

  const Icon = item.icon

  return (
    <section className="ts-feature-card">
      <div className="ts-feature-icon">
        <Icon size={34} />
      </div>

      <span className="ts-section-label">
        FEATURE WORKSPACE
      </span>

      <h3>{item.title}</h3>

      <p>{item.description}</p>

      <div className="ts-feature-status">
        {item.status}
      </div>
    </section>
  )
}

export default App
