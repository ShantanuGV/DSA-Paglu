import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import UserAvatar from './UserAvatar';
import { 
  Heart, Bookmark, MessageSquare, ArrowLeft, Clock, 
  HelpCircle, ExternalLink, CheckCircle2, User, Sparkles,
  Copy, Check, Code2, ShieldAlert, Cpu, Share2
} from 'lucide-react';

export default function SolutionPage() {
  const { 
    selectedSolutionId, setCurrentView, solutions, user, openAuthModal,
    likeSolution, bookmarkSolution, addComment, questions, viewUserProfile
  } = useApp();

  const [commentText, setCommentText] = useState('');
  const [copied, setCopied] = useState(false);

  // Find solution details
  const solution = useMemo(() => {
    return solutions.find(s => s.id === selectedSolutionId) || null;
  }, [solutions, selectedSolutionId]);

  // Find corresponding question details
  const question = useMemo(() => {
    if (!solution) return null;
    return questions.find(q => q.id === solution.questionId) || null;
  }, [questions, solution]);

  // Find all comments for this solution
  const comments = useMemo(() => {
    // For mock: load comments from localStorage
    const allComments = JSON.parse(localStorage.getItem('dsa_paglu_comments') || '[]');
    return allComments.filter(c => c.solutionId === selectedSolutionId);
  }, [selectedSolutionId, solutions]);

  const handleLike = () => {
    if (!user) {
      if (openAuthModal) openAuthModal();
      return;
    }
    likeSolution(solution.id);
  };

  const handleBookmark = () => {
    if (!user) {
      if (openAuthModal) openAuthModal();
      return;
    }
    bookmarkSolution(solution.id);
    alert('Pinned/bookmarked into your coordinates!');
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!user) {
      if (openAuthModal) openAuthModal();
      return;
    }
    if (!commentText.trim()) return;

    addComment(solution.id, commentText);
    setCommentText('');
  };

  const handleCopyCode = () => {
    if (!solution?.code) return;
    navigator.clipboard.writeText(solution.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!solution) {
    return (
      <div className="container" style={styles.errorContainer}>
        <div style={styles.errorIconBox}>
          <ShieldAlert size={36} color="var(--danger)" />
        </div>
        <h3 style={{ color: 'var(--text-title)' }}>Solution Coordinates Lost</h3>
        <p style={{ color: 'var(--text-muted)' }}>The requested algorithm transmission could not be located.</p>
        <button className="cosmic-btn cosmic-btn-primary" onClick={() => setCurrentView('dashboard')}>
          <ArrowLeft size={16} /> Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={styles.container}>
      
      {/* Back Button */}
      <button 
        style={styles.backBtn}
        onClick={() => setCurrentView('dashboard')}
        className="glass-panel"
      >
        <ArrowLeft size={16} />
        <span>Back to Dashboard</span>
      </button>

      {/* Main Responsive Grid */}
      <div style={styles.mainGrid}>
        
        {/* Left Column: Solution Detail & Code */}
        <div style={styles.leftCol}>
          
          <div className="glass-card" style={styles.solutionCard}>
            
            {/* Header Info */}
            <div style={styles.header}>
              <div style={{ flex: 1 }}>
                <div style={styles.badgeRow}>
                  <span className={`rank-badge ${
                    solution.difficulty === 'Hard' ? 'rank-overlord' : solution.difficulty === 'Medium' ? 'rank-knight' : 'rank-voyager'
                  }`}>
                    {solution.difficulty}
                  </span>
                  {question?.topic && (
                    <span style={styles.headerTag}>
                      {question.topic}
                    </span>
                  )}
                </div>
                
                <h2 style={styles.title} className="gradient-text">
                  {solution.questionTitle}
                </h2>
                
                <p style={styles.meta}>
                  Logged by{' '}
                  <strong 
                    onClick={() => viewUserProfile(solution.username)} 
                    style={styles.authorClickable}
                  >
                    @{solution.username}
                  </strong>
                  {' • '}
                  <span>{new Date(solution.createdDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                </p>
              </div>

              {question?.url && (
                <a 
                  href={question.url} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="cosmic-btn cosmic-btn-secondary" 
                  style={styles.platformLink}
                >
                  <span>Open Platform</span>
                  <ExternalLink size={14} />
                </a>
              )}
            </div>

            {/* Topic & Platform Tags Pill Group */}
            <div style={styles.tagsRow}>
              {question?.topic && (
                <div style={styles.tagPill}>
                  <Sparkles size={12} color="var(--accent)" />
                  <span>Topic: {question.topic}</span>
                </div>
              )}
              {question?.platform && (
                <div style={styles.tagPill}>
                  <Code2 size={12} color="var(--primary)" />
                  <span>Platform: {question.platform}</span>
                </div>
              )}
              <div style={styles.tagPill}>
                <Cpu size={12} color="var(--success)" />
                <span>Lang: {solution.programmingLanguage || 'C++'}</span>
              </div>
            </div>

            {/* Performance Complexities */}
            <div style={styles.complexitiesGrid}>
              <div style={styles.complexityItem}>
                <div style={{...styles.complexityIconCircle, background: 'rgba(6, 182, 212, 0.15)'}}>
                  <Clock size={16} color="var(--accent)" />
                </div>
                <div>
                  <div style={styles.complexityLabel}>Time Complexity</div>
                  <div style={styles.complexityValue}>{solution.timeComplexity || 'O(N)'}</div>
                </div>
              </div>

              <div style={styles.complexityItem}>
                <div style={{...styles.complexityIconCircle, background: 'rgba(16, 185, 129, 0.15)'}}>
                  <Cpu size={16} color="var(--success)" />
                </div>
                <div>
                  <div style={styles.complexityLabel}>Space Complexity</div>
                  <div style={styles.complexityValue}>{solution.spaceComplexity || 'O(N)'}</div>
                </div>
              </div>

              <div style={styles.complexityItem}>
                <div style={{...styles.complexityIconCircle, background: 'rgba(245, 158, 11, 0.15)'}}>
                  <Clock size={16} color="var(--warning)" />
                </div>
                <div>
                  <div style={styles.complexityLabel}>Time Taken</div>
                  <div style={styles.complexityValue}>{solution.timeTaken || 15} Mins</div>
                </div>
              </div>
            </div>

            {/* Short Approach Note Block */}
            {solution.shortApproach && (
              <div style={styles.approachBlock}>
                <div style={styles.approachHeader}>
                  <Sparkles size={14} color="var(--accent)" />
                  <span>Short Approach Note</span>
                </div>
                <p style={styles.approachText}>{solution.shortApproach}</p>
              </div>
            )}

            {/* Code Solution Viewer */}
            <div style={styles.codeWrapper}>
              <div style={styles.codeHeader}>
                <div style={styles.codeTitleGroup}>
                  <div style={styles.windowDots}>
                    <span style={{...styles.dot, background: '#ef4444'}} />
                    <span style={{...styles.dot, background: '#f59e0b'}} />
                    <span style={{...styles.dot, background: '#10b981'}} />
                  </div>
                  <span style={styles.codeLangText}>
                    {solution.programmingLanguage || 'C++'} Solution Code
                  </span>
                </div>

                <button 
                  onClick={handleCopyCode} 
                  style={{
                    ...styles.copyBtn,
                    ...(copied ? styles.copyBtnCopied : {})
                  }}
                >
                  {copied ? (
                    <><Check size={14} color="var(--success)" /> Copied!</>
                  ) : (
                    <><Copy size={14} /> Copy Code</>
                  )}
                </button>
              </div>

              <pre style={styles.pre}>
                <code>{solution.code}</code>
              </pre>
            </div>

            {/* Additional Orbit Notes */}
            {solution.notes && (
              <div style={styles.notesBlock}>
                <h4 style={styles.notesTitle}>Additional Orbit Notes</h4>
                <p style={styles.notesText}>{solution.notes}</p>
              </div>
            )}

            {/* Likes & Bookmarks interaction */}
            <div style={styles.interactions}>
              <button 
                style={{
                  ...styles.interactBtn,
                  ...(solution.likes > 0 ? styles.likedBtn : {})
                }} 
                onClick={handleLike}
              >
                <Heart size={18} color="var(--danger)" fill={solution.likes > 0 ? "var(--danger)" : "none"} />
                <span>{solution.likes || 0} Appreciations</span>
              </button>

              <button style={styles.interactBtn} onClick={handleBookmark}>
                <Bookmark size={18} color="var(--accent)" />
                <span>Bookmark Solution</span>
              </button>
            </div>

          </div>

        </div>

        {/* Right Column: Comments Stream */}
        <div style={styles.rightCol}>
          
          <div className="glass-card" style={styles.commentsCard}>
            <div style={styles.commentsHeaderRow}>
              <h3 style={styles.commentsTitle}>
                <MessageSquare size={18} color="var(--accent)" /> Space Reviews
              </h3>
              <span style={styles.commentBadgeCount}>
                {comments.length}
              </span>
            </div>
            
            {/* List of Comments */}
            <div style={styles.commentsList}>
              {comments.length === 0 ? (
                <div style={styles.emptyComments}>
                  No transmission signals on this solution yet. Be the first astronaut to leave a review!
                </div>
              ) : (
                comments.map(c => (
                  <div key={c.id} style={styles.commentItem}>
                    <UserAvatar avatar={c.avatar} size="28px" />
                    <div style={styles.commentContent}>
                      <div style={styles.commentHeader}>
                        <span 
                          style={styles.commentUser} 
                          onClick={() => viewUserProfile(c.username)}
                        >
                          @{c.username}
                        </span>
                        <span style={styles.commentTime}>
                          {new Date(c.createdDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p style={styles.commentText}>{c.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Add Comment Form */}
            {user ? (
              <form onSubmit={handleCommentSubmit} style={styles.commentForm}>
                <input 
                  type="text" 
                  className="cosmic-input"
                  placeholder="Transmit feedback review..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  required
                />
                <button type="submit" className="cosmic-btn cosmic-btn-primary" style={{ padding: '10px 18px', fontSize: '0.85rem' }}>
                  Send
                </button>
              </form>
            ) : (
              <div style={styles.commentAuthRequired}>
                Connect your orbit coordinates to comment on solutions.
              </div>
            )}

          </div>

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
    gap: '20px',
    zIndex: 10,
    position: 'relative'
  },
  errorContainer: {
    padding: '80px 24px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px'
  },
  errorIconBox: {
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    background: 'rgba(239, 68, 68, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  backBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    borderRadius: '99px',
    color: 'var(--text-main)',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: 600,
    alignSelf: 'flex-start',
    transition: 'all 0.2s ease',
    border: '1px solid var(--card-border)'
  },
  mainGrid: {
    display: 'grid',
    gridTemplateColumns: '1.3fr 0.7fr',
    gap: '28px',
    alignItems: 'flex-start'
  },
  leftCol: {
    display: 'flex',
    flexDirection: 'column'
  },
  rightCol: {
    display: 'flex',
    flexDirection: 'column'
  },
  solutionCard: {
    padding: '32px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: '16px',
    marginBottom: '20px'
  },
  badgeRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '8px'
  },
  headerTag: {
    fontSize: '0.725rem',
    fontWeight: 600,
    padding: '3px 10px',
    borderRadius: '99px',
    background: 'rgba(99, 102, 241, 0.1)',
    color: 'var(--primary)',
    border: '1px solid rgba(99, 102, 241, 0.2)'
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: 800,
    marginBottom: '6px'
  },
  meta: {
    fontSize: '0.825rem',
    color: 'var(--text-muted)'
  },
  authorClickable: {
    cursor: 'pointer',
    color: 'var(--accent)',
    transition: 'opacity 0.2s ease'
  },
  platformLink: {
    padding: '8px 16px',
    fontSize: '0.825rem'
  },
  tagsRow: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
    marginBottom: '24px'
  },
  tagPill: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    background: 'rgba(15, 23, 42, 0.6)',
    border: '1px solid var(--card-border)',
    borderRadius: '8px',
    padding: '5px 12px',
    fontSize: '0.78rem',
    color: 'var(--text-main)'
  },
  complexitiesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '14px',
    marginBottom: '28px'
  },
  complexityItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: 'rgba(15, 23, 42, 0.5)',
    border: '1px solid var(--card-border)',
    padding: '14px',
    borderRadius: 'var(--radius-md)'
  },
  complexityIconCircle: {
    width: '34px',
    height: '34px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  complexityLabel: {
    fontSize: '0.68rem',
    color: 'var(--text-muted)'
  },
  complexityValue: {
    fontWeight: 700,
    fontSize: '0.9rem',
    color: 'var(--text-title)'
  },
  approachBlock: {
    background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.08) 0%, rgba(99, 102, 241, 0.05) 100%)',
    borderLeft: '4px solid var(--accent)',
    padding: '18px 20px',
    borderRadius: '8px',
    marginBottom: '28px'
  },
  approachHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.8rem',
    fontWeight: 700,
    color: 'var(--accent)',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    marginBottom: '6px'
  },
  approachText: {
    fontSize: '0.875rem',
    color: 'var(--text-main)',
    lineHeight: '1.5'
  },
  codeWrapper: {
    borderRadius: 'var(--radius-md)',
    overflow: 'hidden',
    border: '1px solid var(--card-border)',
    background: 'var(--bg-color)',
    boxShadow: '0 8px 30px rgba(0,0,0,0.5)'
  },
  codeHeader: {
    background: 'rgba(15, 23, 42, 0.9)',
    borderBottom: '1px solid var(--card-border)',
    padding: '10px 16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  codeTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  windowDots: {
    display: 'flex',
    gap: '6px'
  },
  dot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%'
  },
  codeLangText: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    fontFamily: 'var(--font-mono)'
  },
  copyBtn: {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid var(--card-border)',
    color: 'var(--text-main)',
    padding: '4px 10px',
    borderRadius: '6px',
    fontSize: '0.75rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    transition: 'all 0.2s ease',
    fontFamily: 'var(--font-sans)'
  },
  copyBtnCopied: {
    borderColor: 'var(--success)',
    background: 'rgba(16, 185, 129, 0.15)',
    color: 'var(--success)'
  },
  pre: {
    background: '#050914',
    padding: '20px',
    margin: 0,
    overflowX: 'auto',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    lineHeight: '1.5',
    color: '#e2e8f0'
  },
  notesBlock: {
    marginTop: '24px',
    padding: '16px',
    borderRadius: '8px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--card-border)'
  },
  notesTitle: {
    color: 'var(--text-title)',
    fontSize: '0.85rem',
    marginBottom: '6px'
  },
  notesText: {
    fontSize: '0.825rem',
    color: 'var(--text-muted)',
    lineHeight: '1.4'
  },
  interactions: {
    display: 'flex',
    gap: '16px',
    marginTop: '28px',
    paddingTop: '20px',
    borderTop: '1px solid var(--card-border)'
  },
  interactBtn: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--card-border)',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    borderRadius: '99px',
    color: 'var(--text-main)',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  likedBtn: {
    borderColor: 'rgba(239, 68, 68, 0.4)',
    background: 'rgba(239, 68, 68, 0.1)'
  },
  commentsCard: {
    padding: '28px'
  },
  commentsHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px'
  },
  commentsTitle: {
    fontSize: '1.15rem',
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  commentBadgeCount: {
    fontSize: '0.75rem',
    fontWeight: 700,
    padding: '2px 8px',
    borderRadius: '99px',
    background: 'rgba(6, 182, 212, 0.15)',
    color: 'var(--accent)',
    border: '1px solid rgba(6, 182, 212, 0.3)'
  },
  commentsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    marginBottom: '24px'
  },
  commentItem: {
    display: 'flex',
    gap: '12px',
    padding: '12px',
    borderRadius: '8px',
    background: 'rgba(15, 23, 42, 0.4)',
    border: '1px solid var(--card-border)'
  },
  commentAvatar: {
    fontSize: '1.4rem'
  },
  commentContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    flex: 1
  },
  commentHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.78rem'
  },
  commentUser: {
    fontWeight: 700,
    color: 'var(--accent)',
    cursor: 'pointer'
  },
  commentTime: {
    color: 'var(--text-muted)'
  },
  commentText: {
    fontSize: '0.85rem',
    color: 'var(--text-main)',
    lineHeight: '1.45'
  },
  emptyComments: {
    textAlign: 'center',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    padding: '24px 12px'
  },
  commentForm: {
    display: 'flex',
    gap: '10px'
  },
  commentAuthRequired: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    textAlign: 'center',
    padding: '12px',
    border: '1px dashed var(--card-border)',
    borderRadius: '10px'
  }
};
