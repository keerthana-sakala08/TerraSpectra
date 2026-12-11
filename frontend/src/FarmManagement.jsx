import { useMemo, useState } from 'react'
import {
  CalendarDays,
  Plus,
  Trash2,
  Wallet,
  TrendingDown,
  TrendingUp,
  IndianRupee,
  Sprout,
  ShoppingBag,
  PackageCheck,
  ClipboardList,
  History,
  Settings,
} from 'lucide-react'
import './FarmManagement.css'

function todayLocal() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10)
}

function readSaved(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

function saveRecords(key, records) {
  try {
    localStorage.setItem(key, JSON.stringify(records))
  } catch {
    // The page remains usable for this session if browser storage is unavailable.
  }
}

const cropOptions = [
  'Paddy', 'Cotton', 'Chilli', 'Maize', 'Tomato',
  'Groundnut', 'Sugarcane', 'Turmeric', 'Banana', 'Onion', 'Other',
]

const activityOptions = [
  'Land preparation',
  'Sowing / Transplanting',
  'Irrigation',
  'Weeding',
  'Fertilizer application',
  'Pest / disease inspection',
  'Spraying',
  'Harvesting',
  'Other',
]

export function HarvestCalendar() {
  const [tasks, setTasks] = useState(() => readSaved('terraspectra_harvest_tasks'))
  const [crop, setCrop] = useState('Paddy')
  const [activity, setActivity] = useState('Irrigation')
  const [date, setDate] = useState(todayLocal())
  const [notes, setNotes] = useState('')
  const [filter, setFilter] = useState('all')

  function updateTasks(next) {
    setTasks(next)
    saveRecords('terraspectra_harvest_tasks', next)
  }

  function addTask(event) {
    event.preventDefault()
    if (!date) return

    const task = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      crop,
      activity,
      date,
      notes: notes.trim(),
      completed: false,
    }

    updateTasks([...tasks, task].sort((a, b) => a.date.localeCompare(b.date)))
    setNotes('')
  }

  function toggleTask(id) {
    updateTasks(tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ))
  }

  function deleteTask(id) {
    updateTasks(tasks.filter((task) => task.id !== id))
  }

  const visibleTasks = useMemo(() => {
    return tasks
      .filter((task) => {
        if (filter === 'pending') return !task.completed
        if (filter === 'completed') return task.completed
        return true
      })
      .sort((a, b) => a.date.localeCompare(b.date))
  }, [tasks, filter])

  const today = todayLocal()
  const pendingCount = tasks.filter((task) => !task.completed).length
  const completedCount = tasks.filter((task) => task.completed).length

  return (
    <div className="fm-page">
      <section className="fm-intro-card">
        <div className="fm-intro-icon"><CalendarDays size={30} /></div>
        <div>
          <span className="fm-eyebrow">FARM MANAGEMENT</span>
          <h2>Harvest & Farm Calendar</h2>
          <p>Schedule crop activities, keep track of important dates and mark work as completed.</p>
        </div>
      </section>

      <div className="fm-summary-grid">
        <article className="fm-summary-card">
          <span>Total activities</span>
          <strong>{tasks.length}</strong>
        </article>
        <article className="fm-summary-card">
          <span>Pending activities</span>
          <strong>{pendingCount}</strong>
        </article>
        <article className="fm-summary-card">
          <span>Completed activities</span>
          <strong>{completedCount}</strong>
        </article>
      </div>

      <section className="fm-panel">
        <div className="fm-panel-heading">
          <div>
            <h3>Add farm activity</h3>
            <p>Create a reminder for an upcoming crop operation.</p>
          </div>
        </div>

        <form className="fm-form" onSubmit={addTask}>
          <label>
            Crop
            <select value={crop} onChange={(event) => setCrop(event.target.value)}>
              {cropOptions.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>

          <label>
            Activity
            <select value={activity} onChange={(event) => setActivity(event.target.value)}>
              {activityOptions.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>

          <label>
            Planned date
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
          </label>

          <label className="fm-full-field">
            Notes (optional)
            <input
              type="text"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Example: irrigate field after checking soil moisture"
              maxLength={180}
            />
          </label>

          <button className="fm-primary-button" type="submit">
            <Plus size={17} /> Add activity
          </button>
        </form>
      </section>

      <section className="fm-panel">
        <div className="fm-panel-heading fm-list-heading">
          <div>
            <h3>Farm activity schedule</h3>
            <p>Your saved activities on this device.</p>
          </div>
          <select className="fm-filter" value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter activities">
            <option value="all">All activities</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {visibleTasks.length === 0 ? (
          <div className="fm-empty-state">
            <Sprout size={30} />
            <strong>No activities yet</strong>
            <span>Add your first farm activity using the form above.</span>
          </div>
        ) : (
          <div className="fm-task-list">
            {visibleTasks.map((task) => {
              const overdue = !task.completed && task.date < today
              return (
                <article className={`fm-task-row ${task.completed ? 'is-completed' : ''}`} key={task.id}>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                    aria-label={`Mark ${task.activity} as completed`}
                  />
                  <div className="fm-task-main">
                    <strong>{task.activity} · {task.crop}</strong>
                    <span>{new Date(`${task.date}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    {task.notes && <small>{task.notes}</small>}
                  </div>
                  <span className={`fm-status ${task.completed ? 'done' : overdue ? 'overdue' : 'upcoming'}`}>
                    {task.completed ? 'Completed' : overdue ? 'Overdue' : 'Upcoming'}
                  </span>
                  <button className="fm-icon-button" type="button" onClick={() => deleteTask(task.id)} aria-label="Delete activity">
                    <Trash2 size={17} />
                  </button>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <p className="fm-disclaimer">Calendar reminders are stored in this browser on this device. They are not synced to a server or sent as notifications.</p>
    </div>
  )
}

const expenseCategories = [
  'Seeds', 'Fertilizers', 'Pesticides', 'Labour', 'Irrigation',
  'Equipment', 'Transport', 'Other',
]

const incomeCategories = [
  'Crop sale', 'Government support', 'Other income',
]

export function FarmFinance() {
  const [records, setRecords] = useState(() => readSaved('terraspectra_farm_finance'))
  const [type, setType] = useState('expense')
  const [category, setCategory] = useState('Seeds')
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(todayLocal())
  const [description, setDescription] = useState('')
  const [filter, setFilter] = useState('all')

  function updateRecords(next) {
    setRecords(next)
    saveRecords('terraspectra_farm_finance', next)
  }

  function handleTypeChange(nextType) {
    setType(nextType)
    setCategory(nextType === 'income' ? 'Crop sale' : 'Seeds')
  }

  function addRecord(event) {
    event.preventDefault()
    const numericAmount = Number(amount)
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || !date) return

    const record = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      type,
      category,
      amount: numericAmount,
      date,
      description: description.trim(),
    }

    updateRecords([record, ...records])
    setAmount('')
    setDescription('')
  }

  function deleteRecord(id) {
    updateRecords(records.filter((record) => record.id !== id))
  }

  const totals = useMemo(() => {
    return records.reduce((result, record) => {
      if (record.type === 'income') result.income += record.amount
      else result.expenses += record.amount
      return result
    }, { income: 0, expenses: 0 })
  }, [records])

  const balance = totals.income - totals.expenses
  const visibleRecords = records.filter((record) => filter === 'all' || record.type === filter)

  const money = (value) => new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(value)

  return (
    <div className="fm-page">
      <section className="fm-intro-card">
        <div className="fm-intro-icon"><Wallet size={30} /></div>
        <div>
          <span className="fm-eyebrow">FARM MANAGEMENT</span>
          <h2>Farm Finance Tracker</h2>
          <p>Record your farming income and expenses to understand your estimated farm balance.</p>
        </div>
      </section>

      <div className="fm-summary-grid fm-finance-summary">
        <article className="fm-summary-card income-card">
          <span><TrendingUp size={16} /> Total income</span>
          <strong>{money(totals.income)}</strong>
        </article>
        <article className="fm-summary-card expense-card">
          <span><TrendingDown size={16} /> Total expenses</span>
          <strong>{money(totals.expenses)}</strong>
        </article>
        <article className="fm-summary-card balance-card">
          <span><IndianRupee size={16} /> Estimated balance</span>
          <strong>{money(balance)}</strong>
        </article>
      </div>

      <section className="fm-panel">
        <div className="fm-panel-heading">
          <div>
            <h3>Add financial record</h3>
            <p>Enter income from crop sales or expenses for farm operations.</p>
          </div>
        </div>

        <form className="fm-form" onSubmit={addRecord}>
          <label>
            Record type
            <select value={type} onChange={(event) => handleTypeChange(event.target.value)}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </label>

          <label>
            Category
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {(type === 'income' ? incomeCategories : expenseCategories).map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>

          <label>
            Amount (₹)
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Enter amount"
              required
            />
          </label>

          <label>
            Date
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
          </label>

          <label className="fm-full-field">
            Description (optional)
            <input
              type="text"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Example: purchased paddy seeds"
              maxLength={180}
            />
          </label>

          <button className="fm-primary-button" type="submit">
            <Plus size={17} /> Save record
          </button>
        </form>
      </section>

      <section className="fm-panel">
        <div className="fm-panel-heading fm-list-heading">
          <div>
            <h3>Transaction history</h3>
            <p>{records.length} saved record(s).</p>
          </div>
          <select className="fm-filter" value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter transactions">
            <option value="all">All records</option>
            <option value="income">Income only</option>
            <option value="expense">Expenses only</option>
          </select>
        </div>

        {visibleRecords.length === 0 ? (
          <div className="fm-empty-state">
            <Wallet size={30} />
            <strong>No financial records yet</strong>
            <span>Add your first income or expense above.</span>
          </div>
        ) : (
          <div className="fm-transaction-list">
            {visibleRecords.map((record) => (
              <article className="fm-transaction-row" key={record.id}>
                <div className={`fm-transaction-icon ${record.type}`}>
                  {record.type === 'income' ? <TrendingUp size={19} /> : <TrendingDown size={19} />}
                </div>
                <div className="fm-task-main">
                  <strong>{record.category}</strong>
                  <span>{new Date(`${record.date}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                  {record.description && <small>{record.description}</small>}
                </div>
                <strong className={`fm-transaction-amount ${record.type}`}>
                  {record.type === 'income' ? '+' : '−'}{money(record.amount)}
                </strong>
                <button className="fm-icon-button" type="button" onClick={() => deleteRecord(record.id)} aria-label="Delete financial record">
                  <Trash2 size={17} />
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="fm-disclaimer">This tracker calculates totals from the records you enter. It does not connect to a bank, payment gateway, marketplace or accounting service. Records are stored locally in this browser.</p>
    </div>
  )
}


// -----------------------------------------------------------------------------
// Additional submission pages: Daily Tasks, Marketplace, Orders, History, Settings
// Demo records are stored in this browser using localStorage.
// -----------------------------------------------------------------------------

function readLocalList(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocalList(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Continue to show the current session even if browser storage is unavailable.
  }
}

const tomorrowDate = () => {
  const date = new Date()
  date.setDate(date.getDate() + 1)
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10)
}

const suggestedTasks = [
  { title: 'Check soil moisture', detail: 'Inspect the root-zone soil before deciding irrigation.' },
  { title: 'Inspect leaves and stems', detail: 'Look for spots, wilting, insects or unusual colour changes.' },
  { title: 'Check weather forecast', detail: 'Review rain and wind conditions before field operations.' },
  { title: 'Record farm expenses', detail: 'Update seed, fertilizer, labour and transport costs.' },
  { title: 'Inspect irrigation system', detail: 'Check pipes, channels and emitters for leaks or blockages.' },
]

export function DailyFarmTasks() {
  const [tasks, setTasks] = useState(() => {
    const saved = readLocalList('terraspectra_daily_tasks')
    return saved.length ? saved : suggestedTasks.map((task, index) => ({
      id: `starter-${index}`,
      ...task,
      date: tomorrowDate(),
      completed: false,
    }))
  })
  const [newTask, setNewTask] = useState('')
  const [date, setDate] = useState(tomorrowDate())

  function update(next) {
    setTasks(next)
    writeLocalList('terraspectra_daily_tasks', next)
  }

  function addTask(event) {
    event.preventDefault()
    if (!newTask.trim()) return
    update([...tasks, {
      id: `${Date.now()}`,
      title: newTask.trim(),
      detail: 'User-added farm activity',
      date,
      completed: false,
    }])
    setNewTask('')
  }

  return (
    <div className="fm-page">
      <section className="fm-intro-card">
        <div className="fm-intro-icon"><ClipboardList size={30} /></div>
        <div>
          <span className="fm-eyebrow">FARM MANAGEMENT</span>
          <h2>Tomorrow's Farm Task Plan</h2>
          <p>Use this checklist to organize routine farm activities. Adjust tasks to your crop and local conditions.</p>
        </div>
      </section>
      <section className="fm-panel">
        <div className="fm-panel-heading">
          <div><h3>Add a farm task</h3><p>Create your own reminder.</p></div>
        </div>
        <form className="fm-form fm-task-entry" onSubmit={addTask}>
          <label className="fm-full-field">Task description
            <input value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="Example: Inspect paddy field for pests" required />
          </label>
          <label>Planned date
            <input type="date" value={date} onChange={e => setDate(e.target.value)} required />
          </label>
          <button className="fm-primary-button" type="submit"><Plus size={17} /> Add task</button>
        </form>
      </section>
      <section className="fm-panel">
        <div className="fm-panel-heading">
          <div><h3>Farm checklist</h3><p>{tasks.filter(t => !t.completed).length} pending · {tasks.filter(t => t.completed).length} completed</p></div>
        </div>
        <div className="fm-task-list">
          {tasks.map(task => (
            <article className={`fm-task-row ${task.completed ? 'is-completed' : ''}`} key={task.id}>
              <input type="checkbox" checked={task.completed} onChange={() => update(tasks.map(t => t.id === task.id ? {...t, completed: !t.completed} : t))} aria-label={`Complete ${task.title}`} />
              <div className="fm-task-main">
                <strong>{task.title}</strong>
                <span>{task.detail}</span>
                <small>{task.date}</small>
              </div>
              <button type="button" className="fm-icon-button" onClick={() => update(tasks.filter(t => t.id !== task.id))} aria-label="Delete task"><Trash2 size={17} /></button>
            </article>
          ))}
        </div>
      </section>
      <p className="fm-disclaimer">Task suggestions are general reminders, not crop-specific agronomic instructions. Confirm field operations using local conditions and qualified agricultural guidance.</p>
    </div>
  )
}

const marketProducts = [
  { id: 'seed-paddy', name: 'Paddy Seeds', category: 'Seeds', price: 850, unit: 'per pack', description: 'Demo listing for paddy seed packs.' },
  { id: 'seed-maize', name: 'Maize Seeds', category: 'Seeds', price: 620, unit: 'per pack', description: 'Demo listing for maize seed packs.' },
  { id: 'organic-compost', name: 'Organic Compost', category: 'Fertilizers', price: 450, unit: 'per bag', description: 'Demo listing for soil organic matter.' },
  { id: 'npk-fertilizer', name: 'NPK Fertilizer', category: 'Fertilizers', price: 780, unit: 'per bag', description: 'Demo listing; verify suitability before use.' },
  { id: 'neem-care', name: 'Neem-based Plant Care', category: 'Plant Care', price: 290, unit: 'per bottle', description: 'Demo listing; follow product label and local advice.' },
  { id: 'drip-kit', name: 'Drip Irrigation Starter Kit', category: 'Equipment', price: 1450, unit: 'per kit', description: 'Demo listing for irrigation equipment.' },
]

const inr = value => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0,
}).format(value)

export function Marketplace() {
  const [cart, setCart] = useState(() => readLocalList('terraspectra_cart'))
  const [category, setCategory] = useState('All')

  function saveCart(next) {
    setCart(next)
    writeLocalList('terraspectra_cart', next)
  }

  function add(product) {
    const found = cart.find(item => item.id === product.id)
    saveCart(found
      ? cart.map(item => item.id === product.id ? {...item, quantity: item.quantity + 1} : item)
      : [...cart, {...product, quantity: 1}])
  }

  function changeQuantity(id, delta) {
    saveCart(cart.map(item => item.id === id ? {...item, quantity: item.quantity + delta} : item).filter(item => item.quantity > 0))
  }

  function checkout() {
    if (!cart.length) return
    const orders = readLocalList('terraspectra_orders')
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const order = {
      id: `TS-${Date.now().toString().slice(-8)}`,
      placedAt: new Date().toISOString(),
      items: cart,
      total,
      status: 'Order placed',
      demo: true,
    }
    writeLocalList('terraspectra_orders', [order, ...orders])
    saveCart([])
    window.alert(`Demo order ${order.id} created. No payment was processed.`)
  }

  const visible = category === 'All' ? marketProducts : marketProducts.filter(p => p.category === category)
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <div className="fm-page">
      <section className="fm-intro-card">
        <div className="fm-intro-icon"><ShoppingBag size={30} /></div>
        <div><span className="fm-eyebrow">FARMER MARKETPLACE</span><h2>Farm Supplies</h2><p>Browse demo product listings and create a sample order.</p></div>
      </section>
      <section className="fm-panel">
        <div className="fm-panel-heading fm-list-heading">
          <div><h3>Available products</h3><p>Sample catalogue for project demonstration.</p></div>
          <select className="fm-filter" value={category} onChange={e => setCategory(e.target.value)}>
            {['All', 'Seeds', 'Fertilizers', 'Plant Care', 'Equipment'].map(x => <option key={x}>{x}</option>)}
          </select>
        </div>
        <div className="fm-product-grid">
          {visible.map(product => (
            <article className="fm-product-card" key={product.id}>
              <div className="fm-product-art">{product.category === 'Seeds' ? '🌾' : product.category === 'Fertilizers' ? '🌱' : product.category === 'Equipment' ? '🚿' : '🍃'}</div>
              <span className="fm-eyebrow">{product.category}</span>
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <strong>{inr(product.price)} <small>{product.unit}</small></strong>
              <button className="fm-primary-button" type="button" onClick={() => add(product)}>Add to cart</button>
            </article>
          ))}
        </div>
      </section>
      <section className="fm-panel">
        <div className="fm-panel-heading"><div><h3>Your cart ({cart.reduce((n, item) => n + item.quantity, 0)} items)</h3><p>Adjust quantities before creating a demo order.</p></div></div>
        {cart.length === 0 ? <div className="fm-empty-state"><ShoppingBag size={30}/><strong>Your cart is empty</strong><span>Add products from the catalogue above.</span></div> : (
          <>
            {cart.map(item => <article className="fm-task-row" key={item.id}>
              <div className="fm-task-main"><strong>{item.name}</strong><span>{inr(item.price)} × {item.quantity}</span></div>
              <div className="fm-quantity-controls">
                <button type="button" onClick={() => changeQuantity(item.id, -1)} aria-label="Decrease quantity">−</button>
                <strong>{item.quantity}</strong>
                <button type="button" onClick={() => changeQuantity(item.id, 1)} aria-label="Increase quantity">+</button>
              </div>
            </article>)}
            <div className="fm-cart-total"><strong>Estimated total: {inr(total)}</strong><button className="fm-primary-button" type="button" onClick={checkout}>Place demo order</button></div>
          </>
        )}
      </section>
      <p className="fm-disclaimer">This is a local demonstration catalogue. No real seller inventory, payment gateway, tax invoice or delivery service is connected. Checkout only creates a sample order in this browser.</p>
    </div>
  )
}

export function OrderTracking() {
  const [orders, setOrders] = useState(() => readLocalList('terraspectra_orders'))
  const stages = ['Order placed', 'Processing', 'Dispatched', 'Delivered']
  function updateStatus(id, status) {
    const next = orders.map(order => order.id === id ? {...order, status} : order)
    setOrders(next)
    writeLocalList('terraspectra_orders', next)
  }
  return (
    <div className="fm-page">
      <section className="fm-intro-card">
        <div className="fm-intro-icon"><PackageCheck size={30}/></div>
        <div><span className="fm-eyebrow">FARM MANAGEMENT</span><h2>Order Tracking</h2><p>View sample orders created from the marketplace.</p></div>
      </section>
      {orders.length === 0 ? <section className="fm-panel fm-empty-state"><PackageCheck size={30}/><strong>No orders yet</strong><span>Place a demo order from the Marketplace page to see it here.</span></section> : orders.map(order => (
        <section className="fm-panel" key={order.id}>
          <div className="fm-panel-heading"><div><h3>Order {order.id}</h3><p>Placed {new Date(order.placedAt).toLocaleString()}</p></div><strong>{inr(order.total)}</strong></div>
          <div className="fm-order-items">{order.items.map(item => <span key={item.id}>{item.name} × {item.quantity}</span>)}</div>
          <div className="fm-order-progress">
            {stages.map((stage, index) => <div className={`fm-order-stage ${stages.indexOf(order.status) >= index ? 'reached' : ''}`} key={stage}><span>{index + 1}</span><small>{stage}</small></div>)}
          </div>
          <label className="fm-status-editor">Demo status
            <select value={order.status} onChange={e => updateStatus(order.id, e.target.value)}>
              {stages.map(stage => <option key={stage}>{stage}</option>)}
            </select>
          </label>
          <p className="fm-disclaimer">Demo tracking only. Status is manually editable and is not connected to a courier.</p>
        </section>
      ))}
    </div>
  )
}

export function ScanHistory() {
  const scans = readLocalList('terraspectra_scan_history')
  return (
    <div className="fm-page">
      <section className="fm-intro-card"><div className="fm-intro-icon"><History size={30}/></div><div><span className="fm-eyebrow">RECORDS</span><h2>Plant Scan History</h2><p>Review scan records if your scanner stores them in local browser storage.</p></div></section>
      <section className="fm-panel">
        {scans.length === 0 ? <div className="fm-empty-state"><History size={30}/><strong>No saved scans</strong><span>Scan history will appear here when the scanner is connected to save results.</span></div> : scans.map((scan, index) => <article className="fm-task-row" key={scan.id || index}><div className="fm-task-main"><strong>{scan.crop || 'Plant scan'}</strong><span>{scan.result || scan.status || 'Result saved'}</span><small>{scan.date || scan.createdAt || ''}</small></div></article>)}
      </section>
    </div>
  )
}

export function AppSettings() {
  const [language, setLanguage] = useState(() => localStorage.getItem('terraspectra_language') || 'English')
  const [units, setUnits] = useState(() => localStorage.getItem('terraspectra_units') || 'Metric')
  function save() {
    localStorage.setItem('terraspectra_language', language)
    localStorage.setItem('terraspectra_units', units)
    window.alert('Preferences saved on this device.')
  }
  return (
    <div className="fm-page">
      <section className="fm-intro-card"><div className="fm-intro-icon"><Settings size={30}/></div><div><span className="fm-eyebrow">PREFERENCES</span><h2>Application Settings</h2><p>Set display preferences for this browser.</p></div></section>
      <section className="fm-panel">
        <div className="fm-form">
          <label>Preferred language<select value={language} onChange={e => setLanguage(e.target.value)}>{['English', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Malayalam'].map(x => <option key={x}>{x}</option>)}</select></label>
          <label>Measurement units<select value={units} onChange={e => setUnits(e.target.value)}><option>Metric</option><option>Imperial</option></select></label>
          <button className="fm-primary-button" type="button" onClick={save}>Save preferences</button>
        </div>
      </section>
      <p className="fm-disclaimer">These settings are saved locally. Language selection does not yet translate every page.</p>
    </div>
  )
}
