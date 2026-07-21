import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { 
  User, MapPin, Building, Globe, ExternalLink, 
  Flame, Award, Trophy, Code, Edit3, Check, Save, ArrowLeft,
  Calendar, CheckCircle2, Star, Sparkles, BookOpen, Layers, LogOut, Image as ImageIcon
} from 'lucide-react';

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

export default function Profile() {
  const { 
    user, viewedUsername, setViewedUsername, leaderboard, 
    solutions, achievements, updateProfile, setCurrentView, isMobile, logout 
  } = useApp();

  const [activeTab, setActiveTab] = useState('portfolio'); // 'portfolio' | 'edit'

  // Determine if viewing own profile or another user's public profile
  const targetUser = useMemo(() => {
    if (viewedUsername && viewedUsername !== user?.username) {
      const found = leaderboard.find(u => u.username === viewedUsername);
      if (found) return found;
    }
    return user;
  }, [viewedUsername, user, leaderboard]);

  const isOwnProfile = user && targetUser && user.username === targetUser.username;

  // Form State for editing profile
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
    portfolio: user?.portfolioLinks?.portfolio || ''
  });

  const [saving, setSaving] = useState(false);

  if (!targetUser) {
    return (
      <div className="container" style={styles.errorContainer}>
        <User size={28} color="var(--text-muted)" />
        <h3 style={{ marginTop: '8px', fontSize: '1.1rem' }}>Developer Profile Not Found</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>The requested profile does not exist.</p>
        <button className="cosmic-btn cosmic-btn-primary" onClick={() => { setViewedUsername(null); setCurrentView('dashboard'); }}>
          Return to Dashboard
        </button>
      </div>
    );
  }

  // Filter solutions uploaded by target user
  const userSolutions = solutions.filter(s => s.userId === targetUser.id || s.username === targetUser.username);

  // Calculate stats
  const totalSolved = targetUser.totalSolved || userSolutions.length;
  const easySolved = targetUser.difficultyStats?.easy || userSolutions.filter(s => s.difficulty === 'Easy').length;
  const mediumSolved = targetUser.difficultyStats?.medium || userSolutions.filter(s => s.difficulty === 'Medium').length;
  const hardSolved = targetUser.difficultyStats?.hard || userSolutions.filter(s => s.difficulty === 'Hard').length;

  // Heatmap 180-day calculation
  const heatmapDays = useMemo(() => {
    const days = [];
    const today = new Date();
    const solvesByDate = {};

    userSolutions.forEach(s => {
      const d = new Date(s.createdDate).toDateString();
      solvesByDate[d] = (solvesByDate[d] || 0) + 1;
    });

    for (let i = 180; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toDateString();
      const count = solvesByDate[dateStr] || 0;
      days.push({
        date: dateStr,
        count
      });
    }
    return days;
  }, [userSolutions]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setSaving(true);
    try {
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
        }
      });
      alert('🚀 Profile updated successfully!');
      setActiveTab('portfolio');
    } catch (err) {
      console.error(err);
      alert('Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const availableAvatars = ['👨‍🚀', '👩‍🚀', '🚀', '🪐', '👾', '⚡', '🌌', '🕳️', '🛰️', '🛸', '☄️', '👑'];
  const presetBanners = [
    'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1543722530-d2c3201371e7?w=1200&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=80'
  ];

  const isAvatarUrl = targetUser.avatar && (targetUser.avatar.startsWith('http://') || targetUser.avatar.startsWith('https://') || targetUser.avatar.startsWith('data:'));

  return (
    <div className="container" style={{ ...styles.container, paddingBottom: isMobile ? '70px' : '60px' }}>
      
      {/* Back Button if inspecting public profile */}
      {!isOwnProfile && (
        <button 
          style={styles.backBtn}
          onClick={() => setViewedUsername(null)}
        >
          <ArrowLeft size={13} /> Back to Standings
        </button>
      )}

      {/* 1. LINKEDIN-STYLE PROFILE CARD WITH COVER BANNER */}
      <div className="glass-card" style={styles.mainProfileCard}>
        
        {/* Cover Banner */}
        <div 
          style={{ 
            ...styles.coverBanner, 
            height: isMobile ? '90px' : '140px',
            backgroundImage: `url(${ensureAbsoluteUrl(targetUser.banner) || 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=1200&auto=format&fit=crop&q=80'})`
          }}
        >
          <div style={styles.coverOverlay} />
        </div>

        {/* Profile Info Header Content */}
        <div style={{ ...styles.profileHeaderContent, padding: isMobile ? '0 12px 14px 12px' : '0 20px 20px 20px' }}>
          
          {/* Avatar & Edit Action Row */}
          <div style={{ ...styles.avatarRow, marginTop: isMobile ? '-30px' : '-40px' }}>
            <div 
              style={{ ...styles.avatarWrapper, width: isMobile ? '68px' : '88px', height: isMobile ? '68px' : '88px', cursor: isAvatarUrl ? 'pointer' : 'default' }}
              onClick={() => {
                if (isAvatarUrl) {
                  window.open(ensureAbsoluteUrl(targetUser.avatar), '_blank', 'noopener,noreferrer');
                }
              }}
              title={isAvatarUrl ? "Click to view full profile picture" : "Profile Avatar"}
            >
              {isAvatarUrl ? (
                <img 
                  src={ensureAbsoluteUrl(targetUser.avatar)} 
                  alt="Profile Avatar" 
                  style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} 
                />
              ) : (
                <span style={{ fontSize: isMobile ? '2.2rem' : '3.4rem' }}>{targetUser.avatar || '👨‍🚀'}</span>
              )}
            </div>

            {isOwnProfile && (
              <div style={styles.tabToggleGroup}>
                <button 
                  style={{...styles.tabToggleBtn, ...(activeTab === 'portfolio' ? styles.tabToggleActive : {}), padding: isMobile ? '4px 8px' : '6px 12px', fontSize: isMobile ? '0.725rem' : '0.8rem'}}
                  onClick={() => setActiveTab('portfolio')}
                >
                  <BookOpen size={13} /> Portfolio
                </button>
                <button 
                  style={{...styles.tabToggleBtn, ...(activeTab === 'edit' ? styles.tabToggleActive : {}), padding: isMobile ? '4px 8px' : '6px 12px', fontSize: isMobile ? '0.725rem' : '0.8rem'}}
                  onClick={() => setActiveTab('edit')}
                >
                  <Edit3 size={13} /> Edit Profile
                </button>
                <button 
                  style={{...styles.tabToggleBtn, color: 'var(--danger)', borderColor: 'rgba(244, 63, 94, 0.4)', padding: isMobile ? '4px 8px' : '6px 12px', fontSize: isMobile ? '0.725rem' : '0.8rem'}}
                  onClick={logout}
                  title="Log Out of Orbit"
                >
                  <LogOut size={13} /> Log out
                </button>
              </div>
            )}
          </div>

          {/* User Name & Headline */}
          <div style={{ marginTop: isMobile ? '10px' : '14px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: isMobile ? '1.15rem' : '1.6rem', color: 'var(--text-title)' }}>
                {targetUser.fullName || targetUser.username}
              </h1>
              <span className="rank-badge rank-knight" style={{ fontSize: '0.675rem' }}>
                Level {targetUser.level || 1} Engineer
              </span>
            </div>

            <div style={{ ...styles.headlineText, fontSize: isMobile ? '0.785rem' : '0.875rem' }}>
              @{targetUser.username} • {targetUser.bio || 'Software Engineer & Algorithmic Problem Solver'}
            </div>

            {/* Location & College Pills */}
            <div style={styles.metaRow}>
              {targetUser.college && (
                <span style={styles.metaPill}>
                  <Building size={12} color="var(--text-muted)" /> {targetUser.college}
                </span>
              )}
              {targetUser.location && (
                <span style={styles.metaPill}>
                  <MapPin size={12} color="var(--text-muted)" /> {targetUser.location}
                </span>
              )}
              <span style={styles.metaPill}>
                <Flame size={12} color="var(--danger)" /> {targetUser.streakCurrent || 0}d Streak
              </span>
            </div>

            {/* Social / Portfolio Links Bar */}
            <div style={styles.socialBar}>
              {targetUser.portfolioLinks?.linkedin && (
                <a 
                  href={ensureAbsoluteUrl(targetUser.portfolioLinks.linkedin)} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="cosmic-btn cosmic-btn-secondary" 
                  style={{ ...styles.socialBtn, padding: isMobile ? '4px 8px' : '5px 10px', fontSize: isMobile ? '0.725rem' : '0.775rem' }}
                >
                  💼 LinkedIn <ExternalLink size={11} />
                </a>
              )}
              {targetUser.portfolioLinks?.portfolio && (
                <a 
                  href={ensureAbsoluteUrl(targetUser.portfolioLinks.portfolio)} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="cosmic-btn cosmic-btn-secondary" 
                  style={{ ...styles.socialBtn, padding: isMobile ? '4px 8px' : '5px 10px', fontSize: isMobile ? '0.725rem' : '0.775rem' }}
                >
                  🌐 Personal Portfolio <ExternalLink size={11} />
                </a>
              )}
              {targetUser.portfolioLinks?.github && (
                <a 
                  href={ensureAbsoluteUrl(targetUser.portfolioLinks.github)} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="cosmic-btn cosmic-btn-secondary" 
                  style={{ ...styles.socialBtn, padding: isMobile ? '4px 8px' : '5px 10px', fontSize: isMobile ? '0.725rem' : '0.775rem' }}
                >
                  <Code size={13} /> GitHub <ExternalLink size={11} />
                </a>
              )}
              {targetUser.portfolioLinks?.leetcode && (
                <a 
                  href={ensureAbsoluteUrl(targetUser.portfolioLinks.leetcode)} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="cosmic-btn cosmic-btn-secondary" 
                  style={{ ...styles.socialBtn, padding: isMobile ? '4px 8px' : '5px 10px', fontSize: isMobile ? '0.725rem' : '0.775rem' }}
                >
                  🧩 LeetCode <ExternalLink size={11} />
                </a>
              )}
              {targetUser.portfolioLinks?.codeforces && (
                <a 
                  href={ensureAbsoluteUrl(targetUser.portfolioLinks.codeforces)} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="cosmic-btn cosmic-btn-secondary" 
                  style={{ ...styles.socialBtn, padding: isMobile ? '4px 8px' : '5px 10px', fontSize: isMobile ? '0.725rem' : '0.775rem' }}
                >
                  <Trophy size={13} /> Codeforces <ExternalLink size={11} />
                </a>
              )}
            </div>

          </div>

        </div>
      </div>

      {activeTab === 'portfolio' ? (
        /* PORTFOLIO VIEW */
        <div style={styles.portfolioContent}>
          
          {/* STATS OVERVIEW CARDS */}
          <div style={{ ...styles.statsGrid, gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, 1fr)' }}>
            <div className="glass-card" style={styles.statCard}>
              <div style={styles.statIconBox}>
                <Flame size={18} color="var(--danger)" />
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-title)' }}>{targetUser.streakCurrent || 0} Days</div>
                <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>Current Streak</div>
              </div>
            </div>

            <div className="glass-card" style={styles.statCard}>
              <div style={styles.statIconBox}>
                <Trophy size={18} color="var(--warning)" />
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-title)' }}>{targetUser.streakLongest || 0} Days</div>
                <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>Longest Streak</div>
              </div>
            </div>

            <div className="glass-card" style={styles.statCard}>
              <div style={styles.statIconBox}>
                <Sparkles size={18} color="var(--primary)" />
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-title)' }}>{(targetUser.xp || 0).toLocaleString()}</div>
                <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>Total XP</div>
              </div>
            </div>

            <div className="glass-card" style={styles.statCard}>
              <div style={styles.statIconBox}>
                <Code size={18} color="var(--success)" />
              </div>
              <div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-title)' }}>{totalSolved}</div>
                <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>Problems Solved</div>
              </div>
            </div>
          </div>

          {/* DIFFICULTY MASTERY METRICS */}
          <div className="glass-card" style={{ padding: '16px', marginTop: '14px' }}>
            <h4 style={{ fontSize: '0.9rem', marginBottom: '12px', color: 'var(--text-title)' }}>Difficulty Distribution</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
              <div style={styles.diffBox}>
                <span className="difficulty-pill difficulty-easy">Easy</span>
                <div style={styles.diffVal}>{easySolved}</div>
              </div>
              <div style={styles.diffBox}>
                <span className="difficulty-pill difficulty-medium">Medium</span>
                <div style={styles.diffVal}>{mediumSolved}</div>
              </div>
              <div style={styles.diffBox}>
                <span className="difficulty-pill difficulty-hard">Hard</span>
                <div style={styles.diffVal}>{hardSolved}</div>
              </div>
            </div>
          </div>

          {/* CONTRIBUTION HEATMAP */}
          <div className="glass-card" style={{ padding: '16px', marginTop: '14px' }}>
            <h4 style={{ fontSize: '0.9rem', marginBottom: '10px', color: 'var(--text-title)' }}>180-Day Consistency Heatmap</h4>
            <div style={styles.heatmapScroll}>
              <div style={styles.heatmapGrid}>
                {heatmapDays.map((d, i) => (
                  <div 
                    key={i} 
                    style={{
                      ...styles.heatmapCell,
                      background: d.count > 0 ? 'var(--primary)' : 'var(--bg-tertiary)',
                      opacity: d.count > 0 ? Math.min(1, 0.4 + d.count * 0.3) : 0.4
                    }}
                    title={`${d.date}: ${d.count} questions solved`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* RECENT UPLOADS LIST */}
          <div className="glass-card" style={{ padding: '16px', marginTop: '14px' }}>
            <h4 style={{ fontSize: '0.9rem', marginBottom: '12px', color: 'var(--text-title)' }}>Recent Solved Questions ({userSolutions.length})</h4>
            {userSolutions.length === 0 ? (
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
                No solutions logged yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {userSolutions.slice(0, 10).map((sol) => (
                  <div key={sol.id} style={styles.solRow} onClick={() => { setCurrentView('solution'); }}>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text-title)', fontSize: '0.875rem' }}>{sol.questionTitle || sol.title}</div>
                      <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {sol.programmingLanguage || 'C++'} • {sol.timeComplexity || 'O(N)'} • {new Date(sol.createdDate).toLocaleDateString()}
                      </div>
                    </div>
                    <span className={`difficulty-pill difficulty-${(sol.difficulty || 'Medium').toLowerCase()}`}>
                      {sol.difficulty || 'Medium'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      ) : (
        /* EDIT PROFILE FORM */
        <div className="glass-card" style={{ ...styles.editCard, padding: isMobile ? '16px' : '24px' }}>
          <h3 style={{ fontSize: isMobile ? '1.05rem' : '1.2rem', marginBottom: '16px' }}>Edit Developer Profile</h3>

          <form onSubmit={handleSaveProfile} style={styles.editForm}>
            
            {/* Name & Headline */}
            <div style={{ ...styles.formGrid, gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr' }}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>Full Name *</label>
                <input 
                  type="text" 
                  className="cosmic-input"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.formLabel}>College / Institution</label>
                <input 
                  type="text" 
                  className="cosmic-input"
                  placeholder="e.g. IIT Delhi / Galactic Tech"
                  value={formData.college}
                  onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Location</label>
              <input 
                type="text" 
                className="cosmic-input"
                placeholder="e.g. Bangalore, India"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.formLabel}>About Section / Bio *</label>
              <textarea 
                className="cosmic-textarea"
                rows={3}
                placeholder="Write a short about section summarizing your journey, algorithms focus, and aspirations..."
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              />
            </div>

            {/* Avatar & Profile Pic Selection */}
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Profile Picture / Avatar Emblem</label>
              <div style={styles.avatarPickerRow}>
                {availableAvatars.map(av => (
                  <button 
                    type="button" 
                    key={av} 
                    style={{
                      ...styles.avatarChip,
                      ...(formData.avatar === av ? styles.avatarChipActive : {}),
                      width: isMobile ? '34px' : '38px',
                      height: isMobile ? '34px' : '38px'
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
                  placeholder="https://example.com/my-profile-pic.jpg"
                  value={formData.avatar}
                  onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                />
              </div>
            </div>

            {/* Cover Banner Selection */}
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>Cover Banner Art</label>
              <div style={styles.bannerGrid}>
                {presetBanners.map((b, i) => (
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
                  placeholder="https://example.com/my-banner.jpg"
                  value={formData.banner}
                  onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
                />
              </div>
            </div>

            <h4 style={{ fontSize: '0.9rem', marginTop: '12px', color: 'var(--text-title)' }}>Social & Portfolio Links</h4>

            <div style={{ ...styles.formGrid, gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr' }}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>💼 LinkedIn Profile URL</label>
                <input 
                  type="text" 
                  className="cosmic-input"
                  placeholder="linkedin.com/in/yourname or https://..."
                  value={formData.linkedin}
                  onChange={(e) => setFormData({ ...formData, linkedin: e.target.value })}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.formLabel}>🌐 Personal Portfolio / Website URL</label>
                <input 
                  type="text" 
                  className="cosmic-input"
                  placeholder="yourportfolio.dev or https://..."
                  value={formData.portfolio}
                  onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.formLabel}>💻 GitHub Profile URL</label>
                <input 
                  type="text" 
                  className="cosmic-input"
                  placeholder="github.com/username or https://..."
                  value={formData.github}
                  onChange={(e) => setFormData({ ...formData, github: e.target.value })}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.formLabel}>🧩 LeetCode Profile URL</label>
                <input 
                  type="text" 
                  className="cosmic-input"
                  placeholder="leetcode.com/username or https://..."
                  value={formData.leetcode}
                  onChange={(e) => setFormData({ ...formData, leetcode: e.target.value })}
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.formLabel}>🏆 Codeforces Profile URL</label>
                <input 
                  type="text" 
                  className="cosmic-input"
                  placeholder="codeforces.com/profile/username or https://..."
                  value={formData.codeforces}
                  onChange={(e) => setFormData({ ...formData, codeforces: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
              <button 
                type="submit" 
                className="cosmic-btn cosmic-btn-primary"
                disabled={saving}
                style={{ padding: '8px 18px', fontSize: '0.85rem' }}
              >
                <Save size={15} /> {saving ? 'Saving Changes...' : 'Save Profile Changes'}
              </button>

              <button 
                type="button" 
                className="cosmic-btn cosmic-btn-secondary"
                onClick={() => setActiveTab('portfolio')}
                style={{ padding: '8px 18px', fontSize: '0.85rem' }}
              >
                Cancel
              </button>
            </div>

          </form>

        </div>
      )}

    </div>
  );
}

const styles = {
  container: {
    paddingTop: '10px',
    paddingBottom: '60px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px'
  },
  errorContainer: {
    padding: '40px 16px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  backBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '0.8rem',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    alignSelf: 'flex-start'
  },
  mainProfileCard: {
    overflow: 'hidden'
  },
  coverBanner: {
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative',
    borderBottom: '1px solid var(--card-border)'
  },
  coverOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    background: 'linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.5))'
  },
  profileHeaderContent: {
    position: 'relative'
  },
  avatarRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: '8px'
  },
  avatarWrapper: {
    borderRadius: '50%',
    background: 'var(--bg-secondary)',
    border: '3px solid var(--card-bg)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: 'var(--shadow-card)',
    overflow: 'hidden'
  },
  tabToggleGroup: {
    display: 'flex',
    gap: '4px'
  },
  tabToggleBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--card-border)',
    borderRadius: 'var(--radius-xs)',
    color: 'var(--text-muted)',
    cursor: 'pointer'
  },
  tabToggleActive: {
    background: 'var(--primary-glow)',
    borderColor: 'var(--primary)',
    color: 'var(--primary)',
    fontWeight: 600
  },
  headlineText: {
    color: 'var(--text-muted)',
    marginTop: '2px'
  },
  metaRow: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap',
    marginTop: '8px'
  },
  metaPill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.75rem',
    color: 'var(--text-muted)'
  },
  socialBar: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    marginTop: '12px'
  },
  socialBtn: {
    borderRadius: 'var(--radius-full)',
    border: '1px solid var(--card-border)',
    textDecoration: 'none'
  },
  statsGrid: {
    display: 'grid',
    gap: '10px'
  },
  statCard: {
    padding: '14px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  statIconBox: {
    width: '36px',
    height: '36px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-tertiary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  diffBox: {
    padding: '10px',
    background: 'var(--bg-tertiary)',
    borderRadius: 'var(--radius-xs)',
    textAlign: 'center'
  },
  diffVal: {
    fontSize: '1.2rem',
    fontWeight: 700,
    marginTop: '4px',
    color: 'var(--text-title)'
  },
  heatmapScroll: {
    overflowX: 'auto',
    paddingBottom: '4px'
  },
  heatmapGrid: {
    display: 'flex',
    gap: '3px',
    flexWrap: 'wrap',
    minWidth: '600px'
  },
  heatmapCell: {
    width: '10px',
    height: '10px',
    borderRadius: '2px'
  },
  solRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '10px 12px',
    borderRadius: 'var(--radius-xs)',
    background: 'var(--bg-tertiary)',
    cursor: 'pointer'
  },
  editCard: {
    marginTop: '10px'
  },
  editForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px'
  },
  formGrid: {
    display: 'grid',
    gap: '12px'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  formLabel: {
    fontSize: '0.775rem',
    fontWeight: 600,
    color: 'var(--text-title)'
  },
  miniLabel: {
    fontSize: '0.725rem',
    color: 'var(--text-muted)'
  },
  avatarPickerRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
    marginTop: '4px'
  },
  avatarChip: {
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--card-border)',
    cursor: 'pointer',
    fontSize: '1.2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarChipActive: {
    borderColor: 'var(--primary)',
    background: 'var(--primary-glow)'
  },
  bannerGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '8px',
    marginTop: '4px'
  },
  bannerThumb: {
    height: '50px',
    borderRadius: 'var(--radius-xs)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    cursor: 'pointer',
    border: '2px solid transparent'
  }
};
