import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import UserAvatar from './UserAvatar';
import { 
  Sparkles, Award, Code, Heart, Plus, ArrowRight, Search, Zap, Clock, 
  Flame, ShieldCheck, Compass, Filter, MessageSquare, BookOpen, User, Layers, Rocket, Users, TrendingUp
} from 'lucide-react';

export default function Community() {
  const { solutions, leaderboard, achievements, viewUserProfile, setCurrentView, setSelectedSolutionId, isMobile } = useApp();
  
  // Page mode: 'developers' (Discover Developers) or 'feed' (Timeline Transmissions)
  const [viewMode, setViewMode] = useState('developers');
  
  // Developer Filters
  const [developerFilter, setDeveloperFilter] = useState('Trending'); 
  // 'Trending' | 'Most Consistent' | 'Most Active' | 'Highest XP' | 'Highest Streak' | 'Recently Joined'
  const [searchQuery, setSearchQuery] = useState('');

  // Feed Filter
  const [feedType, setFeedType] = useState('All');

  // Sorted and filtered developers list
  const filteredDevelopers = useMemo(() => {
    let list = [...(leaderboard || [])];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(u => 
        u.username.toLowerCase().includes(q) ||
        u.fullName.toLowerCase().includes(q) ||
        (u.college && u.college.toLowerCase().includes(q)) ||
        (u.bio && u.bio.toLowerCase().includes(q))
      );
    }

    if (developerFilter === 'Trending' || developerFilter === 'Highest XP') {
      list.sort((a,b) => (b.xp || 0) - (a.xp || 0));
    } else if (developerFilter === 'Most Consistent' || developerFilter === 'Highest Streak') {
      list.sort((a,b) => (b.streakCurrent || 0) - (a.streakCurrent || 0));
    } else if (developerFilter === 'Most Active') {
      list.sort((a,b) => (b.totalSolved || 0) - (a.totalSolved || 0));
    } else if (developerFilter === 'Recently Joined') {
      list.reverse();
    }

    return list;
  }, [leaderboard, developerFilter, searchQuery]);

  // Compile timeline events
  const timelineEvents = useMemo(() => {
    const events = [];

    (solutions || []).forEach(sol => {
      events.push({
        id: `sol_${sol.id}`,
        type: 'SOLUTION',
        userId: sol.userId,
        username: sol.username || 'Astronaut',
        avatar: sol.avatar || '👨‍🚀',
        timestamp: new Date(sol.createdDate || Date.now()),
        title: sol.questionTitle || sol.title || 'DSA Problem',
        difficulty: sol.difficulty || 'Medium',
        language: sol.programmingLanguage || sol.language || 'C++',
        approach: sol.shortApproach || sol.approach || 'Optimal algorithmic approach with memory efficiency.',
        timeComplexity: sol.timeComplexity || 'O(N)',
        solutionId: sol.id,
        likes: sol.likes || 0
      });
    });

    (leaderboard || []).forEach(u => {
      if (u.totalSolved >= 1) {
        events.push({
          id: `ach_1_${u.id}`,
          type: 'ACHIEVEMENT',
          userId: u.id,
          username: u.username || 'Astronaut',
          avatar: u.avatar || '👨‍🚀',
          timestamp: new Date(new Date().setDate(new Date().getDate() - 1)),
          badgeName: 'First Solve',
          badgeIcon: '🌌',
          badgeDesc: 'Logged their first solved question onto the cosmic grid.'
        });
      }
      if (u.totalSolved >= 50) {
        events.push({
          id: `ach_2_${u.id}`,
          type: 'ACHIEVEMENT',
          userId: u.id,
          username: u.username || 'Astronaut',
          avatar: u.avatar || '👨‍🚀',
          timestamp: new Date(new Date().setDate(new Date().getDate() - 2)),
          badgeName: 'Supernova Solved',
          badgeIcon: '🌟',
          badgeDesc: 'Orbited 50 total questions successfully.'
        });
      }
    });

    return events.sort((a,b) => b.timestamp - a.timestamp);
  }, [solutions, leaderboard]);

  const filteredFeed = useMemo(() => {
    let list = timelineEvents;
    if (feedType === 'Solutions') list = list.filter(e => e.type === 'SOLUTION');
    if (feedType === 'Unlocks') list = list.filter(e => e.type === 'ACHIEVEMENT');
    return list;
  }, [timelineEvents, feedType]);

  return (
    <div className="container" style={{ padding: isMobile ? '20px 16px' : '40px 24px' }}>
      
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerBadge}>
          <Compass size={14} style={{ color: 'var(--accent)' }} />
          <span>DEVELOPER DISCOVERY</span>
        </div>
        <h2 style={{ fontSize: isMobile ? '1.8rem' : '2.4rem' }} className="gradient-text">
          🌌 Community & Developers
        </h2>
        <p style={styles.subtitle}>
          Explore public profiles, inspect consistency heatmaps, and connect with engineers solving DSA daily.
        </p>
      </div>

      {/* Mode Switcher: Discover Developers vs Activity Feed */}
      <div className="glass-card" style={styles.modeCard}>
        <div style={styles.modeGroup}>
          <button
            style={{
              ...styles.modeBtn,
              ...(viewMode === 'developers' ? styles.modeBtnActive : {})
            }}
            onClick={() => setViewMode('developers')}
          >
            <Users size={16} /> Discover Developers ({leaderboard.length})
          </button>
          <button
            style={{
              ...styles.modeBtn,
              ...(viewMode === 'feed' ? styles.modeBtnActive : {})
            }}
            onClick={() => setViewMode('feed')}
          >
            <Rocket size={16} /> Transmissions Feed
          </button>
        </div>
      </div>

      {/* MODE 1: DISCOVER DEVELOPERS CARDS */}
      {viewMode === 'developers' && (
        <div>
          {/* Controls Bar */}
          <div style={styles.controlsBar}>
            {/* Search */}
            <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
              <Search size={14} style={styles.searchIcon} />
              <input 
                type="text" 
                className="cosmic-input" 
                style={{ paddingLeft: '32px' }}
                placeholder="Search developers by name, college, bio..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Filter Pills */}
            <div style={styles.filterPills}>
              {[
                'Trending', 'Most Consistent', 'Most Active', 'Highest XP', 'Highest Streak', 'Recently Joined'
              ].map(f => (
                <button
                  key={f}
                  style={{
                    ...styles.filterPill,
                    ...(developerFilter === f ? styles.filterPillActive : {})
                  }}
                  onClick={() => setDeveloperFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Pinterest-style Developer Grid */}
          <div style={{ ...styles.devGrid, gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(320px, 1fr))' }}>
            {filteredDevelopers.map((dev) => (
              <div 
                key={dev.id} 
                className="glass-card glass-card-interactive" 
                style={styles.devCard}
                onClick={() => viewUserProfile(dev.username)}
              >
                {/* Banner Header */}
                <div 
                  style={{
                    ...styles.devBanner,
                    backgroundImage: `url(${dev.banner || 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=1200&auto=format&fit=crop&q=80'})`
                  }}
                />

                <div style={styles.devBody}>
                  {/* Avatar & Title Info */}
                  <div style={styles.avatarRow}>
                    <div style={styles.avatarCircle}>
                      <UserAvatar avatar={dev.avatar} size="44px" />
                    </div>
                    <div style={styles.levelBadge}>Level {dev.level || 1}</div>
                  </div>

                  <div style={{ marginTop: '8px' }}>
                    <h3 style={{ fontSize: '1.05rem', color: 'var(--text-title)' }}>{dev.fullName}</h3>
                    <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>@{dev.username} • {dev.college || 'Cosmic Dev'}</div>
                  </div>

                  <p style={styles.bioSnippet}>
                    {dev.bio || 'Solving algorithms and building a consistent coding journey.'}
                  </p>

                  {/* Stats Grid */}
                  <div style={styles.devStatsGrid}>
                    <div style={styles.devStatItem}>
                      <Zap size={13} color="var(--warning)" />
                      <div>
                        <div style={styles.devStatVal}>{(dev.xp || 0).toLocaleString()}</div>
                        <div style={styles.devStatLabel}>XP</div>
                      </div>
                    </div>

                    <div style={styles.devStatItem}>
                      <Flame size={13} color="var(--danger)" />
                      <div>
                        <div style={styles.devStatVal}>{dev.streakCurrent || 0} Days</div>
                        <div style={styles.devStatLabel}>Streak</div>
                      </div>
                    </div>

                    <div style={styles.devStatItem}>
                      <Code size={13} color="var(--primary)" />
                      <div>
                        <div style={styles.devStatVal}>{dev.totalSolved || 0}</div>
                        <div style={styles.devStatLabel}>Solved</div>
                      </div>
                    </div>
                  </div>

                  {/* Mini Heatmap Preview */}
                  <div style={styles.miniHeatmapBox}>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Activity Matrix</div>
                    <div style={styles.miniGrid}>
                      {Array.from({ length: 28 }).map((_, i) => (
                        <div 
                          key={i} 
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '2px',
                            background: i % 4 === 0 ? 'var(--success)' : i % 3 === 0 ? 'rgba(52, 211, 153, 0.4)' : 'var(--bg-tertiary)'
                          }} 
                        />
                      ))}
                    </div>
                  </div>

                  {/* View Profile CTA */}
                  <button className="cosmic-btn cosmic-btn-secondary" style={{ width: '100%', marginTop: '12px', fontSize: '0.8rem' }}>
                    View Public Profile →
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODE 2: TIMELINE TRANSMISSIONS FEED */}
      {viewMode === 'feed' && (
        <div style={{ maxWidth: '780px', margin: '0 auto' }}>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
            {['All', 'Solutions', 'Unlocks'].map(t => (
              <button
                key={t}
                style={{
                  ...styles.filterPill,
                  ...(feedType === t ? styles.filterPillActive : {})
                }}
                onClick={() => setFeedType(t)}
              >
                {t}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {filteredFeed.map((e) => (
              <div key={e.id} className="glass-card" style={{ padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }} onClick={() => viewUserProfile(e.username)}>
                    <UserAvatar avatar={e.avatar} size="28px" />
                    <div>
                      <span style={{ fontWeight: 600, color: 'var(--text-title)', fontSize: '0.875rem' }}>@{e.username}</span>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        {e.timestamp.toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                  {e.type === 'SOLUTION' ? (
                    <span className={`difficulty-pill difficulty-${e.difficulty.toLowerCase()}`}>{e.difficulty}</span>
                  ) : (
                    <span className="platform-pill" style={{ color: 'var(--gold)' }}>🏆 Achievement</span>
                  )}
                </div>

                {e.type === 'SOLUTION' ? (
                  <div>
                    <h4 
                      style={{ fontSize: '1rem', cursor: 'pointer', color: 'var(--primary)' }}
                      onClick={() => { setSelectedSolutionId(e.solutionId); setCurrentView('solution'); }}
                    >
                      {e.title}
                    </h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-main)', marginTop: '4px' }}>{e.approach}</p>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '10px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      <span>💻 {e.language}</span>
                      <span>⚡ {e.timeComplexity}</span>
                    </div>
                  </div>
                ) : (
                  <div>
                    <h4 style={{ fontSize: '1rem', color: 'var(--warning)' }}>{e.badgeIcon} Unlocked: {e.badgeName}</h4>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-main)', marginTop: '4px' }}>{e.badgeDesc}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}

const styles = {
  header: {
    textAlign: 'center',
    marginBottom: '28px'
  },
  headerBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 12px',
    borderRadius: 'var(--radius-full)',
    background: 'var(--primary-glow)',
    border: '1px solid var(--primary)',
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--primary)',
    marginBottom: '8px'
  },
  subtitle: {
    fontSize: '0.875rem',
    color: 'var(--text-muted)',
    maxWidth: '540px',
    margin: '6px auto 0 auto'
  },
  modeCard: {
    padding: '6px',
    maxWidth: '500px',
    margin: '0 auto 28px auto'
  },
  modeGroup: {
    display: 'flex',
    gap: '6px'
  },
  modeBtn: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '8px 12px',
    background: 'transparent',
    border: 'none',
    borderRadius: 'var(--radius-xs)',
    color: 'var(--text-muted)',
    fontSize: '0.825rem',
    fontWeight: 500,
    cursor: 'pointer'
  },
  modeBtnActive: {
    color: 'var(--text-title)',
    background: 'var(--bg-tertiary)',
    fontWeight: 600
  },
  controlsBar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '24px'
  },
  searchIcon: {
    position: 'absolute',
    left: '10px',
    top: '12px',
    color: 'var(--text-muted)'
  },
  filterPills: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px'
  },
  filterPill: {
    padding: '6px 12px',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--card-border)',
    borderRadius: 'var(--radius-full)',
    color: 'var(--text-muted)',
    fontSize: '0.75rem',
    fontWeight: 500,
    cursor: 'pointer'
  },
  filterPillActive: {
    color: 'var(--text-title)',
    background: 'var(--bg-tertiary)',
    borderColor: 'var(--primary)',
    fontWeight: 600
  },
  devGrid: {
    display: 'grid',
    gap: '20px'
  },
  devCard: {
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column'
  },
  devBanner: {
    height: '80px',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    position: 'relative'
  },
  devBody: {
    padding: '16px',
    position: 'relative',
    marginTop: '-24px'
  },
  avatarRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end'
  },
  avatarCircle: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    background: 'var(--bg-secondary)',
    border: '2px solid var(--card-border)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.6rem'
  },
  levelBadge: {
    padding: '2px 8px',
    borderRadius: 'var(--radius-xs)',
    background: 'var(--primary-glow)',
    border: '1px solid var(--primary)',
    color: 'var(--primary)',
    fontSize: '0.7rem',
    fontWeight: 700
  },
  bioSnippet: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    marginTop: '6px',
    lineHeight: 1.4,
    minHeight: '34px'
  },
  devStatsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr 1fr',
    gap: '8px',
    marginTop: '12px',
    padding: '8px',
    background: 'var(--bg-tertiary)',
    borderRadius: 'var(--radius-xs)'
  },
  devStatItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  devStatVal: {
    fontSize: '0.825rem',
    fontWeight: 700,
    color: 'var(--text-title)'
  },
  devStatLabel: {
    fontSize: '0.65rem',
    color: 'var(--text-muted)'
  },
  miniHeatmapBox: {
    marginTop: '12px',
    padding: '8px',
    background: 'var(--bg-secondary)',
    borderRadius: 'var(--radius-xs)',
    border: '1px solid var(--card-border)'
  },
  miniGrid: {
    display: 'flex',
    gap: '3px',
    flexWrap: 'wrap'
  }
};
