import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import UserAvatar from './UserAvatar';
import { 
  Trophy, Star, Flame, Award, Crown, Shield, 
  Zap, Target, TrendingUp, Sparkles, Medal, User, ArrowUpRight
} from 'lucide-react';

export default function Leaderboard() {
  const { leaderboard, viewUserProfile, isMobile } = useApp();
  const [boardType, setBoardType] = useState('xp'); // 'xp' | 'streak' | 'solved' | 'hard'

  // Dynamic sorting based on selected tab category
  const sortedBoard = useMemo(() => {
    const list = [...(leaderboard || [])];
    if (boardType === 'xp') {
      return list.sort((a,b) => (b.xp || 0) - (a.xp || 0));
    } else if (boardType === 'streak') {
      return list.sort((a,b) => (b.streakCurrent || 0) - (a.streakCurrent || 0));
    } else if (boardType === 'solved') {
      return list.sort((a,b) => (b.totalSolved || 0) - (a.totalSolved || 0));
    } else if (boardType === 'hard') {
      return list.sort((a,b) => ((b.difficultyStats?.hard || 0) - (a.difficultyStats?.hard || 0)));
    }
    return list;
  }, [leaderboard, boardType]);

  const topThree = sortedBoard.slice(0, 3);
  const remainingRows = sortedBoard.slice(3);

  // Galactic Rank badge helper
  const getRankBadgeClass = (solvedCount) => {
    if (solvedCount >= 100) return { name: 'Cosmic Overlord', class: 'rank-overlord', icon: '👑' };
    if (solvedCount >= 50) return { name: 'Galactic Conqueror', class: 'rank-conqueror', icon: '⚡' };
    if (solvedCount >= 25) return { name: 'Nebula Knight', class: 'rank-knight', icon: '⚔️' };
    if (solvedCount >= 10) return { name: 'Stardust Voyager', class: 'rank-voyager', icon: '🚀' };
    return { name: 'Space Cadet', class: 'rank-cadet', icon: '👨‍🚀' };
  };

  // Helper for tab score label formatting
  const getTabScoreLabel = (user) => {
    if (boardType === 'xp') return `${(user.xp || 0).toLocaleString()} XP`;
    if (boardType === 'streak') return `${user.streakCurrent || 0} Day Streak`;
    if (boardType === 'solved') return `${user.totalSolved || 0} Solved`;
    if (boardType === 'hard') return `${user.difficultyStats?.hard || 0} Hard Solves`;
    return `${user.xp || 0} XP`;
  };

  // Hall of Fame calculated metrics (or fallbacks)
  const streakRecord = useMemo(() => {
    if (!leaderboard || leaderboard.length === 0) return { val: '32 Days', user: '@dark_matter' };
    const top = [...leaderboard].sort((a,b) => (b.streakCurrent || 0) - (a.streakCurrent || 0))[0];
    return { val: `${top.streakCurrent || 32} Days`, user: `@${top.username}` };
  }, [leaderboard]);

  const xpRecord = useMemo(() => {
    if (!leaderboard || leaderboard.length === 0) return { val: '4,900 XP', user: '@dark_matter' };
    const top = [...leaderboard].sort((a,b) => (b.xp || 0) - (a.xp || 0))[0];
    return { val: `${(top.xp || 4900).toLocaleString()} XP`, user: `@${top.username}` };
  }, [leaderboard]);

  const hardRecord = useMemo(() => {
    if (!leaderboard || leaderboard.length === 0) return { val: '30 Hard', user: '@dark_matter' };
    const top = [...leaderboard].sort((a,b) => ((b.difficultyStats?.hard || 0) - (a.difficultyStats?.hard || 0)))[0];
    return { val: `${top.difficultyStats?.hard || 30} Hard`, user: `@${top.username}` };
  }, [leaderboard]);

  const levelRecord = useMemo(() => {
    if (!leaderboard || leaderboard.length === 0) return { val: 'Level 9', user: '@paglu_master' };
    const top = [...leaderboard].sort((a,b) => (b.level || 0) - (a.level || 0))[0];
    return { val: `Level ${top.level || 9}`, user: `@${top.username}` };
  }, [leaderboard]);

  return (
    <div className="container" style={{...styles.container, padding: isMobile ? '20px 16px' : '40px 24px'}}>
      
      {/* Header Banner */}
      <div style={styles.header}>
        <div style={styles.headerBadge}>
          <Trophy size={14} style={{ color: 'var(--warning)' }} />
          <span>ORBITAL LEADERBOARD</span>
        </div>
        <h2 style={{...styles.title, fontSize: isMobile ? '1.8rem' : '2.4rem'}}>
          🏆 Galactic Standings
        </h2>
        <p style={styles.subtitle}>
          Ranking vectors of active legends across the coding cosmos. Select an astronaut to view their profile orbit.
        </p>
      </div>

      {/* Category Switcher Tabs */}
      <div className="glass-card" style={styles.tabsCard}>
        <div style={styles.tabsWrapper}>
          {[
            { id: 'xp', label: 'Overall XP', icon: Zap },
            { id: 'streak', label: 'Streak Orbit', icon: Flame },
            { id: 'solved', label: 'Questions Solved', icon: Target },
            { id: 'hard', label: 'Hard Mastery', icon: Crown }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = boardType === tab.id;
            return (
              <button 
                key={tab.id}
                style={{
                  ...styles.tabBtn,
                  ...(isActive ? styles.activeTab : {})
                }} 
                onClick={() => setBoardType(tab.id)}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Standings Podium for Top 3 Users */}
      <div style={{
        ...styles.podiumContainer, 
        gridTemplateColumns: isMobile ? '1fr' : '1fr 1.15fr 1fr', 
        gap: isMobile ? '16px' : '24px'
      }}>
        
        {/* 2nd Place Podium Card (Desktop Left, Mobile 2nd) */}
        {topThree[1] && (
          <div 
            className="glass-card podium-card-hover" 
            style={{
              ...styles.podiumCard, 
              ...styles.silverPodium, 
              order: isMobile ? 2 : 1,
              padding: isMobile ? '20px 16px' : '28px 20px'
            }}
            onClick={() => viewUserProfile(topThree[1].username)}
          >
            <div style={styles.crownWrapper}>
              <Medal size={28} style={{ color: '#cbd5e1', filter: 'drop-shadow(0 0 10px rgba(203, 213, 225, 0.5))' }} />
              <span style={styles.rankPillSilver}>RANK 2</span>
            </div>
            <div style={styles.podiumAvatarOuter}>
              <UserAvatar avatar={topThree[1].avatar} size="48px" />
            </div>
            <h4 style={styles.podiumName}>{topThree[1].fullName}</h4>
            <div style={styles.podiumUser}>@{topThree[1].username}</div>
            
            <div style={styles.badgeRow}>
              <span className={`rank-badge ${getRankBadgeClass(topThree[1].totalSolved).class}`} style={{ fontSize: '0.65rem' }}>
                {getRankBadgeClass(topThree[1].totalSolved).name}
              </span>
            </div>

            <div style={styles.silverStat}>
              {getTabScoreLabel(topThree[1])}
            </div>
          </div>
        )}

        {/* 1st Place Gold Podium Card (Desktop Center - Tallest & Glowing, Mobile 1st) */}
        {topThree[0] && (
          <div 
            className="glass-card podium-card-hover" 
            style={{
              ...styles.podiumCard, 
              ...styles.goldPodium, 
              order: isMobile ? 1 : 2, 
              padding: isMobile ? '24px 18px' : '36px 24px'
            }}
            onClick={() => viewUserProfile(topThree[0].username)}
          >
            <div style={styles.crownWrapper}>
              <Crown size={36} style={{ color: 'var(--warning)', filter: 'drop-shadow(0 0 16px rgba(245, 158, 11, 0.8))' }} />
              <span style={styles.rankPillGold}>👑 CHAMPION</span>
            </div>
            <div style={styles.podiumAvatarOuterGold}>
              <UserAvatar avatar={topThree[0].avatar} size="56px" />
            </div>
            <h3 style={{...styles.podiumNameGold, fontSize: isMobile ? '1.15rem' : '1.35rem'}}>{topThree[0].fullName}</h3>
            <div style={styles.podiumUser}>@{topThree[0].username}</div>
            
            <div style={styles.badgeRow}>
              <span className={`rank-badge ${getRankBadgeClass(topThree[0].totalSolved).class}`} style={{ fontSize: '0.7rem' }}>
                {getRankBadgeClass(topThree[0].totalSolved).name}
              </span>
            </div>

            <div style={styles.goldStat}>
              {getTabScoreLabel(topThree[0])}
            </div>
          </div>
        )}

        {/* 3rd Place Podium Card (Desktop Right, Mobile 3rd) */}
        {topThree[2] && (
          <div 
            className="glass-card podium-card-hover" 
            style={{
              ...styles.podiumCard, 
              ...styles.bronzePodium, 
              order: isMobile ? 3 : 3,
              padding: isMobile ? '20px 16px' : '28px 20px'
            }}
            onClick={() => viewUserProfile(topThree[2].username)}
          >
            <div style={styles.crownWrapper}>
              <Medal size={28} style={{ color: '#f97316', filter: 'drop-shadow(0 0 10px rgba(249, 115, 22, 0.5))' }} />
              <span style={styles.rankPillBronze}>RANK 3</span>
            </div>
            <div style={styles.podiumAvatarOuter}>
              <UserAvatar avatar={topThree[2].avatar} size="48px" />
            </div>
            <h4 style={styles.podiumName}>{topThree[2].fullName}</h4>
            <div style={styles.podiumUser}>@{topThree[2].username}</div>
            
            <div style={styles.badgeRow}>
              <span className={`rank-badge ${getRankBadgeClass(topThree[2].totalSolved).class}`} style={{ fontSize: '0.65rem' }}>
                {getRankBadgeClass(topThree[2].totalSolved).name}
              </span>
            </div>

            <div style={styles.bronzeStat}>
              {getTabScoreLabel(topThree[2])}
            </div>
          </div>
        )}

      </div>

      {/* Full Standings Table */}
      <div className="glass-card" style={{...styles.tableCard, padding: isMobile ? '14px' : '24px'}}>
        <div style={styles.tableTitleRow}>
          <h3 style={styles.tableTitle}>Sector Standings</h3>
          <span style={styles.tableSubtitle}>{sortedBoard.length} Active Astronauts</span>
        </div>

        <div style={styles.tableHeader}>
          <div style={{ width: '48px', textAlign: 'center' }}>Rank</div>
          <div style={{ flex: 1.5 }}>Astronaut</div>
          {!isMobile && <div style={{ flex: 1.2 }}>Galactic Title</div>}
          {!isMobile && <div style={{ flex: 0.8, textAlign: 'center' }}>Streak</div>}
          <div style={{ flex: 0.8, textAlign: 'center' }}>Level</div>
          <div style={{ flex: 0.9, textAlign: 'right' }}>Score</div>
        </div>

        <div style={styles.tableBody}>
          {remainingRows.map((row, idx) => {
            const rankBadge = getRankBadgeClass(row.totalSolved);
            return (
              <div 
                key={row.id || idx} 
                style={styles.tableRow}
                onClick={() => viewUserProfile(row.username)}
              >
                <div style={styles.rankNumberCell}>
                  <span style={styles.rankNum}>#{idx + 4}</span>
                </div>

                <div style={styles.userCell}>
                  <div style={styles.tableAvatarBox}>
                    <UserAvatar avatar={row.avatar} size="32px" />
                  </div>
                  <div>
                    <div style={styles.rowFullName}>{row.fullName}</div>
                    <div style={styles.rowUsername}>@{row.username}</div>
                  </div>
                </div>

                {!isMobile && (
                  <div style={{ flex: 1.2 }}>
                    <span className={`rank-badge ${rankBadge.class}`}>
                      {rankBadge.name}
                    </span>
                  </div>
                )}

                {!isMobile && (
                  <div style={{ flex: 0.8, textAlign: 'center' }}>
                    <span style={styles.rowStreakPill}>
                      🔥 {row.streakCurrent || 0}d
                    </span>
                  </div>
                )}

                <div style={{ flex: 0.8, textAlign: 'center' }}>
                  <span style={styles.rowLevelPill}>
                    Lvl {row.level || 1}
                  </span>
                </div>

                <div style={styles.scoreCell}>
                  {getTabScoreLabel(row)}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Hall of Fame Section */}
      <div style={{ marginTop: '36px' }}>
        <div style={styles.hofHeader}>
          <Sparkles size={20} style={{ color: 'var(--warning)' }} />
          <h3 style={{...styles.title, fontSize: '1.5rem', margin: 0}}>
            🌌 Hall of Fame
          </h3>
        </div>
        <p style={{...styles.subtitle, textAlign: 'center', marginBottom: '24px'}}>
          Permanent records of legendary orbital achievements in the Paglu universe.
        </p>
        
        <div style={{
          ...styles.hofGrid, 
          gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, 1fr)', 
          gap: isMobile ? '12px' : '20px'
        }}>
          <div className="glass-card" style={styles.hofCard}>
            <div style={styles.hofIconCircle}>
              <Flame size={18} style={{ color: 'var(--warning)' }} />
            </div>
            <div style={styles.hofLabel}>Streak Record</div>
            <div style={{...styles.hofVal, fontSize: isMobile ? '1.2rem' : '1.45rem'}}>{streakRecord.val}</div>
            <div style={styles.hofName}>{streakRecord.user}</div>
          </div>

          <div className="glass-card" style={styles.hofCard}>
            <div style={{...styles.hofIconCircle, background: 'rgba(6, 182, 212, 0.15)', borderColor: 'rgba(6, 182, 212, 0.3)'}}>
              <Zap size={18} style={{ color: 'var(--accent)' }} />
            </div>
            <div style={{...styles.hofLabel, color: 'var(--accent)'}}>XP Record</div>
            <div style={{...styles.hofVal, fontSize: isMobile ? '1.2rem' : '1.45rem'}}>{xpRecord.val}</div>
            <div style={styles.hofName}>{xpRecord.user}</div>
          </div>

          <div className="glass-card" style={styles.hofCard}>
            <div style={{...styles.hofIconCircle, background: 'rgba(168, 85, 247, 0.15)', borderColor: 'rgba(168, 85, 247, 0.3)'}}>
              <Crown size={18} style={{ color: '#c084fc' }} />
            </div>
            <div style={{...styles.hofLabel, color: '#c084fc'}}>Hard Solves</div>
            <div style={{...styles.hofVal, fontSize: isMobile ? '1.2rem' : '1.45rem'}}>{hardRecord.val}</div>
            <div style={styles.hofName}>{hardRecord.user}</div>
          </div>

          <div className="glass-card" style={styles.hofCard}>
            <div style={{...styles.hofIconCircle, background: 'rgba(16, 185, 129, 0.15)', borderColor: 'rgba(16, 185, 129, 0.3)'}}>
              <Award size={18} style={{ color: 'var(--success)' }} />
            </div>
            <div style={{...styles.hofLabel, color: 'var(--success)'}}>Commander</div>
            <div style={{...styles.hofVal, fontSize: isMobile ? '1.2rem' : '1.45rem'}}>{levelRecord.val}</div>
            <div style={styles.hofName}>{levelRecord.user}</div>
          </div>
        </div>
      </div>

    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '28px',
    zIndex: 10,
    position: 'relative'
  },
  header: {
    textAlign: 'center',
    maxWidth: '750px',
    margin: '0 auto'
  },
  headerBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '4px 14px',
    background: 'rgba(245, 158, 11, 0.08)',
    border: '1px solid rgba(245, 158, 11, 0.25)',
    borderRadius: '20px',
    fontSize: '0.7rem',
    fontWeight: 700,
    letterSpacing: '0.08em',
    color: 'var(--warning)',
    marginBottom: '10px'
  },
  title: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 800,
    color: 'var(--text-title)',
    marginBottom: '8px',
    lineHeight: 1.2
  },
  subtitle: {
    fontSize: '0.92rem',
    color: 'var(--text-muted)',
    lineHeight: 1.5
  },
  tabsCard: {
    padding: '12px',
    borderRadius: '16px'
  },
  tabsWrapper: {
    display: 'flex',
    gap: '10px',
    justifyContent: 'center',
    flexWrap: 'wrap'
  },
  tabBtn: {
    background: 'transparent',
    border: '1px solid transparent',
    padding: '10px 18px',
    fontSize: '0.88rem',
    fontWeight: 600,
    color: 'var(--text-muted)',
    cursor: 'pointer',
    borderRadius: '10px',
    transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    fontFamily: 'var(--font-heading)'
  },
  activeTab: {
    background: 'rgba(99, 102, 241, 0.12)',
    borderColor: 'rgba(99, 102, 241, 0.3)',
    color: 'var(--primary)',
    boxShadow: '0 0 20px rgba(99, 102, 241, 0.2)'
  },
  podiumContainer: {
    display: 'grid',
    alignItems: 'end',
    margin: '20px 0 10px 0'
  },
  podiumCard: {
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    cursor: 'pointer',
    borderRadius: '20px',
    position: 'relative',
    transition: 'transform 0.25s ease, box-shadow 0.25s ease'
  },
  goldPodium: {
    background: 'linear-gradient(180deg, rgba(245, 158, 11, 0.12) 0%, rgba(15, 23, 42, 0.75) 100%)',
    border: '1px solid rgba(245, 158, 11, 0.45)',
    boxShadow: '0 0 45px rgba(245, 158, 11, 0.2)'
  },
  silverPodium: {
    background: 'linear-gradient(180deg, rgba(203, 213, 225, 0.08) 0%, rgba(15, 23, 42, 0.75) 100%)',
    border: '1px solid rgba(203, 213, 225, 0.25)',
    boxShadow: '0 0 25px rgba(203, 213, 225, 0.08)'
  },
  bronzePodium: {
    background: 'linear-gradient(180deg, rgba(249, 115, 22, 0.08) 0%, rgba(15, 23, 42, 0.75) 100%)',
    border: '1px solid rgba(249, 115, 22, 0.25)',
    boxShadow: '0 0 25px rgba(249, 115, 22, 0.08)'
  },
  crownWrapper: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px',
    marginBottom: '10px'
  },
  rankPillGold: {
    fontSize: '0.62rem',
    fontWeight: 800,
    padding: '2px 8px',
    borderRadius: '10px',
    background: 'rgba(245, 158, 11, 0.2)',
    color: 'var(--warning)',
    border: '1px solid rgba(245, 158, 11, 0.4)',
    letterSpacing: '0.06em'
  },
  rankPillSilver: {
    fontSize: '0.62rem',
    fontWeight: 800,
    padding: '2px 8px',
    borderRadius: '10px',
    background: 'rgba(203, 213, 225, 0.15)',
    color: '#cbd5e1',
    border: '1px solid rgba(203, 213, 225, 0.3)',
    letterSpacing: '0.06em'
  },
  rankPillBronze: {
    fontSize: '0.62rem',
    fontWeight: 800,
    padding: '2px 8px',
    borderRadius: '10px',
    background: 'rgba(249, 115, 22, 0.15)',
    color: '#f97316',
    border: '1px solid rgba(249, 115, 22, 0.3)',
    letterSpacing: '0.06em'
  },
  podiumAvatarOuterGold: {
    width: '72px',
    height: '72px',
    borderRadius: '50%',
    background: 'rgba(245, 158, 11, 0.15)',
    border: '2px solid rgba(245, 158, 11, 0.6)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '12px',
    boxShadow: '0 0 25px rgba(245, 158, 11, 0.4)'
  },
  podiumAvatarOuter: {
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1.5px solid rgba(255, 255, 255, 0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '12px'
  },
  podiumAvatar: {
    fontSize: '2.4rem'
  },
  podiumNameGold: {
    color: 'var(--text-title)',
    fontWeight: 800,
    margin: 0,
    fontFamily: 'var(--font-heading)'
  },
  podiumName: {
    color: 'var(--text-title)',
    fontWeight: 700,
    fontSize: '1.1rem',
    margin: 0,
    fontFamily: 'var(--font-heading)'
  },
  podiumUser: {
    fontSize: '0.78rem',
    color: 'var(--text-muted)',
    marginBottom: '8px'
  },
  badgeRow: {
    marginBottom: '12px'
  },
  goldStat: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 800,
    fontSize: '1.25rem',
    color: 'var(--warning)',
    letterSpacing: '-0.02em',
    textShadow: '0 0 12px rgba(245, 158, 11, 0.4)'
  },
  silverStat: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 700,
    fontSize: '1.1rem',
    color: '#cbd5e1'
  },
  bronzeStat: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 700,
    fontSize: '1.1rem',
    color: '#f97316'
  },
  tableCard: {
    borderRadius: '16px'
  },
  tableTitleRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    paddingBottom: '10px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
  },
  tableTitle: {
    fontSize: '1.1rem',
    fontWeight: 700,
    color: 'var(--text-title)',
    margin: 0,
    fontFamily: 'var(--font-heading)'
  },
  tableSubtitle: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    fontWeight: 600
  },
  tableHeader: {
    display: 'flex',
    alignItems: 'center',
    padding: '0 12px 12px 12px',
    fontSize: '0.72rem',
    fontWeight: 700,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    borderBottom: '1px solid var(--card-border)'
  },
  tableBody: {
    display: 'flex',
    flexDirection: 'column'
  },
  tableRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '14px 12px',
    borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
    transition: 'all 0.2s ease',
    cursor: 'pointer',
    borderRadius: '8px',
    ':hover': {
      background: 'rgba(255,255,255,0.03)',
      borderColor: 'var(--primary)'
    }
  },
  rankNumberCell: {
    width: '48px',
    textAlign: 'center'
  },
  rankNum: {
    fontWeight: 700,
    fontSize: '0.88rem',
    color: 'var(--text-muted)',
    fontFamily: 'var(--font-mono)'
  },
  userCell: {
    flex: 1.5,
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  tableAvatarBox: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  rowFullName: {
    fontWeight: 700,
    color: 'var(--text-title)',
    fontSize: '0.88rem'
  },
  rowUsername: {
    fontSize: '0.7rem',
    color: 'var(--text-muted)'
  },
  rowStreakPill: {
    fontSize: '0.72rem',
    fontWeight: 700,
    color: 'var(--warning)',
    background: 'rgba(245, 158, 11, 0.1)',
    padding: '2px 8px',
    borderRadius: '6px',
    border: '1px solid rgba(245, 158, 11, 0.2)'
  },
  rowLevelPill: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--accent)',
    fontFamily: 'var(--font-mono)'
  },
  scoreCell: {
    flex: 0.9,
    textAlign: 'right',
    fontWeight: 800,
    color: 'var(--text-title)',
    fontSize: '0.9rem',
    fontFamily: 'var(--font-heading)'
  },
  hofHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    marginBottom: '6px'
  },
  hofGrid: {
    display: 'grid'
  },
  hofCard: {
    textAlign: 'center',
    padding: '20px 16px',
    borderRadius: '16px',
    border: '1px solid rgba(245, 158, 11, 0.2)',
    background: 'linear-gradient(145deg, rgba(15, 23, 42, 0.6), rgba(245, 158, 11, 0.04))',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    transition: 'all 0.25s ease'
  },
  hofIconCircle: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    background: 'rgba(245, 158, 11, 0.15)',
    border: '1px solid rgba(245, 158, 11, 0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '10px'
  },
  hofLabel: {
    fontSize: '0.7rem',
    color: 'var(--warning)',
    fontWeight: 800,
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '4px'
  },
  hofVal: {
    fontFamily: 'var(--font-heading)',
    fontWeight: 800,
    color: 'var(--text-title)',
    marginBottom: '4px'
  },
  hofName: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    fontWeight: 600
  }
};
