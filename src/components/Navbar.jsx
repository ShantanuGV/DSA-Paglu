import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import UserAvatar from './UserAvatar';
import { 
  Rocket, LayoutDashboard, Library as LibraryIcon, Globe, Trophy, 
  Award, User, Bell, LogOut, LogIn, ChevronDown, CheckCircle, Flame,
  Sun, Moon, Settings, Crown, PlusCircle
} from 'lucide-react';

export default function Navbar() {
  const { 
    currentView, setCurrentView, user, 
    notifications, markNotificationsRead, logout, openAuthModal, openUploadModal, isMobile,
    theme, toggleTheme 
  } = useApp();

  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNavClick = (view) => {
    setCurrentView(view);
    setIsProfileMenuOpen(false);
    setIsNotifOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
    { id: 'library', label: 'Questions', icon: <LibraryIcon size={16} /> },
    { id: 'community', label: 'Community', icon: <Globe size={16} /> },
    { id: 'leaderboard', label: 'Leaderboard', icon: <Trophy size={16} /> },
    { id: 'hall-of-fame', label: 'Hall of Fame', icon: <Crown size={16} /> },
    { id: 'achievements', label: 'Achievements', icon: <Award size={16} /> }
  ];

  return (
    <>
      {/* 1. DESKTOP FLOATING GLASS NAVBAR */}
      {!isMobile && (
        <header style={styles.desktopHeader}>
          <div className="glass-card" style={styles.desktopNavbarInner}>
            
            {/* Logo */}
            <div 
              style={styles.logoGroup} 
              onClick={() => handleNavClick('home')}
            >
              <div style={styles.logoIconBg}>
                <Rocket size={18} color="var(--primary)" />
              </div>
              <span style={styles.logoText}>DSA Paglu</span>
            </div>

            {/* Middle Nav Links */}
            <nav style={styles.desktopNav}>
              {navItems.map((item) => {
                const isActive = currentView === item.id;
                return (
                  <button
                    key={item.id}
                    style={{
                      ...styles.navBtn,
                      ...(isActive ? styles.navBtnActive : {})
                    }}
                    onClick={() => handleNavClick(item.id)}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Right Action Icons & Controls */}
            <div style={styles.rightActions}>

              {/* Upload Button */}
              <button 
                className="cosmic-btn cosmic-btn-primary"
                style={{ padding: '6px 12px', fontSize: '0.8rem', gap: '6px' }}
                onClick={() => {
                  if (!user) openAuthModal();
                  else openUploadModal();
                }}
              >
                <PlusCircle size={15} /> Log Solution
              </button>

              {/* Theme Toggle Button */}
              <button 
                style={styles.iconBtn} 
                onClick={toggleTheme}
                title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
              >
                {theme === 'dark' ? <Sun size={15} color="var(--warning)" /> : <Moon size={15} color="var(--accent)" />}
              </button>
              
              {/* Notification Bell */}
              {user && (
                <div style={{ position: 'relative' }}>
                  <button 
                    style={styles.iconBtn} 
                    onClick={() => { setIsNotifOpen(!isNotifOpen); setIsProfileMenuOpen(false); }}
                  >
                    <Bell size={16} />
                    {unreadCount > 0 && <span style={styles.notifBadge}>{unreadCount}</span>}
                  </button>

                  {/* Notification Dropdown Panel */}
                  {isNotifOpen && (
                    <div className="glass-card animate-fade-in" style={styles.notifPanel}>
                      <div style={styles.panelHeader}>
                        <h4 style={{ fontSize: '0.85rem', color: 'var(--text-title)' }}>Transmissions</h4>
                        {unreadCount > 0 && (
                          <button style={styles.markReadBtn} onClick={markNotificationsRead}>
                            <CheckCircle size={12} /> Mark read
                          </button>
                        )}
                      </div>
                      <div style={styles.notifList}>
                        {notifications.length === 0 ? (
                          <div style={styles.emptyNotif}>No new transmissions</div>
                        ) : (
                          notifications.slice(0, 5).map((n) => (
                            <div key={n.id} style={{ ...styles.notifItem, opacity: n.read ? 0.65 : 1 }}>
                              <div style={styles.notifDot} />
                              <div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-title)' }}>{n.text}</div>
                                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{n.time}</div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                      <div style={{ paddingTop: '8px', borderTop: '1px solid var(--card-border)', marginTop: '6px', textAlign: 'center' }}>
                        <button style={styles.viewAllNotifsBtn} onClick={() => handleNavClick('notifications')}>
                          View All Transmissions →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* User Profile Menu or Auth CTA */}
              {user ? (
                <div style={{ position: 'relative' }}>
                  <button 
                    style={styles.userProfileBtn} 
                    onClick={() => { setIsProfileMenuOpen(!isProfileMenuOpen); setIsNotifOpen(false); }}
                  >
                    <UserAvatar avatar={user.avatar} size="22px" />
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-title)' }}>
                      {user.username}
                    </span>
                    <ChevronDown size={14} color="var(--text-muted)" />
                  </button>

                  {/* Profile Dropdown Menu */}
                  {isProfileMenuOpen && (
                    <div className="glass-card animate-fade-in" style={styles.profileDropdown}>
                      <div style={styles.dropdownHeader}>
                        <div style={{ fontWeight: 600, color: 'var(--text-title)', fontSize: '0.875rem' }}>{user.fullName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Level {user.level || 1} Engineer</div>
                        <div style={styles.streakBadgeMini}>
                          <Flame size={12} color="var(--danger)" /> {user.streakCurrent || 0} Day Streak
                        </div>
                      </div>

                      <div style={styles.dropdownDivider} />

                      <button style={styles.dropdownItem} onClick={() => handleNavClick('profile')}>
                        <User size={14} /> My Profile & Portfolio
                      </button>

                      <button style={styles.dropdownItem} onClick={() => handleNavClick('notifications')}>
                        <Bell size={14} /> Transmissions ({unreadCount})
                      </button>

                      <button style={styles.dropdownItem} onClick={() => handleNavClick('settings')}>
                        <Settings size={14} /> Settings & Orbit
                      </button>

                      <div style={styles.dropdownDivider} />

                      <button style={{ ...styles.dropdownItem, color: 'var(--danger)' }} onClick={() => { logout(); setIsProfileMenuOpen(false); }}>
                        <LogOut size={14} /> Log out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button 
                  className="cosmic-btn cosmic-btn-primary" 
                  onClick={openAuthModal}
                  style={{ padding: '6px 14px', fontSize: '0.825rem' }}
                >
                  <LogIn size={14} /> Sign In
                </button>
              )}

            </div>

          </div>
        </header>
      )}

      {/* 2. MOBILE TOP HEADER */}
      {isMobile && (
        <header style={styles.mobileTopHeader}>
          <div className="glass-card" style={styles.mobileTopHeaderInner}>
            <div style={styles.logoGroup} onClick={() => handleNavClick('home')}>
              <Rocket size={16} color="var(--primary)" />
              <span style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-title)' }}>DSA Paglu</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', position: 'relative' }}>
              <button 
                style={styles.mobileHeaderBtn}
                onClick={() => {
                  if (!user) openAuthModal();
                  else openUploadModal();
                }}
                title="Log Solution"
              >
                <PlusCircle size={15} color="var(--primary)" />
              </button>

              <button 
                style={styles.mobileHeaderBtn}
                onClick={toggleTheme}
                title="Toggle Theme"
              >
                {theme === 'dark' ? <Sun size={15} color="var(--warning)" /> : <Moon size={15} color="var(--accent)" />}
              </button>

              {user ? (
                <div>
                  <button 
                    style={{ ...styles.iconBtn, width: '30px', height: '30px', borderRadius: '50%', border: '1px solid var(--primary)', overflow: 'hidden', padding: 0 }} 
                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                    title="User Account Menu"
                  >
                    <UserAvatar avatar={user.avatar} size="28px" />
                  </button>

                  {/* MOBILE PROFILE DROPDOWN MENU */}
                  {isProfileMenuOpen && (
                    <div className="glass-card animate-fade-in" style={styles.mobileProfileDropdown}>
                      <div style={styles.dropdownHeader}>
                        <div style={{ fontWeight: 700, color: 'var(--text-title)', fontSize: '0.875rem' }}>{user.fullName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>@{user.username} • Level {user.level || 1}</div>
                        <div style={styles.streakBadgeMini}>
                          <Flame size={12} color="var(--danger)" /> {user.streakCurrent || 0} Day Streak
                        </div>
                      </div>

                      <div style={styles.dropdownDivider} />

                      <button style={styles.dropdownItem} onClick={() => handleNavClick('profile')}>
                        <User size={14} /> My Profile & Portfolio
                      </button>

                      <button style={styles.dropdownItem} onClick={() => handleNavClick('notifications')}>
                        <Bell size={14} /> Transmissions ({unreadCount})
                      </button>

                      <button style={styles.dropdownItem} onClick={() => handleNavClick('settings')}>
                        <Settings size={14} /> Settings & Orbit
                      </button>

                      <div style={styles.dropdownDivider} />

                      <button 
                        style={{ ...styles.dropdownItem, color: 'var(--danger)', fontWeight: 600 }} 
                        onClick={() => { logout(); setIsProfileMenuOpen(false); }}
                      >
                        <LogOut size={14} /> Log out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button 
                  className="cosmic-btn cosmic-btn-primary" 
                  onClick={openAuthModal}
                  style={{ padding: '4px 8px', fontSize: '0.725rem' }}
                >
                  Sign In
                </button>
              )}
            </div>
          </div>
        </header>
      )}

      {/* 3. MOBILE BOTTOM NAVIGATION BAR */}
      {isMobile && (
        <nav className="glass-card" style={styles.mobileBottomBar}>
          <button 
            style={{ ...styles.mobileTab, ...(currentView === 'home' ? styles.mobileTabActive : {}) }}
            onClick={() => handleNavClick('home')}
          >
            <Rocket size={16} />
            <span>Home</span>
          </button>

          <button 
            style={{ ...styles.mobileTab, ...(currentView === 'dashboard' ? styles.mobileTabActive : {}) }}
            onClick={() => handleNavClick('dashboard')}
          >
            <LayoutDashboard size={16} />
            <span>Dashboard</span>
          </button>

          <button 
            style={{ ...styles.mobileTab, ...(currentView === 'library' ? styles.mobileTabActive : {}) }}
            onClick={() => handleNavClick('library')}
          >
            <LibraryIcon size={16} />
            <span>Questions</span>
          </button>

          <button 
            style={{ ...styles.mobileTab, ...(currentView === 'community' ? styles.mobileTabActive : {}) }}
            onClick={() => handleNavClick('community')}
          >
            <Globe size={16} />
            <span>Community</span>
          </button>

          <button 
            style={{ ...styles.mobileTab, ...(currentView === 'leaderboard' ? styles.mobileTabActive : {}) }}
            onClick={() => handleNavClick('leaderboard')}
          >
            <Trophy size={16} />
            <span>Ranks</span>
          </button>

          <button 
            style={{ ...styles.mobileTab, ...(currentView === 'profile' ? styles.mobileTabActive : {}) }}
            onClick={() => handleNavClick('profile')}
          >
            <User size={16} />
            <span>Profile</span>
          </button>
        </nav>
      )}
    </>
  );
}

const styles = {
  desktopHeader: {
    position: 'fixed',
    top: '12px',
    left: 0,
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '0 16px'
  },
  desktopNavbarInner: {
    width: '100%',
    maxWidth: '1240px',
    padding: '8px 16px',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: 'var(--card-bg)',
    border: '1px solid var(--card-border)'
  },
  logoGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer'
  },
  logoIconBg: {
    width: '30px',
    height: '30px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--primary-glow)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  logoText: {
    fontSize: '1.1rem',
    fontWeight: 700,
    fontFamily: 'var(--font-heading)',
    color: 'var(--text-title)'
  },
  desktopNav: {
    display: 'flex',
    alignItems: 'center',
    gap: '2px'
  },
  navBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 10px',
    background: 'transparent',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-muted)',
    fontSize: '0.825rem',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all var(--transition-fast)'
  },
  navBtnActive: {
    color: 'var(--text-title)',
    background: 'var(--bg-tertiary)',
    fontWeight: 600
  },
  rightActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  iconBtn: {
    position: 'relative',
    width: '32px',
    height: '32px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--card-border)',
    color: 'var(--text-title)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer'
  },
  notifBadge: {
    position: 'absolute',
    top: '-2px',
    right: '-2px',
    background: 'var(--danger)',
    color: '#ffffff',
    fontSize: '0.6rem',
    fontWeight: 700,
    width: '16px',
    height: '16px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  userProfileBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 10px',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--card-border)',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer'
  },
  notifPanel: {
    position: 'absolute',
    top: '40px',
    right: 0,
    width: '290px',
    padding: '12px',
    zIndex: 1100,
    background: 'var(--bg-secondary)',
    border: '1px solid var(--card-border)'
  },
  panelHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px'
  },
  markReadBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--primary)',
    fontSize: '0.75rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  notifList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    maxHeight: '220px',
    overflowY: 'auto'
  },
  notifItem: {
    display: 'flex',
    gap: '8px',
    alignItems: 'flex-start',
    padding: '6px 8px',
    borderRadius: 'var(--radius-xs)',
    background: 'var(--bg-tertiary)'
  },
  notifDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: 'var(--primary)',
    marginTop: '6px',
    flexShrink: 0
  },
  emptyNotif: {
    padding: '12px',
    textAlign: 'center',
    fontSize: '0.775rem',
    color: 'var(--text-muted)'
  },
  viewAllNotifsBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--primary)',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer'
  },
  profileDropdown: {
    position: 'absolute',
    top: '40px',
    right: 0,
    width: '210px',
    padding: '10px',
    zIndex: 1100,
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--card-border)'
  },
  mobileProfileDropdown: {
    position: 'absolute',
    top: '38px',
    right: 0,
    width: '220px',
    padding: '12px',
    zIndex: 2500,
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--card-border)',
    borderRadius: 'var(--radius-md)',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6)'
  },
  dropdownHeader: {
    padding: '4px 6px'
  },
  streakBadgeMini: {
    marginTop: '4px',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.725rem',
    color: 'var(--danger)',
    fontWeight: 600
  },
  dropdownDivider: {
    height: '1px',
    background: 'var(--card-border)',
    margin: '4px 0'
  },
  dropdownItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 10px',
    background: 'transparent',
    border: 'none',
    borderRadius: 'var(--radius-xs)',
    color: 'var(--text-title)',
    fontSize: '0.8rem',
    cursor: 'pointer',
    textAlign: 'left',
    width: '100%'
  },
  mobileTopHeader: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100%',
    padding: '6px 10px',
    zIndex: 1000,
    boxSizing: 'border-box'
  },
  mobileTopHeaderInner: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '6px 10px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--card-bg)',
    border: '1px solid var(--card-border)'
  },
  mobileHeaderBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '30px',
    height: '30px',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--card-border)',
    borderRadius: 'var(--radius-xs)',
    color: 'var(--text-muted)',
    cursor: 'pointer'
  },
  mobileBottomBar: {
    position: 'fixed',
    bottom: '6px',
    left: '8px',
    right: '8px',
    height: '52px',
    borderRadius: 'var(--radius-md)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-around',
    zIndex: 1000,
    padding: '0 2px',
    background: 'var(--card-bg)',
    border: '1px solid var(--card-border)'
  },
  mobileTab: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '1px',
    background: 'transparent',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '0.625rem',
    fontWeight: 500,
    cursor: 'pointer',
    padding: '3px 4px',
    flex: 1
  },
  mobileTabActive: {
    color: 'var(--primary)',
    fontWeight: 700
  }
};
