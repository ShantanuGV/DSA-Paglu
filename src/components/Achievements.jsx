import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { Award, Lock, Sparkles, CheckCircle2, Trophy, Zap, Star, ShieldCheck, Compass } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function Achievements() {
  const { achievements } = useApp();
  const [activeCategory, setActiveCategory] = useState('All');

  // Trigger confetti when achievement is unlocked
  useEffect(() => {
    const handleUnlock = (e) => {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#6366F1', '#06B6D4', '#A855F7', '#10B981', '#F59E0B']
      });
    };

    window.addEventListener('COSMIC_ACHIEVEMENT_UNLOCKED', handleUnlock);
    return () => window.removeEventListener('COSMIC_ACHIEVEMENT_UNLOCKED', handleUnlock);
  }, []);

  // Filter achievements
  const filteredAchievements = achievements.filter(ach => {
    if (activeCategory === 'All') return true;
    return ach.category === activeCategory;
  });

  const totalUnlocked = achievements.filter(a => a.isUnlocked).length;
  const progressPercent = Math.round((totalUnlocked / (achievements.length || 1)) * 100) || 0;
  const totalXpEarned = achievements.filter(a => a.isUnlocked).reduce((acc, a) => acc + (a.xpValue || 0), 0);

  const categories = ['All', 'General', 'Consistency', 'Difficulty', 'Topic Mastery'];

  return (
    <div className="container" style={styles.container}>
      
      {/* 1. Header & Hero Overview */}
      <div style={styles.header}>
        <div style={styles.headerBadge}>
          <Trophy size={14} color="var(--accent)" />
          <span>Hall of Achievements</span>
        </div>
        <h2 style={styles.title} className="gradient-text">
          🏆 Cosmic Badges & Honor Trophies
        </h2>
        <p style={styles.subtitle}>
          Unlock spatial trophies by staying consistent, mastering algorithms, and conquering daily DSA missions.
        </p>
      </div>

      {/* 2. Galaxy Completion Vector Progress Panel */}
      <div className="glass-card" style={styles.progressCard}>
        <div style={styles.progressGlow} />
        
        <div style={styles.progressHeader}>
          <div>
            <div style={styles.progressTag}>
              <Sparkles size={13} color="var(--accent)" />
              <span>GALAXY COMPLETION VECTOR</span>
            </div>
            <h3 style={styles.progressTitle}>
              {totalUnlocked} of {achievements.length} Badges Unlocked
            </h3>
          </div>
          
          <div style={styles.statPillsGroup}>
            <div style={styles.statPill}>
              <Zap size={14} color="var(--warning)" />
              <span>+{totalXpEarned} XP Earned</span>
            </div>
            <div style={styles.percentBadge}>
              {progressPercent}%
            </div>
          </div>
        </div>

        {/* Animated Progress Bar */}
        <div style={styles.progressBarTrack}>
          <div 
            style={{
              ...styles.progressBarFill, 
              width: `${progressPercent}%`
            }} 
          >
            <div style={styles.progressShimmer} />
          </div>
        </div>

        <div style={styles.progressFooter}>
          <span>🚀 Keep solving daily challenges to claim remaining trophies</span>
          <span>{achievements.length - totalUnlocked} Badges Remaining</span>
        </div>
      </div>

      {/* 3. Category Filter Switcher Tabs */}
      <div style={styles.tabsWrapper}>
        {categories.map(cat => {
          const isActive = activeCategory === cat;
          const categoryCount = cat === 'All' 
            ? achievements.length 
            : achievements.filter(a => a.category === cat).length;
          
          return (
            <button 
              key={cat} 
              style={{
                ...styles.tabBtn, 
                ...(isActive ? styles.activeTab : {})
              }}
              onClick={() => setActiveCategory(cat)}
            >
              <span>{cat}</span>
              <span style={{
                ...styles.tabCount,
                ...(isActive ? styles.activeTabCount : {})
              }}>
                {categoryCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* 4. Collectible Badge Grid */}
      <div style={styles.grid}>
        {filteredAchievements.map(ach => {
          const isUnlocked = ach.isUnlocked;

          return (
            <div 
              className={`glass-card ${isUnlocked ? 'shiny-badge-hover' : ''}`} 
              key={ach.id} 
              style={{
                ...styles.badgeCard,
                ...(isUnlocked ? styles.unlockedCard : styles.lockedCard)
              }}
            >
              {/* Dynamic light reflector sweep */}
              {isUnlocked && <div style={styles.badgeReflector} />}
              
              <div style={styles.cardTopRow}>
                <span style={styles.categoryBadge}>{ach.category}</span>
                {isUnlocked ? (
                  <span style={styles.unlockedTag}>
                    <CheckCircle2 size={12} color="var(--success)" /> Unlocked
                  </span>
                ) : (
                  <span style={styles.lockedTag}>
                    <Lock size={12} color="var(--text-muted)" /> Locked
                  </span>
                )}
              </div>

              <div style={styles.iconContainer}>
                <div style={{
                  ...styles.iconBg,
                  ...(isUnlocked ? styles.unlockedIconBg : styles.lockedIconBg)
                }}>
                  <span style={{
                    fontSize: '2.5rem',
                    filter: isUnlocked ? 'drop-shadow(0 0 16px rgba(6, 182, 212, 0.4))' : 'grayscale(1) opacity(0.5)'
                  }}>
                    {ach.icon}
                  </span>
                </div>
                {!isUnlocked && (
                  <div style={styles.lockBadgeOverlay}>
                    <Lock size={14} color="#f8fafc" />
                  </div>
                )}
              </div>

              <div style={styles.cardContent}>
                <h4 style={{
                  color: isUnlocked ? 'var(--text-title)' : 'var(--text-muted)',
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  marginBottom: '6px'
                }}>
                  {ach.name}
                </h4>

                <p style={{
                  fontSize: '0.825rem',
                  color: isUnlocked ? 'var(--text-main)' : 'var(--text-muted)',
                  textAlign: 'center',
                  lineHeight: '1.45',
                  marginBottom: '16px'
                }}>
                  {ach.description}
                </p>
              </div>

              <div style={styles.cardFooter}>
                <span className={`rank-badge ${isUnlocked ? 'rank-voyager' : 'rank-cadet'}`}>
                  {isUnlocked ? (
                    <><ShieldCheck size={13} /> +{ach.xpValue} XP Granted</>
                  ) : (
                    `Reward • +${ach.xpValue} XP`
                  )}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* 5. Collectibles & Tips Info Banner */}
      <div className="glass-card" style={styles.infoBanner}>
        <div style={styles.infoIconCircle}>
          <Sparkles size={18} color="var(--accent)" />
        </div>
        <div style={styles.infoText}>
          <h5 style={{ fontSize: '0.9rem', color: 'var(--text-title)', marginBottom: '2px' }}>
            Pro Astronaut Tip
          </h5>
          <p style={{ fontSize: '0.825rem', color: 'var(--text-main)' }}>
            Logging daily solutions directly on your dashboard automatically triggers consistency milestones, unlocks category mastery badges, and awards XP to boost your rank!
          </p>
        </div>
      </div>

    </div>
  );
}

const styles = {
  container: {
    padding: '40px 24px 60px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '32px',
    zIndex: 10,
    position: 'relative'
  },
  header: {
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px'
  },
  headerBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 12px',
    borderRadius: '99px',
    background: 'rgba(6, 182, 212, 0.08)',
    border: '1px solid rgba(6, 182, 212, 0.2)',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'var(--accent)',
    letterSpacing: '0.04em',
    textTransform: 'uppercase'
  },
  title: {
    fontSize: '2.1rem',
    letterSpacing: '-0.02em',
    marginBottom: '2px'
  },
  subtitle: {
    fontSize: '0.925rem',
    color: 'var(--text-muted)',
    maxWidth: '620px'
  },
  progressCard: {
    padding: '28px 32px',
    position: 'relative',
    overflow: 'hidden',
    border: '1px solid var(--card-border)'
  },
  progressGlow: {
    position: 'absolute',
    top: '-50%',
    right: '-10%',
    width: '300px',
    height: '300px',
    background: 'radial-gradient(circle, rgba(99, 102, 241, 0.15) 0%, rgba(0,0,0,0) 70%)',
    pointerEvents: 'none'
  },
  progressHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '16px'
  },
  progressTag: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    color: 'var(--accent)',
    fontWeight: 700,
    letterSpacing: '0.08em',
    marginBottom: '6px'
  },
  progressTitle: {
    fontSize: '1.4rem',
    color: 'var(--text-title)'
  },
  statPillsGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  statPill: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 14px',
    borderRadius: '99px',
    background: 'rgba(245, 158, 11, 0.1)',
    border: '1px solid rgba(245, 158, 11, 0.25)',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--warning)'
  },
  percentBadge: {
    fontFamily: 'var(--font-heading)',
    fontSize: '1.8rem',
    fontWeight: 800,
    color: 'var(--accent)',
    lineHeight: 1
  },
  progressBarTrack: {
    width: '100%',
    height: '14px',
    background: 'rgba(15, 23, 42, 0.8)',
    border: '1px solid var(--card-border)',
    borderRadius: '99px',
    overflow: 'hidden',
    position: 'relative',
    boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.5)'
  },
  progressBarFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #6366f1 0%, #06b6d4 50%, #a855f7 100%)',
    borderRadius: '99px',
    transition: 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
    position: 'relative',
    overflow: 'hidden'
  },
  progressShimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)',
    animation: 'shimmer 2s infinite linear'
  },
  progressFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '12px',
    fontSize: '0.78rem',
    color: 'var(--text-muted)'
  },
  tabsWrapper: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'center',
    flexWrap: 'wrap'
  },
  tabBtn: {
    background: 'rgba(15, 23, 42, 0.4)',
    border: '1px solid var(--card-border)',
    padding: '8px 16px',
    fontSize: '0.875rem',
    fontWeight: 600,
    color: 'var(--text-muted)',
    cursor: 'pointer',
    borderRadius: '99px',
    transition: 'all 0.2s ease',
    fontFamily: 'var(--font-heading)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  activeTab: {
    background: 'rgba(6, 182, 212, 0.12)',
    borderColor: 'var(--accent)',
    color: 'var(--text-title)',
    boxShadow: '0 0 15px rgba(6, 182, 212, 0.2)'
  },
  tabCount: {
    fontSize: '0.725rem',
    padding: '2px 8px',
    borderRadius: '99px',
    background: 'rgba(255,255,255,0.06)',
    color: 'var(--text-muted)'
  },
  activeTabCount: {
    background: 'var(--accent)',
    color: '#030712',
    fontWeight: 700
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '24px'
  },
  badgeCard: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '24px 20px',
    position: 'relative',
    overflow: 'hidden',
    transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
    borderRadius: 'var(--radius-lg)'
  },
  unlockedCard: {
    borderColor: 'rgba(6, 182, 212, 0.3)',
    background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.75) 0%, rgba(24, 34, 62, 0.8) 100%)',
    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4), 0 0 20px rgba(6, 182, 212, 0.1)'
  },
  lockedCard: {
    opacity: 0.65,
    background: 'rgba(10, 15, 29, 0.5)',
    borderColor: 'rgba(255,255,255,0.05)',
    filter: 'grayscale(0.6)'
  },
  badgeReflector: {
    position: 'absolute',
    top: '-150%',
    left: '-150%',
    width: '300%',
    height: '300%',
    background: 'linear-gradient(45deg, rgba(255,255,255,0) 45%, rgba(255,255,255,0.12) 50%, rgba(255,255,255,0) 55%)',
    transition: 'all 0.6s ease',
    pointerEvents: 'none'
  },
  cardTopRow: {
    width: '100%',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px'
  },
  categoryBadge: {
    fontSize: '0.68rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-muted)'
  },
  unlockedTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.725rem',
    fontWeight: 600,
    color: 'var(--success)'
  },
  lockedTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.725rem',
    fontWeight: 600,
    color: 'var(--text-muted)'
  },
  iconContainer: {
    position: 'relative',
    margin: '8px 0 16px 0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconBg: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative'
  },
  unlockedIconBg: {
    background: 'radial-gradient(circle, rgba(6, 182, 212, 0.25) 0%, rgba(99, 102, 241, 0.05) 70%)',
    border: '2px solid rgba(6, 182, 212, 0.35)',
    boxShadow: '0 0 25px rgba(6, 182, 212, 0.25)'
  },
  lockedIconBg: {
    background: 'rgba(255,255,255,0.02)',
    border: '2px dashed rgba(255,255,255,0.1)'
  },
  lockBadgeOverlay: {
    position: 'absolute',
    bottom: '0',
    right: '0',
    background: 'rgba(15, 23, 42, 0.95)',
    border: '1px solid rgba(255,255,255,0.2)',
    borderRadius: '50%',
    padding: '5px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 10px rgba(0,0,0,0.5)'
  },
  cardContent: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    flex: 1
  },
  cardFooter: {
    marginTop: 'auto',
    width: '100%',
    display: 'flex',
    justifyContent: 'center'
  },
  infoBanner: {
    padding: '20px 24px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    borderRadius: 'var(--radius-lg)',
    background: 'linear-gradient(90deg, rgba(6, 182, 212, 0.08) 0%, rgba(99, 102, 241, 0.08) 100%)',
    border: '1px solid rgba(6, 182, 212, 0.2)'
  },
  infoIconCircle: {
    width: '42px',
    height: '42px',
    borderRadius: '50%',
    background: 'rgba(6, 182, 212, 0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  infoText: {
    display: 'flex',
    flexDirection: 'column'
  }
};
