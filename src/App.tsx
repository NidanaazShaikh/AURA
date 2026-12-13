
import { useEffect, useState } from 'react'
import './App.css'
import HomeworkPlanner from './HomeworkPlanner'
import AIAssistant from './AIAssistant/AIAssistant'
import PDFTools from './PDFTools/PDFTools'
import Calendar from './Calendar/Calendar'
import Login from './Auth/Login'
import Signup from './Auth/Signup'
// import AuraLogo from './AuraLogo'

type AuraUser = {
  userId: string
  username: string
  email: string
}

type ActiveView = 'dashboard' | 'homework' | 'calendar' | 'ai' | 'pdf'

const features = [
  {
    icon: '📚',
    title: 'Homework Planner',
    description: 'Create and organize homework',
    color: 'purple',
  },
  {
    icon: '🤖',
    title: 'AI Assistant',
    description: 'Make everyday tasks easier',
    color: 'blue',
  },
  {
    icon: '📄',
    title: 'PDF Tools',
    description: 'Manage your PDF documents',
    color: 'orange',
  },
  {
    icon: '📅',
    title: 'Calendar',
    description: 'Keep track of important dates',
    color: 'green',
  },
]

function AuraIntro() {
  return (
    <div className="aura-intro">
      <div className="aura-glow aura-glow-one" />
      <div className="aura-glow aura-glow-two" />

      <div className="aura-intro-content">
        <div className="aura-mark">
          <svg
            viewBox="0 0 120 120"
            className="aura-logo"
            role="img"
            aria-label="AURA logo"
          >
            <defs>
              <linearGradient id="auraGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7c5cff" />
                <stop offset="52%" stopColor="#b69cff" />
                <stop offset="100%" stopColor="#e4d9ff" />
              </linearGradient>

              <linearGradient id="auraAccent" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e1eaff" />
                <stop offset="100%" stopColor="#8d75ff" />
              </linearGradient>
            </defs>

            <path
              className="aura-ribbon aura-ribbon-back"
              d="M 25 91 L 52 30 Q 57 18 63 30 L 94 91"
              fill="none"
              stroke="url(#auraGradient)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* The glowing middle bar of the A */}
            <path
              className="aura-ribbon-middle"
              d="M 38 65 L 79 65"
              fill="none"
              stroke="#ad7ad6"
              strokeWidth="2"
              strokeLinecap="round"
            />

            {/* A bright shine that travels along the middle bar */}
            <path
              className="aura-ribbon-shine"
              d="M 38 65 L 81 65"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </div>

        <div className="aura-wordmark">
          <span className="aura-name">AURA</span>
          <span className="aura-tagline">
            Advanced User Resource Assistant
          </span>
        </div>

        <div className="aura-loader" aria-hidden="true">
          <span />
        </div>
      </div>
    </div>
  )
}

function App() {
  const [showIntro, setShowIntro] = useState(true)
  const [activeView, setActiveView] = useState<ActiveView>('dashboard')

  const [authView, setAuthView] = useState<'login' | 'signup'>('login')
  const [showAccountMenu, setShowAccountMenu] = useState(false)
  const [showUserDetails, setShowUserDetails] = useState(false)

  const [currentUser, setCurrentUser] = useState<AuraUser | null>(() => {
    const savedUser =
      localStorage.getItem('auraUser') ||
      sessionStorage.getItem('auraUser')

    return savedUser ? JSON.parse(savedUser) as AuraUser : null
  })

  // Navigate to an AURA screen and save it in browser history.
  const navigateTo = (view: ActiveView): void => {
    window.history.pushState(
      { auraView: view },
      '',
      `${window.location.pathname}${window.location.search}#${view}`
    )

    setActiveView(view)
  }

  // Handle the browser or phone Back and Forward buttons.
  useEffect(() => {
    if (!currentUser) return

    // Set the dashboard as the starting AURA history entry.
    window.history.replaceState(
      { auraView: 'dashboard' },
      '',
      `${window.location.pathname}${window.location.search}#dashboard`
    )

    const handlePopState = (event: PopStateEvent) => {
      const previousView = event.state?.auraView as ActiveView | undefined

      setActiveView(previousView || 'dashboard')
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [currentUser])

  const handleLogout = () => {
    localStorage.removeItem('auraUser')
    sessionStorage.removeItem('auraUser')

    setCurrentUser(null)
    setActiveView('dashboard')
    setAuthView('login')
    setShowAccountMenu(false)
    setShowUserDetails(false)
  }

  // Intro screen timer.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowIntro(false)
    }, 4500)

    return () => window.clearTimeout(timer)
  }, [])

  if (showIntro) {
    return <AuraIntro />
  }

  if (!currentUser) {
    if (authView === 'signup') {
      return (
        <Signup
          onSwitchToLogin={() => setAuthView('login')}
        />
      )
    }

    return (
      <Login
        onSwitchToSignup={() => setAuthView('signup')}
        onLogin={(user) => setCurrentUser(user)}
      />
    )
  }

  // Homework Planner screen.
  if (activeView === 'homework') {
    return (
      <div className="homework-page">
        <HomeworkPlanner />
      </div>
    )
  }

  // AI Assistant screen.
  if (activeView === 'ai') {
    return (
      <div className="homework-page">
        <AIAssistant />
      </div>
    )
  }

  // PDF Tools screen.
  if (activeView === 'pdf') {
    return (
      <div className="homework-page">
        <PDFTools />
      </div>
    )
  }

  // Calendar screen.
  if (activeView === 'calendar') {
    return (
      <div className="homework-page">
        <Calendar />
      </div>
    )
  }

  // Dashboard.
  return (
    <div className="app-layout">

      {/* Purple flowering tree background */}
      <div className="flower-layer" aria-hidden="true">
        <svg
          className="aura-tree"
          viewBox="0 0 420 700"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Main tree trunk */}
          <path
            d="M 210 700 C 195 570 225 460 205 340 C 195 270 170 220 130 170"
            fill="none"
            stroke="#8060ad"
            strokeWidth="24"
            strokeLinecap="round"
          />

          {/* Tree branches */}
          <g
            fill="none"
            stroke="#9675bd"
            strokeWidth="11"
            strokeLinecap="round"
          >
            <path d="M 205 430 C 150 360 95 340 35 300" />
            <path d="M 205 350 C 260 280 315 250 390 210" />
            <path d="M 185 290 C 140 220 100 190 65 130" />
            <path d="M 210 330 C 230 240 240 170 225 90" />
            <path d="M 210 470 C 280 410 335 390 390 350" />
            <path d="M 205 510 C 150 450 100 430 45 420" />
          </g>

          {/* Smaller branches */}
          <g
            fill="none"
            stroke="#ad91ce"
            strokeWidth="5"
            strokeLinecap="round"
          >
            <path d="M 110 350 L 95 275 L 60 245" />
            <path d="M 290 270 L 310 190 L 355 155" />
            <path d="M 140 225 L 115 155 L 90 115" />
            <path d="M 235 180 L 275 125 L 300 80" />
            <path d="M 320 390 L 350 325 L 385 300" />
          </g>

          {/* Purple blossoms */}
          {[
            [35, 300], [60, 245], [95, 275],
            [390, 210], [355, 155], [310, 190],
            [65, 130], [90, 115], [225, 90],
            [300, 80], [390, 350], [385, 300],
            [45, 420], [150, 360], [275, 125],
          ].map(([x, y], index) => (
            <g key={index} transform={`translate(${x} ${y})`}>
              <circle cx="0" cy="-9" r="8" fill="#c7a4f4" />
              <circle cx="9" cy="0" r="8" fill="#b68ae9" />
              <circle cx="0" cy="9" r="8" fill="#d8bdf8" />
              <circle cx="-9" cy="0" r="8" fill="#a77bdf" />
              <circle cx="0" cy="0" r="5" fill="#f5e5ff" />
            </g>
          ))}
        </svg>

        {/* Falling petals */}
        <span className="flower flower-one">✿</span>
        <span className="flower flower-two">❀</span>
        <span className="flower flower-three">✾</span>
        <span className="flower flower-four">✿</span>
        <span className="flower flower-five">❀</span>
        <span className="flower flower-six">✾</span>
        <span className="flower flower-seven">✿</span>
        <span className="flower flower-eight">❀</span>
      </div>

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">A</span>
          <span>AURA</span>
        </div>

        <p className="nav-heading">WORKSPACE</p>

        
<nav className="navigation">
  <a
    className="nav-link active"
    href="#dashboard"
    onClick={(event) => {
      event.preventDefault()
      navigateTo('dashboard')
    }}
  >
    <span>⌂</span> Dashboard
  </a>

  <a
    className="nav-link"
    href="#homework"
    onClick={(event) => {
      event.preventDefault()
      navigateTo('homework')
    }}
  >
    <span>📚</span> Homework
  </a>

  <a
    className="nav-link"
    href="#calendar"
    onClick={(event) => {
      event.preventDefault()
      navigateTo('calendar')
    }}
  >
    <span>📅</span> Calendar
  </a>

  <a
    className="nav-link"
    href="#ai-tools"
    onClick={(event) => {
      event.preventDefault()
      navigateTo('ai')
    }}
  >
    <span>✦</span> AI Tools
  </a>

  <a
    className="nav-link"
    href="#pdf-tools"
    onClick={(event) => {
      event.preventDefault()
      navigateTo('pdf')
    }}
  >
    <span>📄</span> PDF Tools
  </a>
</nav>

        <div className="sidebar-bottom">
          <p className="workspace-label">YOUR WORKSPACE</p>

          <div className="account-profile">
            <button
              type="button"
              className="profile-trigger"
              onClick={() => {
                setShowAccountMenu(!showAccountMenu)
                setShowUserDetails(false)
              }}
            >
              <div className="profile-avatar">
                {currentUser?.username?.charAt(0).toUpperCase()}
              </div>

              <div className="account-details">
                <strong>{currentUser?.username}</strong>
              </div>
            </button>

            {showAccountMenu && (
              <div className="account-menu">
                <button
                  type="button"
                  onClick={() => setShowUserDetails(!showUserDetails)}
                >
                  <span>👤</span> User Details
                </button>

                {showUserDetails && (
                  <div className="user-details-panel">
                    <strong>{currentUser?.username}</strong>
                    <p>{currentUser?.email}</p>
                  </div>
                )}

                <button type="button" onClick={handleLogout}>
                  <span>⇄</span> Switch User
                </button>

                <div className="account-menu-divider" />

                <button
                  type="button"
                  className="logout-option"
                  onClick={handleLogout}
                >
                  <span>↪</span> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <span className="breadcrumb">Workspace / Dashboard</span>
          <span className="status">
            <span /> Your workspace
          </span>
        </header>

        <section className="welcome">
          <p className="eyebrow">YOUR SPACE TO ACHIEVE MORE</p>
          <h1>Welcome to AURA <span>✦</span></h1>
          <p className="welcome-description">
            One workspace for your homework, documents, and smarter work.
          </p>
        </section>

        <section className="quick-section">
          <div className="feature-grid">
            {features.map((feature) => (
              <article
                className="feature-card"
                key={feature.title}
                onClick={() => {
                  const views: Record<string, ActiveView> = {
                    'Homework Planner': 'homework',
                    'AI Assistant': 'ai',
                    'PDF Tools': 'pdf',
                    'Calendar': 'calendar',
                  }

                  navigateTo(views[feature.title])
                }}
                style={{ cursor: 'pointer' }}
              >
                <div className={`feature-icon ${feature.color}`}>
                  {feature.icon}
                </div>

                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <span className="card-arrow">↗</span>
              </article>
            ))}
          </div>
        </section>

        <section className="getting-started">
          <div className="start-symbol">✦</div>
          <div>
            <h2>A Smarter Way to Get Things Done</h2>
            <p>
              Your personal productivity space is ready to grow.
              We'll add real features one step at a time.
            </p>
          </div>
        </section>

        <footer>AURA · Advanced User Resource Assistant</footer>
      </main>
    </div>
  )
}

export default App
