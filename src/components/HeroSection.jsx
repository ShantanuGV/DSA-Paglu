import React from 'react';
import { useApp } from '../context/AppContext';
import UserAvatar from './UserAvatar';
import { 
  Flame, Award, Globe, Users, Trophy, Code, 
  ArrowRight, Zap, Star, Sparkles, TrendingUp, 
  Crown, Rocket, ShieldCheck, CheckCircle2, Quote
} from 'lucide-react';

export default function HeroSection({ onAuthClick }) {
  const { setCurrentView, openAuthModal, user, leaderboard = [], solutions = [], questions = [], isMobile } = useApp();

  // Pick top 3 for leaderboard preview
  const topThree = leaderboard ? leaderboard.slice(0, 3) : [];
  
  // Pick recent activities
  const recentActivities = solutions ? solutions.slice(0, 4) : [];

  const handleCTA = () => {
    if (user) {
      setCurrentView('dashboard');
    } else if (openAuthModal) {
      openAuthModal();
    } else if (onAuthClick) {
      onAuthClick();
    }
  };

  const activeCodersCount = (leaderboard && leaderboard.length > 0) ? leaderboard.length : (user ? 1 : 0);
  const totalSolvesCount = (solutions && solutions.length) ? solutions.length : 0;
  const topStreakValue = (leaderboard && leaderboard.length > 0) ? Math.max(0, ...leaderboard.map(u => u.streakCurrent || 0)) : (user?.streakCurrent || 0);
  const questionsCount = (questions && questions.length) ? questions.length : 0;

  return (
    <div style={{ ...styles.heroPage, width: '100%', maxWidth: '100%', boxSizing: 'border-box', paddingTop: isMobile ? '10px' : '20px', paddingBottom: isMobile ? '70px' : '60px' }}>
      
      {/* 1. Hero Main Section */}
      <section style={{ ...styles.heroSection, width: '100%', maxWidth: '100%', boxSizing: 'border-box', padding: isMobile ? '16px 0 10px 0' : '40px 0 20px 0' }}>
        <div style={{ ...styles.heroContainer, width: '100%', maxWidth: '100%', boxSizing: 'border-box', padding: '0 8px' }}>
          
          {/* Release Badge */}
          <div style={{ width: '100%', textAlign: 'center' }}>
            <div style={{ ...styles.heroBadge, fontSize: isMobile ? '0.675rem' : '0.75rem', padding: isMobile ? '3px 8px' : '4px 12px' }}>
              <span style={styles.badgeDot} />
              <span>DSA PAGLU • DEVELOPER PLATFORM</span>
            </div>
          </div>
          
          {/* Main Title (Bright White & 100% Visible) */}
          <h1 style={{ ...styles.heroTitle, fontSize: isMobile ? '1.35rem' : '2.4rem', color: '#ffffff', textAlign: 'center', width: '100%' }}>
            Build your algorithm streak.<br />
            <span style={{ color: 'var(--primary)' }}>Track consistency daily.</span>
          </h1>
          
          {/* Subtitle */}
          <p style={{ ...styles.heroSubtitle, fontSize: isMobile ? '0.8rem' : '0.95rem', textAlign: 'center', width: '100%', maxWidth: '600px' }}>
            A minimalistic developer platform inspired by GitHub & LeetCode. Track daily problem solving, 
            compete on global leaderboards, and build a technical portfolio.
          </p>

          {/* Action Buttons */}
          <div style={{ ...styles.ctaGroup, width: '100%', gap: isMobile ? '8px' : '12px' }}>
            <button 
              onClick={handleCTA}
              className="cosmic-btn cosmic-btn-primary"
              style={{ ...styles.primaryCtaBtn, width: isMobile ? '100%' : 'auto', padding: isMobile ? '10px' : '10px 20px', fontSize: isMobile ? '0.85rem' : '0.9rem' }}
            >
              <Rocket size={15} />
              <span>{user ? 'Open Dashboard' : 'Get Started'}</span>
              <ArrowRight size={15} />
            </button>

            <button 
              onClick={() => setCurrentView('library')}
              className="cosmic-btn cosmic-btn-secondary"
              style={{ ...styles.secondaryCtaBtn, width: isMobile ? '100%' : 'auto', padding: isMobile ? '10px' : '10px 20px', fontSize: isMobile ? '0.85rem' : '0.9rem' }}
            >
              <Code size={15} />
              <span>Browse Questions</span>
            </button>
          </div>

        </div>
      </section>

      {/* 2. Stat Counters Grid */}
      <section style={{ ...styles.statsSection, width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}>
        <div style={{ ...styles.statsGrid, width: '100%', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fit, minmax(180px, 1fr))', gap: isMobile ? '8px' : '12px' }}>
          
          <div className="glass-card" style={{ ...styles.statCard, width: '100%', padding: isMobile ? '10px' : '16px' }}>
            <div style={styles.statIconBox}>
              <Users size={16} color="var(--primary)" />
            </div>
            <div>
              <div style={{ ...styles.statValue, fontSize: isMobile ? '1.05rem' : '1.2rem' }}>{activeCodersCount}</div>
              <div style={{ ...styles.statLabel, fontSize: isMobile ? '0.7rem' : '0.75rem' }}>Registered Coders</div>
            </div>
          </div>

          <div className="glass-card" style={{ ...styles.statCard, width: '100%', padding: isMobile ? '10px' : '16px' }}>
            <div style={styles.statIconBox}>
              <Code size={16} color="var(--accent)" />
            </div>
            <div>
              <div style={{ ...styles.statValue, fontSize: isMobile ? '1.05rem' : '1.2rem' }}>{totalSolvesCount}</div>
              <div style={{ ...styles.statLabel, fontSize: isMobile ? '0.7rem' : '0.75rem' }}>Solves Logged</div>
            </div>
          </div>

          <div className="glass-card" style={{ ...styles.statCard, width: '100%', padding: isMobile ? '10px' : '16px' }}>
            <div style={styles.statIconBox}>
              <Flame size={16} color="var(--danger)" />
            </div>
            <div>
              <div style={{ ...styles.statValue, fontSize: isMobile ? '1.05rem' : '1.2rem' }}>{topStreakValue} Days</div>
              <div style={{ ...styles.statLabel, fontSize: isMobile ? '0.7rem' : '0.75rem' }}>Top Streak</div>
            </div>
          </div>

          <div className="glass-card" style={{ ...styles.statCard, width: '100%', padding: isMobile ? '10px' : '16px' }}>
            <div style={styles.statIconBox}>
              <Award size={16} color="var(--warning)" />
            </div>
            <div>
              <div style={{ ...styles.statValue, fontSize: isMobile ? '1.05rem' : '1.2rem' }}>{questionsCount}</div>
              <div style={{ ...styles.statLabel, fontSize: isMobile ? '0.7rem' : '0.75rem' }}>Questions Archived</div>
            </div>
          </div>

        </div>
      </section>

      {/* 3. Feature Showcase Grid */}
      <section style={{ ...styles.featuresSection, width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}>
        <h2 style={{ ...styles.sectionHeading, width: '100%', fontSize: isMobile ? '1.15rem' : '1.35rem', marginBottom: isMobile ? '14px' : '24px' }}>
          Built for Developer Consistency
        </h2>

        <div style={{ ...styles.featuresGrid, width: '100%', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(240px, 1fr))', gap: isMobile ? '10px' : '16px' }}>
          
          <div className="glass-card" style={{ ...styles.featureCard, width: '100%', padding: isMobile ? '14px' : '20px' }}>
            <div style={styles.featureIcon}>
              <Zap size={18} color="var(--primary)" />
            </div>
            <h3 style={{ ...styles.featureTitle, fontSize: isMobile ? '0.925rem' : '1rem' }}>Fast Solution Logging</h3>
            <p style={{ ...styles.featureDesc, fontSize: isMobile ? '0.785rem' : '0.85rem' }}>
              Log LeetCode, GFG, and Codeforces solutions in seconds with complexity metrics.
            </p>
          </div>

          <div className="glass-card" style={{ ...styles.featureCard, width: '100%', padding: isMobile ? '14px' : '20px' }}>
            <div style={styles.featureIcon}>
              <Globe size={18} color="var(--accent)" />
            </div>
            <h3 style={{ ...styles.featureTitle, fontSize: isMobile ? '0.925rem' : '1rem' }}>Developer Portfolio</h3>
            <p style={{ ...styles.featureDesc, fontSize: isMobile ? '0.785rem' : '0.85rem' }}>
              Share a clean developer portfolio with LinkedIn cover, headline, and 365-day heatmap grid.
            </p>
          </div>

          <div className="glass-card" style={{ ...styles.featureCard, width: '100%', padding: isMobile ? '14px' : '20px' }}>
            <div style={styles.featureIcon}>
              <Trophy size={18} color="var(--warning)" />
            </div>
            <h3 style={{ ...styles.featureTitle, fontSize: isMobile ? '0.925rem' : '1rem' }}>Global Standings</h3>
            <p style={{ ...styles.featureDesc, fontSize: isMobile ? '0.785rem' : '0.85rem' }}>
              Compete on XP, streak, and hard problem leaderboards with verified rank badges.
            </p>
          </div>

        </div>
      </section>

      {/* 4. Split Grid: Top Coders & Live Feed */}
      <section style={{ ...styles.splitSection, width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}>
        <div style={{ ...styles.splitGrid, width: '100%', gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(280px, 1fr))', gap: isMobile ? '12px' : '16px' }}>
          
          {/* Top Coders */}
          <div className="glass-card" style={{ ...styles.splitCard, width: '100%', padding: isMobile ? '12px 14px' : '16px 20px' }}>
            <div style={styles.splitCardHeader}>
              <h3 style={{ fontSize: isMobile ? '0.9rem' : '1rem' }}>🏆 Top Engineers</h3>
              <button className="cosmic-btn cosmic-btn-secondary" style={{ padding: '3px 8px', fontSize: '0.7rem' }} onClick={() => setCurrentView('leaderboard')}>
                View All
              </button>
            </div>

            <div style={{ ...styles.coderList, width: '100%' }}>
              {topThree.length === 0 ? (
                <div style={{ padding: '16px', textAlign: 'center', fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                  No engineers registered yet. Be the first to join!
                </div>
              ) : (
                topThree.map((coder, idx) => (
                  <div key={coder.id || idx} style={{ ...styles.coderRow, width: '100%', padding: isMobile ? '6px 8px' : '8px' }}>
                    <span style={{ fontWeight: 700, width: '16px', color: 'var(--text-muted)', fontSize: '0.75rem' }}>#{idx + 1}</span>
                    <UserAvatar avatar={coder.avatar} size="24px" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-title)', fontSize: isMobile ? '0.8rem' : '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{coder.fullName}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>@{coder.username}</div>
                    </div>
                    <span style={{ fontWeight: 700, fontSize: isMobile ? '0.775rem' : '0.85rem', color: 'var(--primary)' }}>{coder.xp} XP</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Submissions */}
          <div className="glass-card" style={{ ...styles.splitCard, width: '100%', padding: isMobile ? '12px 14px' : '16px 20px' }}>
            <div style={styles.splitCardHeader}>
              <h3 style={{ fontSize: isMobile ? '0.9rem' : '1rem' }}>⚡ Recent Activity</h3>
              <button className="cosmic-btn cosmic-btn-secondary" style={{ padding: '3px 8px', fontSize: '0.7rem' }} onClick={() => setCurrentView('community')}>
                Feed
              </button>
            </div>

            <div style={{ ...styles.coderList, width: '100%' }}>
              {recentActivities.length === 0 ? (
                <div style={{ padding: '16px', textAlign: 'center', fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                  No activity logged yet. Be the first to log a solve!
                </div>
              ) : (
                recentActivities.map((act) => (
                  <div key={act.id} style={{ ...styles.coderRow, width: '100%', padding: isMobile ? '6px 8px' : '8px' }}>
                    <UserAvatar avatar={act.avatar} size="24px" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, color: 'var(--text-title)', fontSize: isMobile ? '0.8rem' : '0.85rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{act.questionTitle}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>@{act.username} • {act.programmingLanguage || 'C++'}</div>
                    </div>
                    <span className={`diff-badge ${act.difficulty === 'Hard' ? 'diff-hard' : act.difficulty === 'Medium' ? 'diff-medium' : 'diff-easy'}`}>
                      {act.difficulty}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </section>

    </div>
  );
}

const styles = {
  heroPage: {
    paddingTop: '10px',
    paddingBottom: '60px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  },
  heroSection: {
    textAlign: 'center',
    padding: '20px 0 10px 0'
  },
  heroContainer: {
    maxWidth: '780px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px'
  },
  badgeWrapper: {
    display: 'inline-block'
  },
  heroBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 12px',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--card-border)',
    borderRadius: 'var(--radius-full)',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#ffffff',
    fontFamily: 'var(--font-mono)'
  },
  badgeDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'var(--success)'
  },
  heroTitle: {
    color: '#ffffff',
    fontWeight: 700,
    lineHeight: '1.25',
    letterSpacing: '-0.02em',
    margin: '4px 0'
  },
  heroSubtitle: {
    color: 'var(--text-muted)',
    lineHeight: '1.5',
    maxWidth: '600px'
  },
  ctaGroup: {
    display: 'flex',
    marginTop: '8px',
    flexWrap: 'wrap',
    justifyContent: 'center'
  },
  primaryCtaBtn: {},
  secondaryCtaBtn: {},
  statsSection: {
    maxWidth: '1000px',
    margin: '0 auto',
    width: '100%'
  },
  statsGrid: {
    display: 'grid'
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  statIconBox: {
    width: '32px',
    height: '32px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-tertiary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  statValue: {
    fontWeight: 700,
    fontFamily: 'var(--font-heading)',
    color: '#ffffff'
  },
  statLabel: {
    color: 'var(--text-muted)'
  },
  featuresSection: {
    maxWidth: '1000px',
    margin: '0 auto',
    width: '100%'
  },
  sectionHeading: {
    textAlign: 'center',
    color: '#ffffff'
  },
  featuresGrid: {
    display: 'grid'
  },
  featureCard: {},
  featureIcon: {
    width: '32px',
    height: '32px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-tertiary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '10px'
  },
  featureTitle: {
    marginBottom: '4px',
    color: '#ffffff'
  },
  featureDesc: {
    color: 'var(--text-muted)',
    lineHeight: '1.4'
  },
  splitSection: {
    maxWidth: '1000px',
    margin: '0 auto',
    width: '100%'
  },
  splitGrid: {
    display: 'grid'
  },
  splitCard: {},
  splitCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '10px'
  },
  coderList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  coderRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    borderRadius: 'var(--radius-xs)',
    background: 'var(--bg-color)',
    border: '1px solid var(--card-border)'
  }
};
