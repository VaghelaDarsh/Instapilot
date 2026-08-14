import styles from './AuthLayout.module.css'

/** Shared two-panel layout (gradient hero + form) used by Login and Signup. */
export default function AuthLayout({ children }) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.visual}>
        <div className={styles.orbitRing} style={{ width: 520, height: 520, top: -60, right: -160 }} />
        <div className={styles.orbitRing} style={{ width: 340, height: 340, bottom: -80, left: -60 }} />
        <div className={styles.orbitNode} style={{ top: '14%', right: '18%' }}>✨</div>
        <div className={styles.orbitNode} style={{ bottom: '20%', right: '8%', animationDelay: '1.4s' }}>◎</div>
        <div className={styles.orbitNode} style={{ bottom: '34%', left: '6%', animationDelay: '2.6s' }}>📈</div>

        <div className={styles.content}>
          <div className={styles.logo}>
            <div className={styles.logoMark} />
            <span className={styles.logoText}>InstaPilot AI</span>
          </div>
          <h1 className={styles.headline}>
            Your Instagram,
            <br />
            <span className={styles.gradientText}>on autopilot.</span>
          </h1>
          <p className={styles.tagline}>
            Generate on-brand posts, reels and carousels with AI, schedule them
            automatically, and watch your growth compound — without opening the app.
          </p>
          <div className={styles.stats}>
            <div>
              <b>12,400+</b>
              <span>Creators onboard</span>
            </div>
            <div>
              <b>3.2M</b>
              <span>Posts generated</span>
            </div>
            <div>
              <b>4.9/5</b>
              <span>Average rating</span>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.formSide}>{children}</div>
    </div>
  )
}
