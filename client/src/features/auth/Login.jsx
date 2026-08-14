import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import AuthLayout from './AuthLayout.jsx'
import { useAuthStore } from './store.js'
import { loginRequest } from './api.js'
import styles from './AuthForm.module.css'

export default function Login() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)
  const [form, setForm] = useState({ email: '', password: '', rememberMe: true })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await loginRequest({ email: form.email, password: form.password })
      setAuth(res.data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to log in. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <div className={styles.card}>
        <div className={styles.box}>
          <div className={styles.eyebrow}>Welcome back</div>
          <h2>Log in to InstaPilot</h2>
          <p className={styles.sub}>Pick up right where your automations left off.</p>

          {error && <div className={styles.errorBanner}>{error}</div>}

          <form className={styles.fields} onSubmit={handleSubmit}>
            <div className={styles.field}>
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@company.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.field}>
              <label htmlFor="password">Password</label>
              <div className={styles.passWrap}>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className={styles.passToggle}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <div className={styles.meta}>
              <label className={styles.checkboxLine}>
                <input type="checkbox" name="rememberMe" checked={form.rememberMe} onChange={handleChange} />
                Remember me
              </label>
              <a href="#forgot-password" className={styles.link}>
                Forgot password?
              </a>
            </div>

            <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={loading}>
              {loading ? 'Logging in…' : 'Log in'}
            </button>
          </form>

          <div className={styles.orDivider}>OR CONTINUE WITH</div>
          <button type="button" className={styles.btn}>
            Continue with Google
          </button>

          <div className={styles.switchAuth}>
            Don&apos;t have an account?{' '}
            <Link to="/signup" className={styles.link}>
              Sign up free
            </Link>
          </div>
        </div>
      </div>
    </AuthLayout>
  )
}
