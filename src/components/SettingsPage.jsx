import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Settings, User, Image as ImageIcon, Moon, Sun, Shield, Bell, Check, Save, Sparkles, Globe, Code, Trophy } from 'lucide-react';

const ensureAbsoluteUrl = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('//')) {
    return trimmed;
  }
  if (trimmed.includes('.') || trimmed.includes('/')) {
    return `https://${trimmed}`;
  }
  return trimmed;
};

export default function SettingsPage() {
  const { user, updateProfile, theme, toggleTheme, isMobile } = useApp();

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    bio: user?.bio || '',
    college: user?.college || '',
    location: user?.location || '',
    avatar: user?.avatar || '👨‍🚀',
    banner: user?.banner || 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=1200&auto=format&fit=crop&q=80',
    github: user?.portfolioLinks?.github || '',
    linkedin: user?.portfolioLinks?.linkedin || '',
    leetcode: user?.portfolioLinks?.leetcode || '',
    codeforces: user?.portfolioLinks?.codeforces || '',
    portfolio: user?.portfolioLinks?.portfolio || '',
    privacy: user?.privacy || 'Public',
    emailNotifs: user?.emailNotifs ?? true,
    streakReminders: user?.streakReminders ?? true
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const banners = [
    'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1543722530-d2c3201371e7?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80'
  ];

  const avatars = ['👨‍🚀', '👩‍🚀', '🚀', '🪐', '👾', '⚡', '🌌', '🕳️', '🛰️', '🛸', '☄️', '👑'];

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfile({
      fullName: formData.fullName,
      bio: formData.bio,
      college: formData.college,
      location: formData.location,
      avatar: ensureAbsoluteUrl(formData.avatar) || formData.avatar,
      banner: ensureAbsoluteUrl(formData.banner) || formData.banner,
      portfolioLinks: {
        github: ensureAbsoluteUrl(formData.github),
        linkedin: ensureAbsoluteUrl(formData.linkedin),
        leetcode: ensureAbsoluteUrl(formData.leetcode),
        codeforces: ensureAbsoluteUrl(formData.codeforces),
        portfolio: ensureAbsoluteUrl(formData.portfolio)
      },
      privacy: formData.privacy,
      emailNotifs: formData.emailNotifs,
      streakReminders: formData.streakReminders
    });

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="container" style={{ padding: isMobile ? '20px 16px' : '40px 24px', maxWidth: '840px' }}>
      
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerBadge}>
          <Settings size={13} color="var(--primary)" />
          <span>ORBIT CONTROL CENTER</span>
        </div>
        <h2 style={{ fontSize: isMobile ? '1.6rem' : '2rem' }}>Profile & Platform Settings</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>
          Customize your cosmic banner, avatar, portfolio links, light/dark theme, and privacy preferences.
        </p>
      </div>

      {savedSuccess && (
        <div style={styles.successBanner}>
          <Check size={16} />
          <span>Profile configuration saved successfully!</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* 1. Theme Preferences */}
        <div className="glass-card" style={styles.card}>
          <h3 style={styles.cardTitle}>
            {theme === 'dark' ? <Moon size={16} color="var(--accent)" /> : <Sun size={16} color="var(--warning)" />}
            Appearance & Theme
          </h3>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-title)', fontSize: '0.9rem' }}>
                Current Mode: {theme === 'dark' ? 'Deep Space (Dark)' : 'Morning Sky (Light)'}
              </div>
              <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                Switch between high-contrast Dark Mode and elegant Light Mode.
              </div>
            </div>
            <button 
              type="button" 
              className="cosmic-btn cosmic-btn-secondary" 
              onClick={toggleTheme}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              Toggle {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </button>
          </div>
        </div>

        {/* 2. Avatar & Banner Customization */}
        <div className="glass-card" style={styles.card}>
          <h3 style={styles.cardTitle}>
            <ImageIcon size={16} color="var(--primary)" />
            Cosmic Banner & Profile Picture
          </h3>

          <div style={{ marginTop: '12px' }}>
            <span style={styles.inputLabel}>Select Avatar Emblem</span>
            <div style={styles.avatarGrid}>
              {avatars.map((av) => (
                <button
                  type="button"
                  key={av}
                  style={{
                    ...styles.avatarBtn,
                    borderColor: formData.avatar === av ? 'var(--primary)' : 'var(--card-border)',
                    background: formData.avatar === av ? 'var(--primary-glow)' : 'var(--bg-secondary)'
                  }}
                  onClick={() => setFormData({ ...formData, avatar: av })}
                >
                  {av}
                </button>
              ))}
            </div>
            <div style={{ marginTop: '8px' }}>
              <span style={styles.miniLabel}>Or enter Custom Profile Picture Image URL:</span>
              <input 
                type="text" 
                className="cosmic-input"
                placeholder="example.com/my-avatar.jpg or https://..."
                value={formData.avatar}
                onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
              />
            </div>
          </div>

          <div style={{ marginTop: '16px' }}>
            <span style={styles.inputLabel}>Select Banner Art</span>
            <div style={styles.bannerGrid}>
              {banners.map((b, i) => (
                <div 
                  key={i} 
                  style={{
                    ...styles.bannerThumb,
                    backgroundImage: `url(${b})`,
                    borderColor: formData.banner === b ? 'var(--primary)' : 'transparent'
                  }}
                  onClick={() => setFormData({ ...formData, banner: b })}
                />
              ))}
            </div>
            <div style={{ marginTop: '8px' }}>
              <span style={styles.miniLabel}>Or enter Custom Cover Banner Image URL:</span>
              <input 
                type="text" 
                className="cosmic-input"
                placeholder="example.com/my-banner.jpg or https://..."
                value={formData.banner}
                onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* 3. Personal Bio & Details */}
        <div className="glass-card" style={styles.card}>
          <h3 style={styles.cardTitle}>
            <User size={16} color="var(--success)" />
            Public Identity
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '12px', marginTop: '12px' }}>
            <div>
              <span style={styles.inputLabel}>Full Name</span>
              <input type="text" className="cosmic-input" value={formData.fullName} onChange={(e) => setFormData({ ...formData, fullName: e.target.value })} />
            </div>
            <div>
              <span style={styles.inputLabel}>College / University</span>
              <input type="text" className="cosmic-input" value={formData.college} onChange={(e) => setFormData({ ...formData, college: e.target.value })} />
            </div>
          </div>

          <div style={{ marginTop: '12px' }}>
            <span style={styles.inputLabel}>Location</span>
            <input type="text" className="cosmic-input" placeholder="e.g. Bangalore, India" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
          </div>

          <div style={{ marginTop: '12px' }}>
            <span style={styles.inputLabel}>About Section / Bio</span>
            <textarea className="cosmic-textarea" style={{ minHeight: '80px' }} value={formData.bio} onChange={(e) => setFormData({ ...formData, bio: e.target.value })} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '10px', marginTop: '12px' }}>
            <div>
              <span style={styles.inputLabel}>💼 LinkedIn Profile URL</span>
              <input type="text" className="cosmic-input" placeholder="linkedin.com/in/..." value={formData.linkedin} onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })} />
            </div>
            <div>
              <span style={styles.inputLabel}>🌐 Personal Portfolio URL</span>
              <input type="text" className="cosmic-input" placeholder="yourportfolio.dev" value={formData.portfolio} onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })} />
            </div>
            <div>
              <span style={styles.inputLabel}>💻 GitHub Profile URL</span>
              <input type="text" className="cosmic-input" placeholder="github.com/..." value={formData.github} onChange={(e) => setFormData({ ...formData, github: e.target.value })} />
            </div>
            <div>
              <span style={styles.inputLabel}>🧩 LeetCode Profile URL</span>
              <input type="text" className="cosmic-input" placeholder="leetcode.com/..." value={formData.leetcode} onChange={(e) => setFormData({ ...formData, leetcode: e.target.value })} />
            </div>
            <div>
              <span style={styles.inputLabel}>🏆 Codeforces Profile URL</span>
              <input type="text" className="cosmic-input" placeholder="codeforces.com/profile/..." value={formData.codeforces} onChange={(e) => setFormData({ ...formData, codeforces: e.target.value })} />
            </div>
          </div>
        </div>

        {/* 4. Privacy & Notifications */}
        <div className="glass-card" style={styles.card}>
          <h3 style={styles.cardTitle}>
            <Shield size={16} color="var(--gold)" />
            Privacy & Transmission Preferences
          </h3>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px' }}>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-title)', fontSize: '0.875rem' }}>Profile Visibility</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Public profiles can be viewed in Community search.</div>
            </div>
            <select className="cosmic-select" style={{ width: 'auto' }} value={formData.privacy} onChange={(e) => setFormData({ ...formData, privacy: e.target.value })}>
              <option value="Public">Public</option>
              <option value="Private">Private</option>
            </select>
          </div>
        </div>

        {/* Save CTA */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '12px' }}>
          <button type="submit" className="cosmic-btn cosmic-btn-primary" style={{ padding: '12px 28px', fontSize: '0.95rem' }}>
            <Save size={16} /> Save Settings
          </button>
        </div>

      </form>

    </div>
  );
}

const styles = {
  header: {
    marginBottom: '24px'
  },
  headerBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 10px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--primary-glow)',
    border: '1px solid var(--primary)',
    fontSize: '0.725rem',
    fontWeight: 700,
    color: 'var(--primary)',
    marginBottom: '8px'
  },
  successBanner: {
    padding: '12px 16px',
    borderRadius: 'var(--radius-sm)',
    background: 'rgba(52, 211, 153, 0.15)',
    border: '1px solid rgba(52, 211, 153, 0.3)',
    color: 'var(--success)',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '20px',
    fontSize: '0.875rem',
    fontWeight: 600
  },
  card: {
    padding: '20px'
  },
  cardTitle: {
    fontSize: '1rem',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    paddingBottom: '10px',
    borderBottom: '1px solid var(--card-border)'
  },
  inputLabel: {
    fontSize: '0.775rem',
    fontWeight: 600,
    color: 'var(--text-title)',
    display: 'block',
    marginBottom: '4px'
  },
  miniLabel: {
    fontSize: '0.725rem',
    color: 'var(--text-muted)'
  },
  avatarGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginTop: '6px'
  },
  avatarBtn: {
    width: '40px',
    height: '40px',
    fontSize: '1.3rem',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--card-border)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all var(--transition-fast)'
  },
  bannerGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '8px',
    marginTop: '6px'
  },
  bannerThumb: {
    height: '55px',
    borderRadius: 'var(--radius-sm)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    cursor: 'pointer',
    border: '2px solid transparent',
    transition: 'all var(--transition-fast)'
  }
};
