
import { useEffect, useState } from 'react'
import {
  CloudSun, Droplets, Wind, Thermometer,
  CloudRain, Sprout, RefreshCw, AlertTriangle,
  CalendarDays, CheckCircle2
} from 'lucide-react'
import './FarmPlanning.css'

const weatherCode = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Depositing rime fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Heavy drizzle',
  61: 'Light rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  80: 'Rain showers',
  81: 'Moderate showers',
  82: 'Heavy showers',
  95: 'Thunderstorm',
}

export function WeatherIrrigation() {
  const [location, setLocation] = useState('Guntur')
  const [weather, setWeather] = useState(null)
  const [soilMoisture, setSoilMoisture] = useState(40)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function loadWeather() {
    if (!location.trim()) {
      setError('Please enter a location.')
      return
    }

    setLoading(true)
    setError('')
    setWeather(null)

    try {
      const geoUrl =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(location)}&count=1&language=en&format=json`

      const geoResponse = await fetch(geoUrl)

      if (!geoResponse.ok) {
        throw new Error('Unable to find the location.')
      }

      const geoData = await geoResponse.json()
      const place = geoData.results?.[0]

      if (!place) {
        throw new Error('Location not found. Try another city.')
      }

      const forecastUrl =
        `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m&daily=precipitation_probability_max,precipitation_sum,et0_fao_evapotranspiration&timezone=auto&forecast_days=3`

      const forecastResponse = await fetch(forecastUrl)

      if (!forecastResponse.ok) {
        throw new Error('Unable to load weather forecast.')
      }

      const forecast = await forecastResponse.json()

      setWeather({
        place: `${place.name}, ${place.admin1 || place.country}`,
        current: forecast.current,
        daily: forecast.daily,
      })
    } catch (err) {
      setError(err.message || 'Weather service unavailable.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadWeather()
  }, [])

  const rainProbability =
    weather?.daily?.precipitation_probability_max?.[0] ?? 0

  let irrigationAdvice = 'Check the soil before deciding to irrigate.'

  if (soilMoisture < 25) {
    irrigationAdvice = rainProbability >= 60
      ? 'Soil moisture is low, but rain is likely. Recheck soil before irrigating.'
      : 'Soil moisture is low. Consider irrigation based on crop stage and local guidance.'
  } else if (soilMoisture < 40) {
    irrigationAdvice = rainProbability >= 60
      ? 'Rain is expected. Monitor soil moisture before irrigation.'
      : 'Monitor the root zone and consider irrigation if the crop needs water.'
  } else {
    irrigationAdvice = 'Soil moisture is currently adequate for this demo threshold. Continue monitoring.'
  }

  if (weather?.current?.precipitation > 0) {
    irrigationAdvice = 'Rainfall is currently reported. Check field conditions before adding irrigation.'
  }

  return (
    <div className="fp-page">
      <section className="fp-panel">
        <div className="fp-heading">
          <div>
            <span className="fp-eyebrow">LIVE WEATHER</span>
            <h2>Weather Monitoring</h2>
            <p>Check current weather and the next three days.</p>
          </div>
          <CloudSun size={38} />
        </div>

        <div className="fp-search">
          <input
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Enter city, e.g. Guntur"
            onKeyDown={(e) => e.key === 'Enter' && loadWeather()}
          />
          <button onClick={loadWeather} disabled={loading}>
            <RefreshCw size={16} />
            {loading ? 'Loading...' : 'Get Weather'}
          </button>
        </div>

        {error && <div className="fp-error">{error}</div>}

        {loading && <p>Loading weather information...</p>}

        {weather && (
          <>
            <p className="fp-location">{weather.place}</p>

            <div className="fp-weather-grid">
              <WeatherCard
                icon={<Thermometer />}
                label="Temperature"
                value={`${weather.current.temperature_2m} °C`}
              />
              <WeatherCard
                icon={<Droplets />}
                label="Humidity"
                value={`${weather.current.relative_humidity_2m}%`}
              />
              <WeatherCard
                icon={<Wind />}
                label="Wind speed"
                value={`${weather.current.wind_speed_10m} km/h`}
              />
              <WeatherCard
                icon={<CloudRain />}
                label="Rainfall"
                value={`${weather.current.precipitation} mm`}
              />
            </div>

            <div className="fp-condition">
              <CloudSun size={24} />
              <div>
                <strong>
                  {weatherCode[weather.current.weather_code] || 'Weather conditions'}
                </strong>
                <span>Current weather condition</span>
              </div>
            </div>

            <h3 className="fp-subheading">Three-day forecast</h3>

            <div className="fp-forecast">
              {weather.daily.time.map((day, index) => (
                <article className="fp-day" key={day}>
                  <strong>
                    {new Date(day + 'T12:00:00').toLocaleDateString(
                      'en-IN',
                      { weekday: 'short', day: 'numeric', month: 'short' }
                    )}
                  </strong>
                  <CloudRain size={22} />
                  <span>
                    Rain chance: {weather.daily.precipitation_probability_max[index] ?? 0}%
                  </span>
                  <span>
                    Rain: {weather.daily.precipitation_sum[index] ?? 0} mm
                  </span>
                  <span>
                    ET₀: {weather.daily.et0_fao_evapotranspiration[index] ?? 0} mm
                  </span>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      <section className="fp-panel">
        <div className="fp-heading">
          <div>
            <span className="fp-eyebrow">SMART FARM MANAGEMENT</span>
            <h2>Irrigation Assistant</h2>
            <p>Enter your measured soil moisture to get a basic suggestion.</p>
          </div>
          <Droplets size={38} />
        </div>

        <label className="fp-label">
          Soil moisture: <strong>{soilMoisture}%</strong>
        </label>

        <input
          className="fp-slider"
          type="range"
          min="0"
          max="100"
          value={soilMoisture}
          onChange={(e) => setSoilMoisture(Number(e.target.value))}
        />

        <div className="fp-range-labels">
          <span>Dry (0%)</span>
          <span>Wet (100%)</span>
        </div>

        <div className="fp-advice">
          <AlertTriangle size={22} />
          <div>
            <strong>Irrigation guidance</strong>
            <p>{irrigationAdvice}</p>
            {weather && (
              <small>
                Today's rain probability: {rainProbability}%
              </small>
            )}
          </div>
        </div>

        <p className="fp-disclaimer">
          This is a basic decision-support demonstration. Actual irrigation
          depends on crop, soil, root depth, growth stage and field measurements.
        </p>
      </section>
    </div>
  )
}

function WeatherCard({ icon, label, value }) {
  return (
    <article className="fp-weather-card">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  )
}

export function CropPlanner() {
  const [soil, setSoil] = useState('Red Soil')
  const [season, setSeason] = useState('Kharif')
  const [water, setWater] = useState('Medium')
  const [location, setLocation] = useState('Andhra Pradesh')

  const cropRules = [
    {
      crop: 'Paddy',
      soils: ['Clay Soil', 'Alluvial Soil'],
      seasons: ['Kharif'],
      water: ['High'],
      reason: 'Often grown in water-available fields during the monsoon season.'
    },
    {
      crop: 'Groundnut',
      soils: ['Red Soil', 'Sandy Soil'],
      seasons: ['Kharif', 'Rabi'],
      water: ['Low', 'Medium'],
      reason: 'Can suit well-drained soils with suitable moisture.'
    },
    {
      crop: 'Maize',
      soils: ['Red Soil', 'Alluvial Soil', 'Black Soil'],
      seasons: ['Kharif', 'Rabi', 'Summer'],
      water: ['Medium', 'High'],
      reason: 'A possible option where soil drainage and water are suitable.'
    },
    {
      crop: 'Chilli',
      soils: ['Red Soil', 'Black Soil'],
      seasons: ['Kharif', 'Rabi'],
      water: ['Medium'],
      reason: 'Requires suitable drainage and careful crop management.'
    },
    {
      crop: 'Cotton',
      soils: ['Black Soil', 'Red Soil'],
      seasons: ['Kharif'],
      water: ['Medium', 'Low'],
      reason: 'A possible option in suitable warm-season growing conditions.'
    },
    {
      crop: 'Tomato',
      soils: ['Red Soil', 'Alluvial Soil'],
      seasons: ['Rabi', 'Summer'],
      water: ['Medium', 'High'],
      reason: 'Needs regular moisture and good drainage.'
    },
    {
      crop: 'Onion',
      soils: ['Red Soil', 'Alluvial Soil'],
      seasons: ['Rabi', 'Summer'],
      water: ['Low', 'Medium'],
      reason: 'Needs well-drained soil and carefully managed irrigation.'
    },
    {
      crop: 'Turmeric',
      soils: ['Red Soil', 'Alluvial Soil'],
      seasons: ['Kharif'],
      water: ['High', 'Medium'],
      reason: 'Requires a long growing period and adequate moisture.'
    },
  ]

  const recommendations = cropRules.filter((item) =>
    item.soils.includes(soil) &&
    item.seasons.includes(season) &&
    item.water.includes(water)
  )

  return (
    <div className="fp-page">
      <section className="fp-panel">
        <div className="fp-heading">
          <div>
            <span className="fp-eyebrow">SMART AGRICULTURE</span>
            <h2>Crop Recommendation Planner</h2>
            <p>Choose your farm conditions to explore suitable crop options.</p>
          </div>
          <Sprout size={38} />
        </div>

        <div className="fp-form-grid">
          <label>
            Farm location
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Enter your district or state"
            />
          </label>

          <label>
            Soil type
            <select value={soil} onChange={(e) => setSoil(e.target.value)}>
              <option>Red Soil</option>
              <option>Black Soil</option>
              <option>Sandy Soil</option>
              <option>Alluvial Soil</option>
              <option>Clay Soil</option>
            </select>
          </label>

          <label>
            Growing season
            <select value={season} onChange={(e) => setSeason(e.target.value)}>
              <option>Kharif</option>
              <option>Rabi</option>
              <option>Summer</option>
            </select>
          </label>

          <label>
            Water availability
            <select value={water} onChange={(e) => setWater(e.target.value)}>
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </label>
        </div>

        <div className="fp-results-heading">
          <div>
            <span className="fp-eyebrow">PLANNER RESULTS</span>
            <h3>Suggested crops</h3>
          </div>
          <span className="fp-count">{recommendations.length} options</span>
        </div>

        {recommendations.length > 0 ? (
          <div className="fp-crop-grid">
            {recommendations.map((item) => (
              <article className="fp-crop-card" key={item.crop}>
                <Sprout size={25} />
                <h3>{item.crop}</h3>
                <p>{item.reason}</p>
                <span><CheckCircle2 size={15} /> Matches selected filters</span>
              </article>
            ))}
          </div>
        ) : (
          <div className="fp-empty">
            <AlertTriangle size={24} />
            <p>
              No matching sample crop rule. Try changing the soil, season or
              water availability filters.
            </p>
          </div>
        )}

        <div className="fp-advice">
          <CalendarDays size={22} />
          <div>
            <strong>Before choosing a crop</strong>
            <p>
              Confirm local sowing dates, soil test results, irrigation supply,
              seed availability and market demand with your local agriculture
              extension officer.
            </p>
          </div>
        </div>

        <p className="fp-disclaimer">
          {location ? `Location entered: ${location}. ` : ''}
          These are illustrative rule-based suggestions, not a validated
          location-specific crop prediction.
        </p>
      </section>
    </div>
  )
}
