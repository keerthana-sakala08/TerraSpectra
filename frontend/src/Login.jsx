
import { useState } from 'react'
import {
  Leaf,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  UserRound,
  Sprout,
} from 'lucide-react'
import './Login.css'

function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.')
      return
    }

    if (isRegister && !name.trim()) {
      setError('Please enter your full name.')
      return
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    // Frontend demonstration only.
    // Connect this to the backend authentication API
    // before using real farmer accounts.
    if (isRegister) {
      setError(
        'Registration is not connected to the backend yet.'
      )
      return
    }

    onLogin({
      email: email.trim(),
      name: email.split('@')[0],
    })
  }

  return (
    <div className="login-page">
      <div className="login-left">
        <div className="login-brand">
          <div className="login-brand-icon">
            <Leaf size={28} />
          </div>
          <div>
            <h2>TerraSpectra</h2>
            <span>SMART AGRICULTURE</span>
          </div>
        </div>

        <div className="login-hero">
          <span className="login-tag">
            <Sprout size={16} />
            SMART FARMING PLATFORM
          </span>

          <h1>
            Grow smarter.
            <br />
            Farm better.
            <br />
            <span>Live greener.</span>
          </h1>

          <p>
            Empowering farmers with intelligent crop monitoring,
            AI-powered insights and modern agricultural tools.
          </p>

          <div className="login-features">
            <div>
              <Sprout size={19} />
              <span>Smart Crop Monitoring</span>
            </div>
            <div>
              <Leaf size={19} />
              <span>AI Crop Health Analysis</span>
            </div>
            <div>
              <UserRound size={19} />
              <span>Personal Farmer Workspace</span>
            </div>
          </div>
        </div>

        <div className="login-left-footer">
          AI-Powered Agriculture for a Better Tomorrow
        </div>
      </div>

      <div className="login-right">
        <div className="login-form-container">
          <div className="login-mobile-brand">
            <Leaf size={30} />
            <strong>TerraSpectra</strong>
          </div>

          <div className="login-heading">
            <span>WELCOME TO TERRASPECTRA</span>

            <h2>
              {isRegister ? 'Create your account' : 'Welcome back!'}
            </h2>

            <p>
              {isRegister
                ? 'Create your farmer account to get started.'
                : 'Sign in to access your smart farming dashboard.'}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <label className="login-field">
                Full name
                <div className="login-input-wrap">
                  <UserRound size={19} />
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </label>
            )}

            <label className="login-field">
              Email address
              <div className="login-input-wrap">
                <Mail size={19} />
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </label>

            <label className="login-field">
              Password
              <div className="login-input-wrap">
                <Lock size={19} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={
                    isRegister ? 'new-password' : 'current-password'
                  }
                  required
                />

                <button
                  type="button"
                  className="login-eye"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword
                    ? <EyeOff size={19} />
                    : <Eye size={19} />}
                </button>
              </div>
            </label>

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="login-submit">
              {isRegister ? 'Create Account' : 'Login to Dashboard'}
              <ArrowRight size={19} />
            </button>
          </form>

          <div className="login-switch">
            {isRegister
              ? 'Already have an account?'
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister)
                setError('')
              }}
            >
              {isRegister ? 'Login' : 'Register'}
            </button>
          </div>

          <div className="login-security-note">
            <Lock size={15} />
            Secure farmer workspace
          </div>

          <p className="login-copyright">
            © 2026 TerraSpectra. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
