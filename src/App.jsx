import React from 'react';
import { useApp } from './context/AppContext';
import CosmicBackground from './components/CosmicBackground';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import Dashboard from './components/Dashboard';
import Library from './components/Library';
import Community from './components/Community';
import Leaderboard from './components/Leaderboard';
import HallOfFame from './components/HallOfFame';
import Achievements from './components/Achievements';
import Profile from './components/Profile';
import SolutionPage from './components/SolutionPage';
import NotificationsPage from './components/NotificationsPage';
import SettingsPage from './components/SettingsPage';
import AuthModal from './components/AuthModal';
import UploadModal from './components/UploadModal';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught React Error Boundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '80px 24px', textAlign: 'center', minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--text-title)', marginBottom: '8px' }}>Orbital Vector Calibrating...</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px', maxWidth: '450px' }}>
            A temporary component error occurred. Click below to refresh your connection.
          </p>
          <button 
            className="cosmic-btn cosmic-btn-primary"
            onClick={() => window.location.reload()}
          >
            Reload Connection
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const { currentView, isAuthModalOpen, closeAuthModal, loading } = useApp();

  // Premium Orbital Loading Screen
  if (loading) {
    return (
      <div style={styles.loadingScreen}>
        <CosmicBackground />
        <div style={styles.loaderWrapper}>
          <div style={styles.orbitalRingOuter} />
          <div style={styles.orbitalRingInner} />
          <div style={styles.loaderCore}>🚀</div>
        </div>
        <h2 className="gradient-text" style={styles.loadingTitle}>DSA Paglu</h2>
        <p style={styles.loadingSubtitle}>Calibrating orbital consistency vectors...</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* Background canvas */}
      <CosmicBackground />

      {/* Floating navigation header */}
      <Navbar />

      {/* Main View Container wrapped in ErrorBoundary */}
      <main className="main-content animate-fade-in" key={currentView}>
        <ErrorBoundary>
          {currentView === 'home' && <HeroSection />}
          {currentView === 'dashboard' && <Dashboard />}
          {currentView === 'library' && <Library />}
          {currentView === 'community' && <Community />}
          {currentView === 'leaderboard' && <Leaderboard />}
          {currentView === 'hall-of-fame' && <HallOfFame />}
          {currentView === 'achievements' && <Achievements />}
          {currentView === 'profile' && <Profile />}
          {currentView === 'solution' && <SolutionPage />}
          {currentView === 'notifications' && <NotificationsPage />}
          {currentView === 'settings' && <SettingsPage />}
        </ErrorBoundary>
      </main>

      {/* Auth Modal overlay */}
      <AuthModal isOpen={isAuthModalOpen} onClose={closeAuthModal} />

      {/* Global Upload Modal overlay */}
      <UploadModal />
    </div>
  );
}

const styles = {
  loadingScreen: {
    width: '100vw',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '16px',
    background: 'var(--bg-color)',
    position: 'fixed',
    top: 0,
    left: 0,
    zIndex: 9999
  },
  loaderWrapper: {
    position: 'relative',
    width: '100px',
    height: '100px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  orbitalRingOuter: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: '50%',
    border: '2px solid transparent',
    borderTopColor: 'var(--primary)',
    borderRightColor: 'var(--accent)',
    animation: 'spin 2s linear infinite'
  },
  orbitalRingInner: {
    position: 'absolute',
    width: '70%',
    height: '70%',
    borderRadius: '50%',
    border: '2px solid transparent',
    borderBottomColor: 'var(--warning)',
    borderLeftColor: 'var(--success)',
    animation: 'spin 1.2s linear reverse infinite'
  },
  loaderCore: {
    fontSize: '2rem'
  },
  loadingTitle: {
    fontSize: '1.8rem',
    fontWeight: 800,
    letterSpacing: '-0.02em'
  },
  loadingSubtitle: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)'
  }
};
