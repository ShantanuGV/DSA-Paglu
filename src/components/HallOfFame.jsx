import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import UserAvatar from './UserAvatar';
import { Crown, Flame, Zap, Target, Star, Award, Shield, Sparkles, User, ExternalLink } from 'lucide-react';

export default function HallOfFame() {
  const { leaderboard, viewUserProfile, isMobile } = useApp();

  // Calculate Permanent Records
  const records = useMemo(() => {
    if (!leaderboard || leaderboard.length === 0) return [];

    const list = [...leaderboard];
    
    const longestStreak = list.reduce((max, u) => (u.streakLongest || u.streakCurrent || 0) > (max.streakLongest || max.streakCurrent || 0) ? u : max, list[0]);
    const highestXp = list.reduce((max, u) => (u.xp || 0) > (max.xp || 0) ? u : max, list[0]);
    const mostSolved = list.reduce((max, u) => (u.totalSolved || 0) > (max.totalSolved || 0) ? u : max, list[0]);
    const mostHard = list.reduce((max, u) => (u.difficultyStats?.hard || 0) > (max.difficultyStats?.hard || 0) ? u : max, list[0]);
    const highestLevel = list.reduce((max, u) => (u.level || 0) > (max.level || 0) ? u : max, list[0]);

    if (!longestStreak) return [];

    return [
      {
        category: 'Longest Streak Record',
        value: `${longestStreak.streakLongest || longestStreak.streakCurrent || 0} Days Consecutive`,
        holder: longestStreak,
        icon: Flame,
        color: 'var(--danger)',
        desc: 'Unwavering orbital dedication without breaking a single day cycle.'
      },
      {
        category: 'Highest XP Score',
        value: `${(highestXp.xp || 0).toLocaleString()} Total XP`,
        holder: highestXp,
        icon: Zap,
        color: 'var(--warning)',
        desc: 'Accumulated overall experience across algorithms, arrays, and graphs.'
      },
      {
        category: 'Most Problems Solved',
        value: `${mostSolved.totalSolved || 0} Questions Documented`,
        holder: mostSolved,
        icon: Target,
        color: 'var(--primary)',
        desc: 'Highest total quantity of algorithm challenges logged.'
      },
      {
        category: 'Hard Problem Conqueror',
        value: `${mostHard.difficultyStats?.hard || 0} Hard Solves`,
        holder: mostHard,
        icon: Crown,
        color: 'var(--accent)',
        desc: 'Mastered the most complex dynamic programming and graph hard problems.'
      },
      {
        category: 'Highest Engineering Level',
        value: `Level ${highestLevel.level || 1} Engineer`,
        holder: highestLevel,
        icon: Star,
        color: 'var(--gold)',
        desc: 'Achieved supreme rank through persistent problem solving.'
      }
    ];
  }, [leaderboard]);

  const foundingMembers = leaderboard.slice(0, 4);

  return (
    <div className="container" style={{ padding: isMobile ? '20px 16px' : '40px 24px' }}>
      
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerBadge}>
          <Crown size={14} color="var(--gold)" />
          <span>GALACTIC SANCTUARY</span>
        </div>
        <h2 style={{ fontSize: isMobile ? '1.8rem' : '2.4rem' }} className="gradient-text-gold">
          🏛️ Hall of Fame
        </h2>
        <p style={styles.subtitle}>
          Permanent immortalized records of the top algorithm engineers in the DSA Paglu cosmos.
        </p>
      </div>

      {/* 1. Permanent Record Monuments Grid */}
      <div style={{ ...styles.recordsGrid, gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(320px, 1fr))' }}>
        {records.map((rec, i) => {
          const Icon = rec.icon;
          return (
            <div key={i} className="glass-card glass-card-interactive" style={styles.recordCard} onClick={() => viewUserProfile(rec.holder.username)}>
              <div style={styles.cardHeader}>
                <div style={{ ...styles.iconBox, background: `rgba(251, 191, 36, 0.1)`, borderColor: rec.color }}>
                  <Icon size={20} color={rec.color} />
                </div>
                <span style={styles.categoryLabel}>{rec.category}</span>
              </div>

              <div style={styles.recordValue}>{rec.value}</div>
              <p style={styles.recordDesc}>{rec.desc}</p>

              <div style={styles.holderBar}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <UserAvatar avatar={rec.holder.avatar} size="36px" />
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--text-title)', fontSize: '0.875rem' }}>{rec.holder.fullName}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>@{rec.holder.username}</div>
                  </div>
                </div>
                <button className="cosmic-btn cosmic-btn-secondary" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
                  Profile <ExternalLink size={12} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* 2. Founding Members Shrine */}
      <div style={{ marginTop: '48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
          <Sparkles size={18} color="var(--primary)" />
          <h3 style={{ fontSize: '1.3rem', color: 'var(--text-title)' }}>🌌 Founding Members</h3>
        </div>

        <div style={{ ...styles.foundingGrid, gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, 1fr)' }}>
          {foundingMembers.map((m) => (
            <div key={m.id} className="glass-card" style={styles.foundingCard} onClick={() => viewUserProfile(m.username)}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
                <UserAvatar avatar={m.avatar} size="48px" />
              </div>
              <div style={{ fontWeight: 700, color: 'var(--text-title)', fontSize: '0.95rem' }}>{m.fullName}</div>
              <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginBottom: '8px' }}>@{m.username}</div>
              <div className="platform-pill" style={{ background: 'var(--gold-glow)', color: 'var(--gold)', borderColor: 'var(--gold)' }}>
                ⭐ Founding Pioneer
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

const styles = {
  header: {
    textAlign: 'center',
    marginBottom: '36px'
  },
  headerBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 12px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--gold-glow)',
    border: '1px solid var(--gold)',
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--gold)',
    marginBottom: '10px'
  },
  subtitle: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    maxWidth: '540px',
    margin: '8px auto 0 auto'
  },
  recordsGrid: {
    display: 'grid',
    gap: '20px'
  },
  recordCard: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    background: 'var(--card-bg)'
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '12px'
  },
  iconBox: {
    width: '40px',
    height: '40px',
    borderRadius: 'var(--radius-sm)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '1px solid transparent'
  },
  categoryLabel: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  recordValue: {
    fontSize: '1.5rem',
    fontWeight: 800,
    fontFamily: 'var(--font-heading)',
    color: 'var(--text-title)',
    marginBottom: '4px'
  },
  recordDesc: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    marginBottom: '16px'
  },
  holderBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '12px',
    borderTop: '1px solid var(--card-border)'
  },
  foundingGrid: {
    display: 'grid',
    gap: '16px'
  },
  foundingCard: {
    padding: '16px',
    textAlign: 'center',
    cursor: 'pointer'
  }
};
