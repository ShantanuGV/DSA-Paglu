import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Search, Compass, Sparkles, AlertCircle, ArrowUpRight, 
  X, Filter, Check, Layers, Code, Zap, RefreshCw 
} from 'lucide-react';

export default function Library() {
  const { questions, setCurrentView, isMobile } = useApp();

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('All');
  const [topic, setTopic] = useState('All');
  const [platform, setPlatform] = useState('All');
  const [sortBy, setSortBy] = useState('Most Solved');

  // "I don't know what to solve" state
  const [showWarpModal, setShowWarpModal] = useState(false);
  const [warpDiff, setWarpDiff] = useState('Medium');
  const [warpTopic, setWarpTopic] = useState('Dynamic Programming');
  const [warpedQuestions, setWarpedQuestions] = useState([]);

  // Extract unique topics and platforms
  const topicsList = useMemo(() => {
    const list = new Set(questions.map(q => q.topic));
    return ['All', ...Array.from(list)];
  }, [questions]);

  const platformsList = useMemo(() => {
    const list = new Set(questions.map(q => q.platform));
    return ['All', ...Array.from(list)];
  }, [questions]);

  // Difficulty counts
  const diffCounts = useMemo(() => {
    const counts = { Easy: 0, Medium: 0, Hard: 0 };
    questions.forEach(q => {
      if (counts[q.difficulty] !== undefined) counts[q.difficulty]++;
    });
    return counts;
  }, [questions]);

  // Process filtering and sorting
  const processedQuestions = useMemo(() => {
    let result = [...questions];

    if (search) {
      result = result.filter(q => 
        q.title.toLowerCase().includes(search.toLowerCase()) || 
        q.topic.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (difficulty !== 'All') {
      result = result.filter(q => q.difficulty === difficulty);
    }

    if (topic !== 'All') {
      result = result.filter(q => q.topic === topic);
    }

    if (platform !== 'All') {
      result = result.filter(q => q.platform === platform);
    }

    // Sort options
    if (sortBy === 'Newest') {
      result.sort((a,b) => new Date(b.createdDate) - new Date(a.createdDate));
    } else if (sortBy === 'Oldest') {
      result.sort((a,b) => new Date(a.createdDate) - new Date(b.createdDate));
    } else if (sortBy === 'Most Solved') {
      result.sort((a,b) => (b.solvedCount || 0) - (a.solvedCount || 0));
    } else if (sortBy === 'Random') {
      result.sort(() => Math.random() - 0.5);
    }

    return result;
  }, [questions, search, difficulty, topic, platform, sortBy]);

  // Trigger Warp recommendations
  const handleWarpDrive = () => {
    let matches = questions.filter(q => q.difficulty === warpDiff && q.topic.toLowerCase().includes(warpTopic.toLowerCase().split(' ')[0].toLowerCase()));
    if (matches.length === 0) {
      matches = questions.filter(q => q.difficulty === warpDiff);
    }
    if (matches.length === 0) {
      matches = [...questions];
    }
    const shuffled = matches.sort(() => 0.5 - Math.random());
    setWarpedQuestions(shuffled.slice(0, 3));
  };

  // Helper to handle direct problem solve link & preloading
  const handleSolveQuestion = (q) => {
    setCurrentView('dashboard');
    setTimeout(() => {
      window.dispatchEvent(new CustomEvent("COSMIC_PRELOAD_QUESTION", { detail: q }));
    }, 100);
  };

  return (
    <div className="container" style={{ ...styles.libraryContainer, padding: isMobile ? '16px 12px' : '36px 24px' }}>
      
      {/* Header Banner */}
      <div style={styles.header}>
        <div>
          <div style={styles.headerBadge}>
            <Layers size={13} style={{ color: 'var(--accent)' }} /> Problem Repository
          </div>
          <h2 style={{ ...styles.title, fontSize: isMobile ? '1.4rem' : '1.8rem' }}>🌌 Question Library</h2>
          <p style={styles.subtitle}>Curated coordinate system of high-impact Data Structures & Algorithms problems.</p>
        </div>
        
        <button 
          className="cosmic-btn" 
          style={{ ...styles.warpBtn, width: isMobile ? '100%' : 'auto', marginTop: isMobile ? '14px' : '0' }}
          onClick={() => {
            setShowWarpModal(true);
            setWarpedQuestions([]);
          }}
        >
          <Compass size={18} /> Decision Helper ("What to Solve Next?")
        </button>
      </div>

      {/* Repository Stats Summary Cards */}
      <div style={{ ...styles.statsGrid, gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, 1fr)' }}>
        <div className="glass-card" style={styles.miniStatCard}>
          <span style={styles.miniStatLabel}>Total Questions</span>
          <span style={styles.miniStatVal}>{questions.length}</span>
        </div>
        <div className="glass-card" style={{ ...styles.miniStatCard, borderLeft: '3px solid #10b981' }}>
          <span style={{ ...styles.miniStatLabel, color: '#10b981' }}>Easy</span>
          <span style={styles.miniStatVal}>{diffCounts.Easy}</span>
        </div>
        <div className="glass-card" style={{ ...styles.miniStatCard, borderLeft: '3px solid #f59e0b' }}>
          <span style={{ ...styles.miniStatLabel, color: '#f59e0b' }}>Medium</span>
          <span style={styles.miniStatVal}>{diffCounts.Medium}</span>
        </div>
        <div className="glass-card" style={{ ...styles.miniStatCard, borderLeft: '3px solid #ef4444' }}>
          <span style={{ ...styles.miniStatLabel, color: '#ef4444' }}>Hard</span>
          <span style={styles.miniStatVal}>{diffCounts.Hard}</span>
        </div>
      </div>

      {/* Search & Filters Panel */}
      <div className="glass-card" style={{ ...styles.filterCard, padding: isMobile ? '16px' : '24px' }}>
        
        {/* Search Bar with Clear Button */}
        <div style={styles.searchRow}>
          <div style={styles.searchWrapper}>
            <Search size={18} style={styles.searchIcon} />
            <input 
              type="text" 
              className="cosmic-input"
              style={{ paddingLeft: '44px', paddingRight: search ? '40px' : '16px', fontSize: '0.98rem' }}
              placeholder="Search problems by title, topic, or keyword (e.g. 2Sum, Trees, DP)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <X 
                size={18} 
                style={styles.clearSearchIcon}
                onClick={() => setSearch('')}
              />
            )}
          </div>
        </div>

        {/* Filter Pill Chips */}
        <div style={styles.filterSection}>
          {/* Difficulty Chips */}
          <div style={styles.chipGroupRow}>
            <span style={styles.chipGroupLabel}>Difficulty:</span>
            <div style={styles.chipsScrollContainer}>
              {['All', 'Easy', 'Medium', 'Hard'].map(d => (
                <button
                  key={d}
                  style={{
                    ...styles.pillChip,
                    ...(difficulty === d ? styles.pillChipActive(d) : {})
                  }}
                  onClick={() => setDifficulty(d)}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Topic Chips */}
          <div style={styles.chipGroupRow}>
            <span style={styles.chipGroupLabel}>Topic:</span>
            <div style={styles.chipsScrollContainer}>
              {topicsList.slice(0, 10).map(t => (
                <button
                  key={t}
                  style={{
                    ...styles.pillChip,
                    ...(topic === t ? styles.pillChipActive('Accent') : {})
                  }}
                  onClick={() => setTopic(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Platform & Sort Selectors Row */}
          <div style={{ ...styles.filtersGrid, gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginTop: '4px' }}>
            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Platform</label>
              <select className="cosmic-input" value={platform} onChange={(e) => setPlatform(e.target.value)}>
                {platformsList.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>

            <div style={styles.filterGroup}>
              <label style={styles.filterLabel}>Sort By</label>
              <select className="cosmic-input" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option>Most Solved</option>
                <option>Newest</option>
                <option>Oldest</option>
                <option>Random</option>
              </select>
            </div>

            {/* Clear All Filters Button */}
            {(search || difficulty !== 'All' || topic !== 'All' || platform !== 'All') && (
              <div style={{ display: 'flex', alignItems: 'flex-end' }}>
                <button 
                  style={styles.clearAllBtn}
                  onClick={() => {
                    setSearch('');
                    setDifficulty('All');
                    setTopic('All');
                    setPlatform('All');
                  }}
                >
                  <RefreshCw size={13} /> Reset Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Decision Helper Overlay Modal */}
      {showWarpModal && (
        <div style={styles.modalOverlay}>
          <div className="glass-card" style={styles.warpModal}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Compass size={20} style={{ color: 'var(--accent)' }} />
                <h3 style={{ margin: 0, color: 'var(--text-title)', fontSize: '1.25rem' }}>Decision Helper</h3>
              </div>
              <X 
                size={20} 
                style={{ cursor: 'pointer', color: 'var(--text-muted)' }} 
                onClick={() => setShowWarpModal(false)}
              />
            </div>
            
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
              Stuck on what to solve next? Pick target criteria and let our hyperdrive algorithm select optimal questions for your skill level.
            </p>

            <div style={{ ...styles.filtersGrid, gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={styles.filterGroup}>
                <label style={styles.filterLabel}>Target Difficulty</label>
                <select className="cosmic-input" value={warpDiff} onChange={(e) => setWarpDiff(e.target.value)}>
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                </select>
              </div>

              <div style={styles.filterGroup}>
                <label style={styles.filterLabel}>Target Topic</label>
                <select className="cosmic-input" value={warpTopic} onChange={(e) => setWarpTopic(e.target.value)}>
                  <option>Arrays</option>
                  <option>Linked List</option>
                  <option>Strings</option>
                  <option>Graphs</option>
                  <option>Dynamic Programming</option>
                  <option>Trees</option>
                  <option>Binary Search</option>
                </select>
              </div>
            </div>

            <button 
              className="cosmic-btn cosmic-btn-primary" 
              style={{ width: '100%', justifyContent: 'center', marginTop: '20px', padding: '12px' }}
              onClick={handleWarpDrive}
            >
              <Sparkles size={16} /> Engage Hyperdrive Selector
            </button>

            {warpedQuestions.length > 0 && (
              <div style={styles.recommendations}>
                <h4 style={{ fontSize: '0.82rem', color: 'var(--accent)', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.05em' }}>
                  🎯 Selected Target Recommendations:
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {warpedQuestions.map(q => (
                    <div key={q.id} style={styles.recItem}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, color: 'var(--text-title)', fontSize: '0.92rem' }}>{q.title}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {q.platform} • <span style={{ color: 'var(--accent)' }}>{q.topic}</span>
                        </div>
                      </div>
                      <button 
                        className="cosmic-btn cosmic-btn-secondary"
                        style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                        onClick={() => {
                          setShowWarpModal(false);
                          handleSolveQuestion(q);
                        }}
                      >
                        Solve <ArrowUpRight size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button 
              className="cosmic-btn cosmic-btn-outline" 
              style={{ width: '100%', justifyContent: 'center', marginTop: '16px' }}
              onClick={() => setShowWarpModal(false)}
            >
              Close Helper
            </button>
          </div>
        </div>
      )}

      {/* Questions Display Section */}
      <div style={styles.listContainer}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Showing {processedQuestions.length} of {questions.length} problems
          </span>
        </div>

        {processedQuestions.length === 0 ? (
          <div style={styles.emptyState}>
            <AlertCircle size={36} color="var(--text-muted)" />
            <h4 style={{ color: 'var(--text-title)', marginTop: '8px' }}>No problems match your filters</h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Try adjusting your search query, topic, or difficulty settings.</p>
            <button 
              className="cosmic-btn cosmic-btn-secondary" 
              style={{ marginTop: '12px' }}
              onClick={() => {
                setSearch('');
                setDifficulty('All');
                setTopic('All');
                setPlatform('All');
              }}
            >
              Clear All Filters
            </button>
          </div>
        ) : isMobile ? (
          /* ----------------------------------------------------
             MOBILE CARD LAYOUT
             ---------------------------------------------------- */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {processedQuestions.map(q => (
              <div className="glass-card" key={q.id} style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <a href={q.url} target="_blank" rel="noreferrer" style={{ ...styles.qLink, fontSize: '0.95rem' }}>
                    {q.title} <ArrowUpRight size={13} style={{ display: 'inline', marginLeft: '2px' }} />
                  </a>
                  <span className={`diff-badge ${
                    q.difficulty === 'Hard' ? 'diff-hard' : q.difficulty === 'Medium' ? 'diff-medium' : 'diff-easy'
                  }`}>
                    {q.difficulty}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <span style={styles.topicBadge}>{q.topic}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{q.platform}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginLeft: 'auto' }}>
                    ⚡ {q.solvedCount || 0} solves
                  </span>
                </div>

                <button 
                  className="cosmic-btn cosmic-btn-primary" 
                  style={{ width: '100%', justifyContent: 'center', padding: '10px 0', fontSize: '0.85rem' }}
                  onClick={() => handleSolveQuestion(q)}
                >
                  Solve Question 🚀
                </button>
              </div>
            ))}
          </div>
        ) : (
          /* ----------------------------------------------------
             DESKTOP QUESTION TABLE GRID LAYOUT
             ---------------------------------------------------- */
          <div style={styles.tableGrid}>
            <div style={styles.tableHeader}>
              <div style={{ flex: 1.8 }}>Question Title</div>
              <div style={{ flex: 1 }}>Topic</div>
              <div style={{ flex: 0.9 }}>Platform</div>
              <div style={{ flex: 0.7 }}>Difficulty</div>
              <div style={{ flex: 0.7, textAlign: 'center' }}>Total Solves</div>
              <div style={{ flex: 1, textAlign: 'right' }}>Actions</div>
            </div>

            {processedQuestions.map(q => (
              <div className="glass-card glass-card-hover" key={q.id} style={styles.tableRow}>
                <div style={{ flex: 1.8, display: 'flex', flexDirection: 'column' }}>
                  <a href={q.url} target="_blank" rel="noreferrer" style={styles.qLink}>
                    {q.title} <ArrowUpRight size={13} style={{ display: 'inline', opacity: 0.7 }} />
                  </a>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Added by {q.addedBy}
                  </span>
                </div>

                <div style={{ flex: 1 }}>
                  <span style={styles.topicBadge}>{q.topic}</span>
                </div>

                <div style={{ flex: 0.9, fontSize: '0.85rem', color: 'var(--text-main)' }}>
                  {q.platform}
                </div>

                <div style={{ flex: 0.7 }}>
                  <span className={`diff-badge ${
                    q.difficulty === 'Hard' ? 'diff-hard' : q.difficulty === 'Medium' ? 'diff-medium' : 'diff-easy'
                  }`}>
                    {q.difficulty}
                  </span>
                </div>

                <div style={{ flex: 0.7, textAlign: 'center', fontWeight: 600, color: 'var(--text-title)', fontSize: '0.88rem' }}>
                  {q.solvedCount || 0} Solves
                </div>

                <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button 
                    className="cosmic-btn cosmic-btn-primary" 
                    style={{ padding: '6px 14px', fontSize: '0.8rem' }}
                    onClick={() => handleSolveQuestion(q)}
                  >
                    Solve
                  </button>
                  <a 
                    href={q.url} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="cosmic-btn cosmic-btn-outline"
                    style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                    title="View Problem on External Site"
                  >
                    <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}

const styles = {
  libraryContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '28px',
    zIndex: 10,
    position: 'relative'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap'
  },
  headerBadge: {
    fontSize: '0.72rem',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    fontWeight: 700,
    color: 'var(--accent)',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    marginBottom: '2px'
  },
  title: {
    margin: 0,
    fontWeight: 800
  },
  subtitle: {
    fontSize: '0.88rem',
    color: 'var(--text-muted)',
    marginTop: '4px'
  },
  warpBtn: {
    background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(6, 182, 212, 0.2) 100%)',
    border: '1px solid rgba(6, 182, 212, 0.4)',
    color: '#38bdf8',
    boxShadow: '0 4px 20px rgba(6, 182, 212, 0.15)'
  },
  statsGrid: {
    display: 'grid',
    gap: '16px'
  },
  miniStatCard: {
    padding: '16px 20px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center'
  },
  miniStatLabel: {
    fontSize: '0.72rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: 'var(--text-muted)'
  },
  miniStatVal: {
    fontSize: '1.4rem',
    fontWeight: 800,
    color: 'var(--text-title)',
    marginTop: '2px'
  },
  filterCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  searchRow: {
    display: 'flex'
  },
  searchWrapper: {
    position: 'relative',
    width: '100%'
  },
  searchIcon: {
    position: 'absolute',
    left: '16px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)'
  },
  clearSearchIcon: {
    position: 'absolute',
    right: '16px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)',
    cursor: 'pointer'
  },
  filterSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px'
  },
  chipGroupRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap'
  },
  chipGroupLabel: {
    fontSize: '0.75rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
    minWidth: '70px'
  },
  chipsScrollContainer: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    overflowX: 'auto',
    paddingBottom: '2px'
  },
  pillChip: {
    background: 'rgba(255, 255, 255, 0.03)',
    border: '1px solid var(--card-border)',
    borderRadius: '20px',
    padding: '5px 14px',
    fontSize: '0.8rem',
    color: 'var(--text-main)',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    whiteSpace: 'nowrap'
  },
  pillChipActive: (type) => {
    if (type === 'Easy') return { background: 'rgba(16, 185, 129, 0.18)', borderColor: '#10b981', color: '#10b981', fontWeight: 700 };
    if (type === 'Medium') return { background: 'rgba(245, 158, 11, 0.18)', borderColor: '#f59e0b', color: '#f59e0b', fontWeight: 700 };
    if (type === 'Hard') return { background: 'rgba(239, 68, 68, 0.18)', borderColor: '#ef4444', color: '#ef4444', fontWeight: 700 };
    return { background: 'rgba(99, 102, 241, 0.2)', borderColor: 'var(--primary)', color: 'var(--text-title)', fontWeight: 700 };
  },
  filtersGrid: {
    display: 'grid'
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  filterLabel: {
    fontSize: '0.72rem',
    fontWeight: 600,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.04em'
  },
  clearAllBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--accent)',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 0'
  },
  listContainer: {
    display: 'flex',
    flexDirection: 'column'
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '50px 20px',
    textAlign: 'center',
    background: 'rgba(15, 23, 42, 0.4)',
    border: '1px dashed var(--card-border)',
    borderRadius: '16px'
  },
  tableGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  tableHeader: {
    display: 'flex',
    padding: '0 24px',
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em'
  },
  tableRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '16px 24px',
    gap: '16px',
    borderRadius: '14px'
  },
  qLink: {
    color: 'var(--text-title)',
    fontWeight: 600,
    fontSize: '0.95rem',
    textDecoration: 'none',
    transition: 'color 0.2s ease',
    ':hover': {
      color: 'var(--accent)'
    }
  },
  topicBadge: {
    background: 'rgba(99, 102, 241, 0.08)',
    border: '1px solid rgba(99, 102, 241, 0.2)',
    padding: '4px 10px',
    borderRadius: '8px',
    fontSize: '0.78rem',
    color: 'var(--text-main)',
    fontWeight: 500,
    display: 'inline-block'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(3, 7, 18, 0.8)',
    backdropFilter: 'blur(10px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 250
  },
  warpModal: {
    width: '92%',
    maxWidth: '480px',
    padding: '28px',
    boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8), 0 0 40px rgba(6, 182, 212, 0.2)',
    border: '1px solid rgba(6, 182, 212, 0.3)'
  },
  recommendations: {
    marginTop: '20px',
    paddingTop: '16px',
    borderTop: '1px solid var(--card-border)'
  },
  recItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid var(--card-border)',
    padding: '12px 16px',
    borderRadius: '12px'
  }
};
