import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Sparkles, AlertCircle, Rocket, Mail, Lock, User, KeyRound, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function AuthModal({ isOpen, onClose }) {
  const { login, signup, loginWithGoogle, resetPassword } = useApp();
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'signup' | 'forgot'
  
  // Registration & Auth fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const formatAuthError = (err) => {
    const code = (err?.code || err?.message || '').toLowerCase();
    if (code.includes('operation-not-allowed')) {
      return `⚠️ Email/Password Provider Disabled: Enable Email/Password in Firebase Console -> Authentication -> Sign-in method -> Email/Password -> Enable.`;
    }
    if (code.includes('unauthorized-domain') || code.includes('unauthorized domain')) {
      return `⚠️ Domain Not Authorized: Add ${window.location.hostname} to Firebase Console -> Authentication -> Settings -> Authorized Domains.`;
    }
    if (code.includes('weak-password')) {
      return `Password is too weak. Please use at least 6 characters.`;
    }
    if (code.includes('invalid-email')) {
      return `Invalid email address format. Please enter a valid email.`;
    }
    if (code.includes('email-already-in-use')) {
      return `An account with this email address already exists. Try logging in instead.`;
    }
    if (code.includes('wrong-password') || code.includes('user-not-found') || code.includes('invalid-credential')) {
      return `Invalid email address or password. Please verify your credentials.`;
    }
    if (code.includes('api-key') || code.includes('invalid-api-key')) {
      return `⚠️ Invalid API Key: Check VITE_FIREBASE_API_KEY in Vercel Environment Variables.`;
    }
    return err.message || 'Authentication failed. Check your network or credentials.';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (activeTab === 'login') {
        if (password.length < 6) {
          setError('Password must be at least 6 characters.');
          setSubmitting(false);
          return;
        }
        await login(email, password);
        onClose();
      } else if (activeTab === 'signup') {
        if (!username.trim() || !fullName.trim()) {
          setError('Please provide your Full Name and Username.');
          setSubmitting(false);
          return;
        }
        if (password.length < 6) {
          setError('Password must be at least 6 characters long.');
          setSubmitting(false);
          return;
        }
        await signup(email, password, username, fullName);
        setSuccessMsg('🎉 Account created! Check your inbox for a Firebase email verification link.');
        setTimeout(() => onClose(), 2500);
      } else {
        await resetPassword(email);
        setSuccessMsg(`✉️ Password reset coordinates sent to ${email}`);
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await loginWithGoogle();
      onClose();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modalGlowOrb} />

      <div 
        style={styles.modalCard} 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button 
          style={styles.closeBtn} 
          onClick={onClose}
          aria-label="Close Modal"
        >
          <X size={20} />
        </button>

        {/* Header Branding */}
        <div style={styles.header}>
          <div style={styles.rocketBadge}>
            <Rocket size={28} color="var(--primary)" />
          </div>

          <h2 style={styles.title}>
            {activeTab === 'login' && 'Enter The Orbit'}
            {activeTab === 'signup' && 'Create Developer Account'}
            {activeTab === 'forgot' && 'Reset Password'}
          </h2>

          <p style={styles.subtitle}>
            {activeTab === 'login' && 'Access your daily algorithm streak and Cloud Firebase profile.'}
            {activeTab === 'signup' && 'Register your permanent profile in Cloud Firestore.'}
            {activeTab === 'forgot' && 'Enter your email to receive recovery instructions.'}
          </p>
        </div>

        {/* Tab Switcher Pills */}
        <div style={styles.tabContainer}>
          <button 
            type="button"
            style={{
              ...styles.tabBtn,
              ...(activeTab === 'login' ? styles.tabBtnActive : {})
            }}
            onClick={() => { setActiveTab('login'); setError(''); setSuccessMsg(''); }}
          >
            Login
          </button>
          <button 
            type="button"
            style={{
              ...styles.tabBtn,
              ...(activeTab === 'signup' ? styles.tabBtnActive : {})
            }}
            onClick={() => { setActiveTab('signup'); setError(''); setSuccessMsg(''); }}
          >
            Register
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div style={styles.errorAlert}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div style={styles.successAlert}>
            <CheckCircle2 size={16} />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Auth Form */}
        <form onSubmit={handleSubmit} style={styles.form}>
          {activeTab === 'signup' && (
            <>
              <div style={styles.inputGroup}>
                <label style={styles.label}>Full Name *</label>
                <div style={styles.inputWrapper}>
                  <User size={16} style={styles.inputIcon} />
                  <input 
                    type="text" 
                    className="cosmic-input"
                    style={{ paddingLeft: '34px' }}
                    placeholder="e.g. Alex Turing" 
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>Unique Username *</label>
                <div style={styles.inputWrapper}>
                  <User size={16} style={styles.inputIcon} />
                  <input 
                    type="text" 
                    className="cosmic-input"
                    style={{ paddingLeft: '34px' }}
                    placeholder="e.g. alex_coder" 
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
              </div>
            </>
          )}

          <div style={styles.inputGroup}>
            <label style={styles.label}>Email Address *</label>
            <div style={styles.inputWrapper}>
              <Mail size={16} style={styles.inputIcon} />
              <input 
                type="email" 
                className="cosmic-input"
                style={{ paddingLeft: '34px' }}
                placeholder="you@domain.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {activeTab !== 'forgot' && (
            <div style={styles.inputGroup}>
              <div style={styles.labelRow}>
                <label style={styles.label}>Password *</label>
                {activeTab === 'login' && (
                  <span 
                    style={styles.forgotLink} 
                    onClick={() => setActiveTab('forgot')}
                  >
                    Forgot?
                  </span>
                )}
              </div>
              <div style={styles.inputWrapper}>
                <Lock size={16} style={styles.inputIcon} />
                <input 
                  type="password" 
                  className="cosmic-input"
                  style={{ paddingLeft: '34px' }}
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          {/* Primary Submit Button */}
          <button 
            type="submit" 
            className="cosmic-btn cosmic-btn-primary"
            style={{ width: '100%', marginTop: '6px', padding: '12px' }}
            disabled={submitting}
          >
            {submitting ? 'Connecting Cloud...' : activeTab === 'login' ? 'Sign In to Account' : activeTab === 'signup' ? 'Complete Registration & Send Email Verification' : 'Send Reset Link'}
            <ArrowRight size={16} />
          </button>
        </form>

        {/* Divider */}
        <div style={styles.dividerRow}>
          <div style={styles.dividerLine} />
          <span style={styles.dividerText}>OR</span>
          <div style={styles.dividerLine} />
        </div>

        {/* Google Authentication */}
        <button 
          type="button" 
          className="cosmic-btn cosmic-btn-secondary"
          style={{ width: '100%', padding: '10px' }}
          onClick={handleGoogleLogin}
          disabled={submitting}
        >
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
          </svg>
          Sign In with Google
        </button>

      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(0,0,0,0.8)',
    backdropFilter: 'blur(10px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2500,
    padding: '16px'
  },
  modalGlowOrb: {
    position: 'absolute',
    width: '300px',
    height: '300px',
    borderRadius: '50%',
    background: 'var(--primary-glow)',
    filter: 'blur(80px)',
    pointerEvents: 'none'
  },
  modalCard: {
    width: '100%',
    maxWidth: '440px',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--card-border)',
    borderRadius: 'var(--radius-lg)',
    padding: '28px 24px',
    position: 'relative',
    boxShadow: 'var(--shadow-card)'
  },
  closeBtn: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer'
  },
  header: {
    textAlign: 'center',
    marginBottom: '20px'
  },
  rocketBadge: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    background: 'var(--primary-glow)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 10px auto'
  },
  title: {
    fontSize: '1.25rem',
    color: 'var(--text-title)'
  },
  subtitle: {
    fontSize: '0.775rem',
    color: 'var(--text-muted)',
    marginTop: '4px'
  },
  tabContainer: {
    display: 'flex',
    gap: '4px',
    background: 'var(--bg-tertiary)',
    padding: '4px',
    borderRadius: 'var(--radius-sm)',
    marginBottom: '16px'
  },
  tabBtn: {
    flex: 1,
    padding: '6px',
    background: 'transparent',
    border: 'none',
    borderRadius: 'var(--radius-xs)',
    color: 'var(--text-muted)',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer'
  },
  tabBtnActive: {
    background: 'var(--bg-secondary)',
    color: 'var(--text-title)'
  },
  errorAlert: {
    padding: '10px 12px',
    borderRadius: 'var(--radius-xs)',
    background: 'rgba(244, 63, 94, 0.15)',
    border: '1px solid rgba(244, 63, 94, 0.3)',
    color: 'var(--danger)',
    fontSize: '0.775rem',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px'
  },
  successAlert: {
    padding: '10px 12px',
    borderRadius: 'var(--radius-xs)',
    background: 'rgba(52, 211, 153, 0.15)',
    border: '1px solid rgba(52, 211, 153, 0.3)',
    color: 'var(--success)',
    fontSize: '0.775rem',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  labelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  label: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'var(--text-title)'
  },
  forgotLink: {
    fontSize: '0.725rem',
    color: 'var(--primary)',
    cursor: 'pointer'
  },
  inputWrapper: {
    position: 'relative'
  },
  inputIcon: {
    position: 'absolute',
    left: '10px',
    top: '12px',
    color: 'var(--text-muted)'
  },
  dividerRow: {
    display: 'flex',
    alignItems: 'center',
    margin: '16px 0',
    gap: '10px'
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    background: 'var(--card-border)'
  },
  dividerText: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)',
    fontWeight: 600
  }
};
