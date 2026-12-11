
import React, { useState } from 'react'
import './FarmInsights.css'

const tabs = [
  { id: 'assistant', icon: '✦', label: 'AI Assistant', desc: 'Farming guidance' },
  { id: 'healthmap', icon: '▦', label: 'Crop Health Map', desc: 'Field monitoring' },
  { id: 'yield', icon: '↗', label: 'Yield Prediction', desc: 'Farm estimates' },
  { id: 'reports', icon: '▤', label: 'Farm Reports', desc: 'Download reports' },
]

function getAnalytics(analytics) {
  const healthy = Number(
    analytics?.healthy_percentage ??
    analytics?.healthyPercentage ??
    86.41
  )
  const stressed = Number(
    analytics?.stressed_percentage ??
    analytics?.stressedPercentage ??
    13.59
  )

  return { healthy, stressed }
}

function AssistantPanel() {
  const [question, setQuestion] = useState('')
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Welcome to TerraSpectra! Ask me about crop health, irrigation, soil, pests, fertilizers or farming practices.'
    }
  ])

  const suggestions = [
    'How can I improve soil health?',
    'Why are my crop leaves yellow?',
    'How should I manage irrigation?',
    'How can I prevent pest damage?'
  ]

  function getAnswer(value) {
    const q = value.toLowerCase()

    if (q.includes('water') || q.includes('irrigation')) {
      return 'Irrigation depends on crop type, soil moisture and weather. Check the soil before watering, avoid waterlogging and use suitable irrigation methods. Follow local agricultural recommendations for your crop.'
    }

    if (q.includes('yellow') || q.includes('leaf')) {
      return 'Yellow leaves may be caused by nutrient deficiency, overwatering, pests or disease. Check the older and younger leaves, inspect the underside for insects and consider a soil test before selecting treatment.'
    }

    if (q.includes('pest') || q.includes('insect')) {
      return 'Inspect the leaves, stems and underside of plants for pest activity. Remove badly affected plant material where appropriate. Identify the pest before selecting any pesticide and follow its label and local agricultural guidance.'
    }

    if (q.includes('soil') || q.includes('fertilizer')) {
      return 'A soil test helps identify pH and nutrient levels. Select fertilizer according to the test results, crop type and growth stage. Avoid applying excess fertilizer.'
    }

    if (q.includes('rain') || q.includes('weather')) {
      return 'Check your local forecast before irrigation or spraying. Ensure good drainage during heavy rainfall and avoid spraying when rain or strong wind is expected.'
    }

    if (q.includes('harvest') || q.includes('yield')) {
      return 'Monitor crop maturity, moisture and local harvesting conditions. Keep records of sowing dates, inputs and harvest quantities to improve future farm planning.'
    }

    return 'I can provide general farming guidance. Please include your crop name, location or growing conditions and describe the issue in more detail.'
  }

  function sendMessage(text = question) {
    const value = text.trim()
    if (!value) return

    setMessages(prev => [
      ...prev,
      { role: 'user', text: value },
      { role: 'assistant', text: getAnswer(value) }
    ])
    setQuestion('')
  }

  return (
    <div className="fi-panel">
      <div className="fi-section-heading">
        <div>
          <span className="fi-eyebrow">SMART FARMING SUPPORT</span>
          <h2>AI Farmer Assistant</h2>
          <p>Get general guidance for your everyday farming questions.</p>
        </div>
        <div className="fi-online"><span /> Assistant ready</div>
      </div>

      <div className="fi-assistant-layout">
        <div className="fi-chat-card">
          <div className="fi-chat-header">
            <div className="fi-avatar">✦</div>
            <div>
              <strong>TerraSpectra Assistant</strong>
              <small>Farming knowledge assistant</small>
            </div>
          </div>

          <div className="fi-chat-messages">
            {messages.map((message, index) => (
              <div className={`fi-chat-message ${message.role}`} key={index}>
                <span>{message.role === 'user' ? 'YOU' : 'TERRASPECTRA'}</span>
                <p>{message.text}</p>
              </div>
            ))}
          </div>

          <form
            className="fi-chat-form"
            onSubmit={event => {
              event.preventDefault()
              sendMessage()
            }}
          >
            <input
              value={question}
              onChange={event => setQuestion(event.target.value)}
              placeholder="Ask your farming question..."
            />
            <button type="submit">Send ↗</button>
          </form>
        </div>

        <aside className="fi-suggestion-card">
          <span className="fi-eyebrow">QUICK QUESTIONS</span>
          <h3>How can I help?</h3>
          <p>Choose a topic to start a conversation.</p>
          {suggestions.map(item => (
            <button
              className="fi-suggestion"
              key={item}
              onClick={() => sendMessage(item)}
            >
              <span>✦</span>{item}<b>→</b>
            </button>
          ))}
          <div className="fi-tip">
            <strong>Farming tip</strong>
            <p>Keep regular records of crop conditions, irrigation and field observations.</p>
          </div>
        </aside>
      </div>

      <p className="fi-disclaimer">
        This is a rule-based demonstration assistant, not a live AI model or a verified crop diagnosis service.
      </p>
    </div>
  )
}

function HealthMapPanel({ analytics }) {
  const { healthy, stressed } = getAnalytics(analytics)

  const cells = Array.from({ length: 100 }, (_, index) => {
    const value = (index * 37 + 17) % 100
    return value < healthy ? 'healthy' : 'stressed'
  })

  return (
    <div className="fi-panel">
      <div className="fi-section-heading">
        <div>
          <span className="fi-eyebrow">FIELD INTELLIGENCE</span>
          <h2>Crop Health Map</h2>
          <p>Explore the available crop-health summary.</p>
        </div>
        <span className="fi-tag">Research overview</span>
      </div>

      <div className="fi-stat-grid">
        <div className="fi-stat-card">
          <span className="fi-stat-icon green">✓</span>
          <small>Healthy crop percentage</small>
          <strong>{healthy.toFixed(2)}%</strong>
          <span className="fi-stat-caption">Healthy category</span>
        </div>
        <div className="fi-stat-card">
          <span className="fi-stat-icon amber">!</span>
          <small>Stressed crop percentage</small>
          <strong>{stressed.toFixed(2)}%</strong>
          <span className="fi-stat-caption">Stressed category</span>
        </div>
        <div className="fi-stat-card">
          <span className="fi-stat-icon blue">▦</span>
          <small>Visualization cells</small>
          <strong>100</strong>
          <span className="fi-stat-caption">Illustrative grid</span>
        </div>
      </div>

      <div className="fi-map-layout">
        <div className="fi-card fi-field-card">
          <div className="fi-card-heading">
            <div>
              <h3>Field Health Visualization</h3>
              <p>Illustrative healthy and stressed zones</p>
            </div>
            <span className="fi-tag">10 × 10 grid</span>
          </div>

          <div className="fi-field-grid">
            {cells.map((cell, index) => (
              <div
                key={index}
                className={`fi-field-cell ${cell}`}
                title={cell === 'healthy' ? 'Illustrative healthy zone' : 'Illustrative stressed zone'}
              />
            ))}
          </div>

          <div className="fi-map-legend">
            <span><i className="fi-legend-healthy" /> Healthy</span>
            <span><i className="fi-legend-stressed" /> Stressed</span>
          </div>
        </div>

        <div className="fi-card fi-health-details">
          <h3>Health Summary</h3>
          <div className="fi-progress-label">
            <span>Healthy</span><strong>{healthy.toFixed(2)}%</strong>
          </div>
          <div className="fi-progress">
            <span style={{ width: `${Math.max(0, Math.min(100, healthy))}%` }} />
          </div>

          <div className="fi-progress-label">
            <span>Stressed</span><strong>{stressed.toFixed(2)}%</strong>
          </div>
          <div className="fi-progress stressed">
            <span style={{ width: `${Math.max(0, Math.min(100, stressed))}%` }} />
          </div>

          <div className="fi-tip">
            <strong>Monitoring recommendation</strong>
            <p>Inspect stressed areas in the field and verify crop symptoms before taking action.</p>
          </div>
        </div>
      </div>

      <p className="fi-disclaimer">
        The grid is illustrative and not GPS-based or georeferenced. It does not represent actual individual field pixels. Percentages use available analytics or sample fallback values.
      </p>
    </div>
  )
}

function YieldPanel() {
  const [crop, setCrop] = useState('Rice')
  const [acres, setAcres] = useState('2')
  const [yieldPerAcre, setYieldPerAcre] = useState('25')
  const [price, setPrice] = useState('2500')
  const [cost, setCost] = useState('20000')

  const area = Math.max(0, Number(acres) || 0)
  const production = area * Math.max(0, Number(yieldPerAcre) || 0)
  const revenue = production * Math.max(0, Number(price) || 0)
  const expenses = area * Math.max(0, Number(cost) || 0)
  const profit = revenue - expenses

  const money = value => '₹' + value.toLocaleString('en-IN', {
    maximumFractionDigits: 2
  })

  return (
    <div className="fi-panel">
      <div className="fi-section-heading">
        <div>
          <span className="fi-eyebrow">FARM ECONOMICS</span>
          <h2>Yield Prediction Dashboard</h2>
          <p>Estimate your crop production and financial outcomes.</p>
        </div>
        <span className="fi-tag">Interactive calculator</span>
      </div>

      <div className="fi-yield-layout">
        <div className="fi-card fi-input-card">
          <div className="fi-card-heading">
            <div>
              <h3>Farm Details</h3>
              <p>Enter your expected farm values.</p>
            </div>
            <span>✎</span>
          </div>

          <label className="fi-field-label">
            Crop type
            <select value={crop} onChange={e => setCrop(e.target.value)}>
              {['Rice', 'Wheat', 'Maize', 'Cotton', 'Tomato', 'Chilli', 'Potato', 'Sugarcane'].map(item => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label className="fi-field-label">
            Cultivated area (acres)
            <input type="number" min="0" value={acres} onChange={e => setAcres(e.target.value)} />
          </label>

          <label className="fi-field-label">
            Expected yield per acre (quintals)
            <input type="number" min="0" value={yieldPerAcre} onChange={e => setYieldPerAcre(e.target.value)} />
          </label>

          <label className="fi-field-label">
            Selling price per quintal (₹)
            <input type="number" min="0" value={price} onChange={e => setPrice(e.target.value)} />
          </label>

          <label className="fi-field-label">
            Estimated cost per acre (₹)
            <input type="number" min="0" value={cost} onChange={e => setCost(e.target.value)} />
          </label>
        </div>

        <div className="fi-results-card">
          <span className="fi-eyebrow">ESTIMATED FARM OUTCOME</span>
          <h3>{crop} production summary</h3>
          <div className="fi-production">
            <span>Expected total production</span>
            <strong>{production.toFixed(2)} <small>quintals</small></strong>
          </div>

          <div className="fi-result-row">
            <span>Expected revenue</span>
            <strong>{money(revenue)}</strong>
          </div>
          <div className="fi-result-row">
            <span>Estimated expenses</span>
            <strong>{money(expenses)}</strong>
          </div>
          <div className="fi-result-row total">
            <span>Estimated {profit >= 0 ? 'profit' : 'loss'}</span>
            <strong>{money(Math.abs(profit))}</strong>
          </div>

          <div className={`fi-profit-banner ${profit < 0 ? 'loss' : ''}`}>
            <span>{profit >= 0 ? 'Estimated positive margin' : 'Estimated negative margin'}</span>
            <strong>{money(profit)}</strong>
          </div>
        </div>
      </div>

      <p className="fi-disclaimer">
        This is a mathematical calculator based on your inputs, not a trained machine-learning yield prediction. Actual harvest and market prices may differ.
      </p>
    </div>
  )
}

function ReportsPanel({ analytics, farmer }) {
  const { healthy, stressed } = getAnalytics(analytics)
  const name = farmer?.name || farmer?.fullName || 'TerraSpectra Farmer'

  return (
    <div className="fi-panel">
      <div className="fi-section-heading fi-no-print">
        <div>
          <span className="fi-eyebrow">DOCUMENT CENTER</span>
          <h2>Farm Reports</h2>
          <p>Prepare a printable report of your farm information.</p>
        </div>
        <button className="fi-primary-button" onClick={() => window.print()}>
          ↓ Save as PDF
        </button>
      </div>

      <div className="fi-report-paper">
        <div className="fi-report-top">
          <div className="fi-report-logo">T</div>
          <div>
            <h1>TerraSpectra</h1>
            <p>Smart Agriculture Intelligence Platform</p>
          </div>
          <span className="fi-report-label">FARM REPORT</span>
        </div>

        <div className="fi-report-rule" />

        <div className="fi-report-intro">
          <span className="fi-eyebrow">PROJECT FARM SUMMARY</span>
          <h2>Crop Health & Farm Overview</h2>
          <p>Generated on {new Date().toLocaleDateString('en-IN')}</p>
        </div>

        <div className="fi-report-section">
          <h3>01 / Farmer Information</h3>
          <div className="fi-report-info">
            <span>Farmer name</span><strong>{name}</strong>
            <span>Report date</span><strong>{new Date().toLocaleDateString('en-IN')}</strong>
          </div>
        </div>

        <div className="fi-report-section">
          <h3>02 / Crop Health Summary</h3>
          <div className="fi-report-metrics">
            <div><span>Healthy</span><strong>{healthy.toFixed(2)}%</strong></div>
            <div><span>Stressed</span><strong>{stressed.toFixed(2)}%</strong></div>
          </div>
          <p>These values represent the available project analytics or sample fallback values.</p>
        </div>

        <div className="fi-report-section">
          <h3>03 / Platform Capabilities</h3>
          <ul>
            <li>Hyperspectral crop-health analysis research workflow</li>
            <li>Crop monitoring and field visualization</li>
            <li>Farm planning and yield estimation tools</li>
            <li>Digital farming information and reporting</li>
          </ul>
        </div>

        <div className="fi-report-footer">
          <strong>TerraSpectra</strong>
          <p>Technology-enabled support for smarter agriculture.</p>
          <small>Informational project report. Not a certified field inspection or agricultural assessment.</small>
        </div>
      </div>

      <p className="fi-disclaimer fi-no-print">
        Select Save as PDF in the browser print dialog. You can also choose a printer if required.
      </p>
    </div>
  )
}

export function FarmInsightsHub({ initialTab = 'assistant', analytics, farmer }) {
  const [activeTab, setActiveTab] = useState(initialTab)

  const panelProps = { analytics, farmer }

  return (
    <section className="fi-workspace">
      <div className="fi-hero">
        <div className="fi-hero-content">
          <span className="fi-hero-label">✦ TERRASPECTRA INTELLIGENCE</span>
          <h1>AI Farming Tools</h1>
          <p>Monitor crop conditions, explore farming insights and plan smarter farm decisions in one workspace.</p>
        </div>
        <div className="fi-hero-decoration">✳</div>
      </div>

      <div className="fi-tab-shell">
        <div className="fi-tab-heading">
          <div>
            <span className="fi-eyebrow">YOUR WORKSPACE</span>
            <h3>Intelligence Center</h3>
          </div>
          <span className="fi-tools-count">04 TOOLS</span>
        </div>

        <div className="fi-tabs" role="tablist" aria-label="AI farming tools">
          {tabs.map(tab => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`fi-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="fi-tab-icon">{tab.icon}</span>
              <span className="fi-tab-text">
                <strong>{tab.label}</strong>
                <small>{tab.desc}</small>
              </span>
            </button>
          ))}
        </div>

        <div className="fi-tab-content" role="tabpanel">
          {activeTab === 'assistant' && <AssistantPanel />}
          {activeTab === 'healthmap' && <HealthMapPanel analytics={analytics} />}
          {activeTab === 'yield' && <YieldPanel />}
          {activeTab === 'reports' && <ReportsPanel {...panelProps} />}
        </div>
      </div>
    </section>
  )
}

// Keep these exports so existing App.jsx imports remain compatible.
export function AIFarmerAssistant(props) {
  return <FarmInsightsHub {...props} initialTab="assistant" />
}

export function CropHealthMap(props) {
  return <FarmInsightsHub {...props} initialTab="healthmap" />
}

export function YieldPrediction(props) {
  return <FarmInsightsHub {...props} initialTab="yield" />
}

export function FarmReports(props) {
  return <FarmInsightsHub {...props} initialTab="reports" />
}
