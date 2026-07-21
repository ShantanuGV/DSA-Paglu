import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Bell, CheckCircle, MessageSquare, Trophy, Award, Flame, Filter, Trash2 } from 'lucide-react';

export default function NotificationsPage() {
  const { notifications, markNotificationsRead, user, isMobile } = useApp();
  const [filter, setFilter] = useState('All'); // 'All' | 'Unread' | 'Achievements' | 'Comments'

  const filteredNotifs = notifications.filter(n => {
    if (filter === 'Unread') return !n.read;
    if (filter === 'Achievements') return n.type === 'achievement' || n.text.toLowerCase().includes('badge');
    if (filter === 'Comments') return n.type === 'comment' || n.text.toLowerCase().includes('comment');
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="container" style={{ padding: isMobile ? '20px 16px' : '40px 24px', maxWidth: '800px' }}>
      
      {/* Header */}
      <div style={styles.header}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={styles.headerBadge}>
              <Bell size={13} color="var(--primary)" />
              <span>ORBITAL TRANSMISSIONS</span>
            </div>
            <h2 style={{ fontSize: isMobile ? '1.6rem' : '2rem' }}>Transmissions & Activity</h2>
          </div>
          {unreadCount > 0 && (
            <button className="cosmic-btn cosmic-btn-secondary" style={{ fontSize: '0.8rem' }} onClick={markNotificationsRead}>
              <CheckCircle size={14} /> Mark all read
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="glass-card" style={styles.tabsCard}>
        <div style={styles.tabsGroup}>
          {['All', 'Unread', 'Achievements', 'Comments'].map(f => (
            <button
              key={f}
              style={{
                ...styles.tabBtn,
                ...(filter === f ? styles.tabBtnActive : {})
              }}
              onClick={() => setFilter(f)}
            >
              {f}
              {f === 'Unread' && unreadCount > 0 && (
                <span style={styles.badgeCount}>{unreadCount}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications Feed */}
      <div style={styles.list}>
        {filteredNotifs.length === 0 ? (
          <div className="glass-card" style={styles.emptyState}>
            <Bell size={32} color="var(--text-muted)" />
            <h4 style={{ marginTop: '12px', fontSize: '1rem' }}>No Transmissions Found</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '4px' }}>
              All clear in your orbital sector! Keep solving questions to earn badges and updates.
            </p>
          </div>
        ) : (
          filteredNotifs.map(n => (
            <div 
              key={n.id} 
              className="glass-card" 
              style={{ 
                ...styles.itemCard, 
                opacity: n.read ? 0.75 : 1,
                borderColor: !n.read ? 'var(--primary)' : 'var(--card-border)'
              }}
            >
              <div style={styles.itemIconBox}>
                {n.type === 'achievement' ? (
                  <Award size={18} color="var(--warning)" />
                ) : n.type === 'comment' ? (
                  <MessageSquare size={18} color="var(--accent)" />
                ) : (
                  <Flame size={18} color="var(--danger)" />
                )}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.875rem', fontWeight: !n.read ? 600 : 400, color: 'var(--text-title)' }}>
                  {n.text}
                </div>
                <div style={{ fontSize: '0.725rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  {n.time}
                </div>
              </div>

              {!n.read && (
                <div style={styles.unreadDot} />
              )}
            </div>
          ))
        )}
      </div>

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
  tabsCard: {
    padding: '6px',
    marginBottom: '20px'
  },
  tabsGroup: {
    display: 'flex',
    gap: '6px'
  },
  tabBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 14px',
    background: 'transparent',
    border: 'none',
    borderRadius: 'var(--radius-xs)',
    color: 'var(--text-muted)',
    fontSize: '0.8rem',
    fontWeight: 500,
    cursor: 'pointer'
  },
  tabBtnActive: {
    color: 'var(--text-title)',
    background: 'var(--bg-tertiary)',
    fontWeight: 600
  },
  badgeCount: {
    background: 'var(--danger)',
    color: '#ffffff',
    fontSize: '0.65rem',
    fontWeight: 700,
    padding: '1px 6px',
    borderRadius: 'var(--radius-full)'
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  emptyState: {
    padding: '40px 20px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  itemCard: {
    padding: '14px 16px',
    display: 'flex',
    alignItems: 'center',
    gap: '14px'
  },
  itemIconBox: {
    width: '36px',
    height: '36px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-tertiary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  unreadDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: 'var(--primary)',
    flexShrink: 0
  }
};
