
import { useState } from 'react'
import type { FormEvent } from 'react'
import './Auth.css'

type AuraUser = {
  userId: string
  username: string
  email: string
}

type LoginProps = {
  onSwitchToSignup: () => void
  onLogin: (user: AuraUser) => void
}

function Login({ onSwitchToSignup, onLogin }: LoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setError('')
    setIsLoading(true)

    try {
      const response = await fetch(
        'http://localhost:5148/api/Auth/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || 'Invalid email or password.')
        return
      }

      // Save the logged-in user's account information.
      const storage = rememberMe ? localStorage : sessionStorage

      storage.setItem('auraUser', JSON.stringify(data.user))

      // alert(`Welcome to AURA, ${data.user.username}!`)

      // // Next step: connect successful login to the AURA dashboard.
      // window.location.reload()

      onLogin(data.user)

    } catch {
      setError(
        'Unable to connect to AURA. Please check that the backend is running.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-background-glow" />

      <div className="auth-layout">
        <section className="auth-card">

          <div className="auth-brand">
            <div className="auth-logo">A</div>
            <h1>AURA</h1>
            <p>Advanced User Resource Assistant</p>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="login-email">Email address</label>

            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
            />

            <div className="auth-password-heading">
              <label htmlFor="login-password">Password</label>

              <button type="button" className="auth-text-button">
                Forgot password?
              </button>
            </div>

            <div className="auth-password-field">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <label className="auth-remember">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
              />
              Remember me
            </label>

            {error && (
              <p role="alert" className="auth-error">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={isLoading}
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
              {!isLoading && <span>→</span>}
            </button>
          </form>

          <div className="auth-switch">
            Don't have an account?
            <button type="button" onClick={onSwitchToSignup}>
              Create account
            </button>
          </div>

          <div className="auth-footer">
            AURA · A Smarter Way to Get Things Done
          </div>

        </section>
      </div>
    </main>
  )
}

export default Login
