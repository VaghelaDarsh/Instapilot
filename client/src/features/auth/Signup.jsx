import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import AuthLayout from './AuthLayout.jsx'
import { useAuthStore } from './store.js'
import { registerRequest } from './api.js'
import styles from './AuthForm.module.css'

export default function Signup() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((state) => state.setAuth)
  const [form, setForm] = useState({
    fullName: '',
    companyName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agree: false,
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (!form.agree) {
      setError('You must agree to the Terms & Privacy Policy.')
      return
    }

    setLoading(true)
    try {
      const res = await registerRequest({
        fullName: form.fullName,
        companyName: form.companyName,
        email: form.email,
        password: form.password,
      })
      setAuth(res.data)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Unable to create account. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <div className={styles.card}>
        <div className={styles.box}>
          <div className={styles.eyebrow}>Start free for 14 days</div>
          <h2>Create your account</h2>
          <p className={styles.sub}>No credit card required. Cancel anytime.</p>

          {error && <div className={styles.errorBanner}>{error}</div>}

          <form className={styles.fields} onSubmit={handleSubmit}>
            <div className={styles.row2}>
              <div className={styles.field}>
                <label htmlFor="fullName">Full name</label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="Ava Moreno"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="companyName">Company</label>
                <input
                  id="companyName"
                  name="companyName"
                  type="text"
                  placeholder="Studio Beam"
                  value={form.companyName}
                  onChange={handleChange}
                />
              </div>
            </div>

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

            <div className={styles.row2}>
              <div className={styles.field}>
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Create password"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className={styles.field}>
                <label htmlFor="confirmPassword">Confirm password</label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  placeholder="Repeat password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className={styles.meta}>
              <label className={styles.checkboxLine}>
                <input type="checkbox" name="agree" checked={form.agree} onChange={handleChange} />
                I agree to the{' '}
                <a href="#terms" className={styles.link}>
                  Terms &amp; Privacy Policy
                </a>
              </label>
            </div>

            <button type="submit" className={`${styles.btn} ${styles.btnPrimary}`} disabled={loading}>
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>

          <div className={styles.orDivider}>OR SIGN UP WITH</div>
          <button type="button" className={styles.btn}>
            Sign up with Google
          </button>

          <div className={styles.switchAuth}>
            Already have an account?{' '}
            <Link to="/login" className={styles.link}>
              Log in
            </Link>
          </div>
        </div>
      </div>
    </AuthLayout>
  )
}
