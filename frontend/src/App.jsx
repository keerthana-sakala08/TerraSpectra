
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
  Sparkles,
} from 'lucide-react'

import Login from './Login'
import FarmerProfile from './FarmerProfile'
import PlantScanner from './PlantScanner'

import {
  WeatherIrrigation,
  CropPlanner,
} from './FarmPlanning'

import {
  HarvestCalendar,
  FarmFinance,
  DailyFarmTasks,
  Marketplace,
  OrderTracking,
  ScanHistory,
  AppSettings,
} from './FarmManagement'

import { FarmInsightsHub } from './FarmInsights'

import './App.css'

const API_URL =
  'http://127.0.0.1:8000/api/analytics/crop-health'

const INFERENCE_API_URL =
  'http://127.0.0.1:8000/api/inference/predict'

// ======================================================
// SIDEBAR NAVIGATION
// ======================================================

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
    id: 'daily',
    label: 'Daily Farm Tasks',
    icon: CalendarDays,
    group: 'FARM MANAGEMENT',
  },
  {
    id: 'marketplace',
    label: 'Marketplace',
    icon: Sprout,
    group: 'FARM MANAGEMENT',
  },
  {
    id: 'orders',
    label: 'Order Tracking',
    icon: Wallet,
    group: 'FARM MANAGEMENT',
  },
  {
    id: 'ai-tools',
    label: 'AI Tools',
    icon: Sparkles,
    group: 'AI TOOLS',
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

// ======================================================
// PAGE TITLES AND DESCRIPTIONS
// ======================================================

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

  daily: {
    title: 'Daily Farm Tasks',
    subtitle:
      'Plan and complete your next farm activities.',
  },

  marketplace: {
    title: 'Agriculture Marketplace',
    subtitle:
      'Browse farming supplies and add items to your demo cart.',
  },

  orders: {
    title: 'Order Tracking',
    subtitle:
      'Review orders placed through the TerraSpectra demo marketplace.',
  },

  'ai-tools': {
    title: 'AI Farming Intelligence Center',
    subtitle:
      'Explore intelligent farming assistance, crop health monitoring, yield estimation and farm reporting.',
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

// ======================================================
// CROP LIBRARY
// ======================================================

const cropList = [
  {
    name: 'Paddy',
    emoji: '🌾',
    note: 'Rice cultivation',
    image:
      'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=700&q=80',
  },

  {
    name: 'Cotton',
    emoji: '🌱',
    note: 'Cotton farming',
    image:
      'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=700&q=80',
  },

  {
    name: 'Chilli',
    emoji: '🌶️',
    note: 'Chilli cultivation',
    image:
      'https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?auto=format&fit=crop&w=700&q=80',
  },

  {
    name: 'Maize',
    emoji: '🌽',
    note: 'Maize farming',
    image:
      'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=700&q=80',
  },

  {
    name: 'Tomato',
    emoji: '🍅',
    note: 'Vegetable crop',
    image:
      'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=700&q=80',
  },

  {
    name: 'Groundnut',
    emoji: '🥜',
    note: 'Oilseed crop',
    image:
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=700&q=80',
  },
]

// ======================================================
// MAIN APPLICATION
// ======================================================

function App() {
  const [activePage, setActivePage] =
    useState('dashboard')

  const [isLoggedIn, setIsLoggedIn] = useState(
    sessionStorage.getItem('terraspectra_logged_in') ===
      'true'
  )

  const [farmer, setFarmer] = useState(() => {
    try {
      return JSON.parse(
        sessionStorage.getItem('terraspectra_farmer') ||
          'null'
      )
    } catch {
      return null
    }
  })

  const [selectedCrop, setSelectedCrop] = useState('')

  const [analytics, setAnalytics] = useState(null)

  const [analyticsError, setAnalyticsError] =
    useState('')

  const [inference, setInference] = useState(null)

  const [inferenceLoading, setInferenceLoading] =
    useState(false)

  const [inferenceError, setInferenceError] =
    useState('')

  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false)

  // ====================================================
  // LOGIN
  // ====================================================

  function handleLogin(user) {
    sessionStorage.setItem(
      'terraspectra_logged_in',
      'true'
    )

    sessionStorage.setItem(
      'terraspectra_farmer',
      JSON.stringify(user)
    )

    setFarmer(user)
    setIsLoggedIn(true)
    setActivePage('dashboard')
  }

  // ====================================================
  // LOGOUT
  // ====================================================

  function handleLogout() {
    sessionStorage.removeItem(
      'terraspectra_logged_in'
    )

    sessionStorage.removeItem(
      'terraspectra_farmer'
    )

    setFarmer(null)
    setIsLoggedIn(false)
    setActivePage('dashboard')
    setSelectedCrop('')
    setMobileMenuOpen(false)
  }

  // ====================================================
  // FETCH CROP ANALYTICS
  // ====================================================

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
        error.message ||
          'Unable to load analytics.'
      )
    }
  }

  // ====================================================
  // HYPERSPECTRAL AI INFERENCE
  // ====================================================

  async function runInference() {
    setInferenceLoading(true)
    setInferenceError('')
    setInference(null)

    try {
      const response = await fetch(
        INFERENCE_API_URL,
        {
          method: 'POST',
        }
      )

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
        error.message ||
          'Unable to run AI inference.'
      )
    } finally {
      setInferenceLoading(false)
    }
  }

  // ====================================================
  // LOAD ANALYTICS AFTER LOGIN
  // ====================================================

  useEffect(() => {
    if (isLoggedIn) {
      fetchAnalytics()
    }
  }, [isLoggedIn])

  // ====================================================
  // NAVIGATION
  // ====================================================

  function openPage(pageId) {
    setActivePage(pageId)
    setMobileMenuOpen(false)
  }

  // ====================================================
  // CROP SELECTION
  // ====================================================

  function handleCropSelect(cropName) {
    setSelectedCrop(cropName)
    setActivePage('scan')
    setMobileMenuOpen(false)
  }

  const currentPage =
    pageInfo[activePage] || pageInfo.dashboard

  const farmerName =
    farmer?.name || 'Farmer'

  // ====================================================
  // LOGIN SCREEN
  // ====================================================

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />
  }

  // ====================================================
  // MAIN APPLICATION UI
  // ====================================================

  return (
    <div className="ts-shell">

      {/* MOBILE MENU OVERLAY */}

      {mobileMenuOpen && (
        <button
          className="ts-mobile-overlay"
          aria-label="Close navigation"
          onClick={() =>
            setMobileMenuOpen(false)
          }
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={`ts-sidebar ${
          mobileMenuOpen
            ? 'ts-sidebar-open'
            : ''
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
            onClick={() =>
              setMobileMenuOpen(false)
            }
            aria-label="Close menu"
          >
            <X size={21} />
          </button>

        </div>

        <div className="ts-farm-label">
          FARMER WORKSPACE
        </div>

        {/* NAVIGATION GROUPS */}

        <nav className="ts-navigation">

          {[
            'MAIN MENU',
            'FARM MANAGEMENT',
            'AI TOOLS',
            'RECORDS',
          ].map((group) => (

            <div
              className="ts-nav-group"
              key={group}
            >

              <p className="ts-nav-heading">
                {group}
              </p>

              {navigation
                .filter(
                  (item) =>
                    item.group === group
                )
                .map((item) => {

                  const Icon = item.icon

                  return (
                    <button
                      key={item.id}
                      className={`ts-nav-link ${
                        activePage === item.id
                          ? 'active'
                          : ''
                      }`}
                      onClick={() =>
                        openPage(item.id)
                      }
                    >

                      <Icon size={19} />

                      <span>
                        {item.label}
                      </span>

                      {activePage ===
                        item.id && (
                        <ChevronRight size={16} />
                      )}

                    </button>
                  )
                })}

            </div>
          ))}

        </nav>

        {/* SIDEBAR BOTTOM */}

        <div className="ts-sidebar-bottom">

          <div className="ts-language-note">

            <Languages size={18} />

            <div>
              <strong>6 Languages</strong>
              <span>
                Multilingual support
              </span>
            </div>

          </div>

          <div className="ts-system-status">
            <span className="ts-status-dot" />
            TerraSpectra workspace
          </div>

        </div>

      </aside>

      {/* MAIN APPLICATION */}

      <main className="ts-main">

        {/* TOP NAVIGATION */}

        <header className="ts-topbar">

          <div className="ts-topbar-left">

            <button
              className="ts-menu-button"
              onClick={() =>
                setMobileMenuOpen(true)
              }
              aria-label="Open navigation"
            >
              <Menu size={22} />
            </button>

            <div>

              <span className="ts-breadcrumb">
                TERRASPECTRA / FARMER APP
              </span>

              <h1>
                {currentPage.title}
              </h1>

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
                {farmerName
                  .charAt(0)
                  .toUpperCase()}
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

        {/* PAGE CONTENT */}

        <div className="ts-page-content">

          {/* PAGE INTRODUCTION */}

          <div className="ts-page-intro">

            <div>

              <p className="ts-eyebrow">
                WELCOME TO TERRASPECTRA
              </p>

              <h2>
                {currentPage.title}
              </h2>

              <p>
                {currentPage.subtitle}
              </p>

            </div>

          </div>

          {/* DASHBOARD */}

          {activePage === 'dashboard' && (

            <Dashboard
              onSelectCrop={handleCropSelect}
              analytics={analytics}
              analyticsError={analyticsError}
              refreshAnalytics={fetchAnalytics}
              inference={inference}
              inferenceLoading={inferenceLoading}
              inferenceError={inferenceError}
              runInference={runInference}
            />

          )}

          {/* PLANT SCANNER */}

          {activePage === 'scan' && (
            <PlantScanner
              selectedCrop={selectedCrop}
            />
          )}

          {/* FARMER PROFILE */}

          {activePage === 'profile' && (
            <FarmerProfile />
          )}

          {/* ALL OTHER PAGES */}

          {![
            'dashboard',
            'scan',
            'profile',
          ].includes(activePage) && (

            <FeaturePlaceholder
              page={activePage}
              analytics={analytics}
              farmer={farmer}
            />

          )}

          {/* FOOTER */}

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

// ======================================================
// DASHBOARD COMPONENT
// ======================================================

function Dashboard({
  onSelectCrop,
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

      {/* WELCOME CARD */}

      <section className="ts-welcome-card">

        <div>

          <span>
            SMART FARMING • HEALTHIER CROPS
          </span>

          <h2>
            Grow better with intelligent farming.
          </h2>

          <p>
            Monitor crop health, understand farm
            conditions and make informed
            agricultural decisions.
          </p>

        </div>

        <div className="ts-welcome-art">
          <Sprout
            size={76}
            strokeWidth={1.2}
          />
        </div>

      </section>

      {/* CROP LIBRARY */}

      <section className="ts-panel ts-crop-panel">

        <div className="ts-panel-heading">

          <div>

            <span className="ts-section-label">
              CROP LIBRARY
            </span>

            <h3>Select Your Crop</h3>

            <p>
              Choose a crop to open its plant scanner.
            </p>

          </div>

        </div>

        <div className="ts-crop-grid">

          {cropList.map((crop) => (

            <button
              type="button"
              className="ts-crop-card"
              key={crop.name}
              onClick={() =>
                onSelectCrop(crop.name)
              }
              style={{
                padding: 0,
                overflow: 'hidden',
                textAlign: 'left',
              }}
            >

              <img
                src={crop.image}
                alt={`${crop.name} crop`}
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.src =
                    'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=700&q=80'
                }}
                style={{
                  width: '100%',
                  height: 125,
                  objectFit: 'cover',
                  display: 'block',
                  borderRadius:
                    '12px 12px 0 0',
                }}
              />

              <div
                style={{
                  padding: '12px 14px',
                }}
              >

                <span className="ts-crop-emoji">
                  {crop.emoji}
                </span>

                <strong>
                  {crop.name}
                </strong>

                <small>
                  {crop.note}
                </small>

                <span className="ts-crop-action">
                  Scan this crop →
                </span>

              </div>

            </button>

          ))}

        </div>

      </section>

      {/* ANALYTICS HEADING */}

      <section className="ts-quick-actions">

        <div>

          <span className="ts-section-label">
            YOUR FARM OVERVIEW
          </span>

          <h3>
            Crop Health Analytics
          </h3>

          <p>
            Existing TerraSpectra hyperspectral
            research results.
          </p>

        </div>

        <button
          className="ts-secondary-button"
          onClick={refreshAnalytics}
        >
          Refresh analytics
        </button>

      </section>

      {/* ANALYTICS ERROR */}

      {analyticsError && (

        <div className="ts-message ts-message-warning">

          Could not load analytics: {analyticsError}.
          Check that the backend is running.

        </div>

      )}

      {/* ANALYTICS RESULTS */}

      {analytics && (

        <>

          <div className="ts-stat-grid">

            <StatCard
              label="Total Pixels Analysed"
              value={
                analytics.total_valid_pixels
                  ?.toLocaleString() ?? '—'
              }
              note="Research dataset"
            />

            <StatCard
              label="Healthy Pixels"
              value={`${
                analytics.healthy_percentage ?? '—'
              }%`}
              note="Class 0"
            />

            <StatCard
              label="Stressed Pixels"
              value={`${
                analytics.stressed_percentage ?? '—'
              }%`}
              note="Class 1"
            />

            <StatCard
              label="Average Stress Probability"
              value={
                analytics.average_stress_probability ??
                '—'
              }
              note="Model output"
            />

          </div>

          {/* HEALTH DISTRIBUTION */}

          <section className="ts-panel">

            <div className="ts-panel-heading">

              <div>

                <h3>
                  Crop Health Distribution
                </h3>

                <p>
                  Healthy and stressed pixels
                  in the existing dataset.
                </p>

              </div>

              <span className="ts-research-badge">
                Synthetic dataset
              </span>

            </div>

            {/* HEALTHY */}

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
                    width: `${
                      analytics.healthy_percentage
                    }%`,
                  }}
                />

              </div>

            </div>

            {/* STRESSED */}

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
                    width: `${
                      analytics.stressed_percentage
                    }%`,
                  }}
                />

              </div>

            </div>

            <p className="ts-research-note">
              Research limitation: these results
              use synthetic hyperspectral data and
              are not validated for real-world crop
              diagnosis.
            </p>

          </section>

        </>

      )}

      {/* ANALYTICS LOADING */}

      {!analytics && !analyticsError && (

        <div className="ts-panel">

          <p>
            Loading your existing crop-health analytics...
          </p>

        </div>

      )}

      {/* HYPERSPECTRAL INFERENCE */}

      <section className="ts-panel ts-inference-panel">

        <div className="ts-panel-heading">

          <div>

            <h3>
              Hyperspectral AI Research Inference
            </h3>

            <p>
              Run the existing 3D-CNN on the
              stored research dataset.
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

        {/* INFERENCE ERROR */}

        {inferenceError && (

          <div className="ts-message ts-message-warning">
            {inferenceError}
          </div>

        )}

        {/* INFERENCE LOADING */}

        {inferenceLoading && (

          <p>
            AI model is processing the hyperspectral data...
          </p>

        )}

        {/* INFERENCE RESULT */}

        {inference && (

          <div className="ts-inference-result">

            <div>

              <span>
                Healthy pixels
              </span>

              <strong>
                {inference.healthy_percentage}%
              </strong>

            </div>

            <div>

              <span>
                Stressed pixels
              </span>

              <strong>
                {inference.stressed_percentage}%
              </strong>

            </div>

            <div>

              <span>
                Model
              </span>

              <strong>
                {inference.model}
              </strong>

            </div>

            <p className="ts-research-note">

              Dataset type: {inference.dataset_type}.

              Real-world validation:{' '}
              {inference.real_world_validation
                ? 'Yes'
                : 'No'}.

            </p>

          </div>

        )}

      </section>

    </>
  )
}

// ======================================================
// DASHBOARD STATISTICS CARD
// ======================================================

function StatCard({
  label,
  value,
  note,
}) {

  return (

    <article className="ts-stat-card">

      <span>
        {label}
      </span>

      <strong>
        {value}
      </strong>

      <small>
        {note}
      </small>

    </article>

  )
}

// ======================================================
// ALL OTHER FEATURE PAGES
// ======================================================

function FeaturePlaceholder({
  page,
  analytics,
  farmer,
}) {

  // AI TOOLS WORKSPACE

  if (page === 'ai-tools') {

    return (
      <FarmInsightsHub
        analytics={analytics}
        farmer={farmer}
      />
    )

  }

  // HARVEST CALENDAR

  if (page === 'calendar') {
    return <HarvestCalendar />
  }

  // FARM FINANCE

  if (page === 'finance') {
    return <FarmFinance />
  }

  // DAILY FARM TASKS

  if (page === 'daily') {
    return <DailyFarmTasks />
  }

  // MARKETPLACE

  if (page === 'marketplace') {
    return <Marketplace />
  }

  // ORDER TRACKING

  if (page === 'orders') {
    return <OrderTracking />
  }

  // SCAN HISTORY

  if (page === 'history') {
    return <ScanHistory />
  }

  // SETTINGS

  if (page === 'settings') {
    return <AppSettings />
  }

  // WEATHER AND IRRIGATION

  if (page === 'weather') {
    return <WeatherIrrigation />
  }

  // CROP PLANNER

  if (page === 'crops') {
    return <CropPlanner />
  }

  return null
}

export default App
