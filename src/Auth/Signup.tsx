
import { useState } from 'react'
import type { FormEvent } from 'react'
import API_BASE_URL from '../config/api'
import './Auth.css'

type SignupProps = {
  onSwitchToLogin: () => void
}

function Signup({ onSwitchToLogin }: SignupProps) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/Auth/register`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: name.trim(),
            email: email.trim(),
            password: password,
          }),
        }
      )

      const data: {
        message?: string
        title?: string
        errors?: Record<string, string[]>
      } = await response.json().catch(() => ({}))

      if (!response.ok) {
        const validationErrors = data.errors
          ? Object.values(data.errors).flat().join(' ')
          : ''

        throw new Error(
          data.message ||
          validationErrors ||
          data.title ||
          'Registration failed. Please try again.'
        )
      }

      setSuccess(data.message || 'Your AURA account was created successfully!')

      setName('')
      setEmail('')
      setPassword('')
      setConfirmPassword('')

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to AURA. Please try again.'
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-decoration auth-decoration-one" />
      <div className="auth-decoration auth-decoration-two" />

      <section className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo">A</div>
          <h1>AURA</h1>
          <p>Advanced User Resource Assistant</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="signup-name">Full name</label>
          <input
            id="signup-name"
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            maxLength={50}
            required
          />

          <label htmlFor="signup-email">Email address</label>
          <input
            id="signup-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            maxLength={255}
            required
          />

          <label htmlFor="signup-password">Password</label>
          <div className="auth-password-field">
            <input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              minLength={8}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <label htmlFor="signup-confirm-password">
            Confirm password
          </label>
          <input
            id="signup-confirm-password"
            type="password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            autoComplete="new-password"
            required
          />

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="auth-success" role="status">
              {success}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={isLoading}
          >
            {isLoading ? 'Creating Account...' : 'Create Account'}
            {!isLoading && <span>→</span>}
          </button>
        </form>

        <div className="auth-switch">
          Already have an account?
          <button type="button" onClick={onSwitchToLogin}>
            Sign in
          </button>
        </div>
      </section>
    </main>
  )
}

export default Signup
