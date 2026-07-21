import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Flame, Award, Target, Trophy, Sparkles, Plus, 
  Search, Link, Check, HelpCircle, ArrowRight, Clock,
  Code, Zap, TrendingUp, Calendar, ChevronRight, CheckCircle2,
  X, Compass, BookOpen, BarChart2
} from 'lucide-react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar
} from 'recharts';

export default function Dashboard() {
  const { 
    user, questions, solutions, leaderboard, achievements, uploadSolution, setCurrentView, setSelectedSolutionId, isMobile
  } = useApp();

  // Mobile Sub-tab State
  const [activeMobileTab, setActiveMobileTab] = useState('solve'); // 'solve' | 'stats' | 'history'

  // Quick Logger State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isLogging, setIsLogging] = useState(false);

  // New Question Form fields
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newPlatform, setNewPlatform] = useState('LeetCode');
  const [newDifficulty, setNewDifficulty] = useState('Medium');
  const [newTopic, setNewTopic] = useState('Arrays');

  // Solution fields
  const [solCode, setSolCode] = useState('');
  const [solLanguage, setSolLanguage] = useState('C++');
  const [solNotes, setSolNotes] = useState('');
  const [solTime, setSolTime] = useState('');

  // Listen for preloaded question from Library
  useEffect(() => {
    const handlePreload = (e) => {
      if (e.detail) {
        setSelectedQuestion(e.detail);
        setShowCreateForm(false);
        setSearchQuery('');
      }
    };
    window.addEventListener('COSMIC_PRELOAD_QUESTION', handlePreload);
    return () => window.removeEventListener('COSMIC_PRELOAD_QUESTION', handlePreload);
  }, []);

  // Search existing questions
  const filteredQuestions = useMemo(() => {
    if (!searchQuery) return [];
    return questions.filter(q => 
      q.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      q.topic.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 5);
  }, [searchQuery, questions]);

  // Handle Quick Logger Submit
  const handleQuickLog = async (e) => {
    e.preventDefault();
    if (!selectedQuestion && !newTitle) {
      alert('Please select or create a question first.');
      return;
    }
    if (!solCode) {
      alert('Please enter your solution code.');
      return;
    }
    
    setIsLogging(true);
    try {
      let qData;
      let diff = 'Medium';
      if (selectedQuestion) {
        qData = {
          title: selectedQuestion.title,
          url: selectedQuestion.url,
          platform: selectedQuestion.platform,
          difficulty: selectedQuestion.difficulty,
          topic: selectedQuestion.topic
        };
        diff = selectedQuestion.difficulty;
      } else {
        qData = {
          title: newTitle,
          url: newUrl || 'https://leetcode.com',
          platform: newPlatform,
          difficulty: newDifficulty,
          topic: newTopic
        };
        diff = newDifficulty;
      }

      const solData = {
        code: solCode,
        difficulty: diff,
        programmingLanguage: solLanguage,
        notes: solNotes,
        timeTaken: solTime ? parseInt(solTime) : 15,
        visibility: 'Public'
      };

      await uploadSolution(qData, solData);
      
      // Reset logger state
      setSearchQuery('');
      setSelectedQuestion(null);
      setShowCreateForm(false);
      setNewTitle('');
      setNewUrl('');
      setSolCode('');
      setSolNotes('');
      setSolTime('');
      
      alert('🚀 Solved question logged successfully to your orbit!');
    } catch (err) {
      console.error(err);
      alert('Failed to log question');
    } finally {
      setIsLogging(false);
    }
  };

  // Check if solved today
  const hasSolvedToday = useMemo(() => {
    if (!user || solutions.length === 0) return false;
    const userSols = solutions.filter(s => s.userId === user.id);
    if (userSols.length === 0) return false;
    const lastSolveDate = new Date(userSols[0].createdDate).toDateString();
    return lastSolveDate === new Date().toDateString();
  }, [solutions, user]);

  // Heatmap 365-day contribution data calculation
  const heatmapDays = useMemo(() => {
    const days = [];
    const today = new Date();
    const solvesByDate = {};

    if (solutions && user) {
      solutions.filter(s => s.userId === user.id).forEach(s => {
        const d = new Date(s.createdDate).toDateString();
        solvesByDate[d] = (solvesByDate[d] || 0) + 1;
      });
    }

    // Generate 364 days (52 weeks)
    for (let i = 363; i >= 0; i--) {
      const d = new Date();
      d.setDate(today.getDate() - i);
      const dateStr = d.toDateString();
      const count = solvesByDate[dateStr] || 0;
      
      days.push({
        date: d,
        formattedDate: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        count: count
      });
    }
    return days;
  }, [solutions, user]);

  // Difficulty stats calculations
  const chartData = useMemo(() => {
    if (!user) return [];
    return [
      { name: 'Easy', value: user.difficultyStats?.easy || 0, color: '#10b981' },
      { name: 'Medium', value: user.difficultyStats?.medium || 0, color: '#f59e0b' },
      { name: 'Hard', value: user.difficultyStats?.hard || 0, color: '#ef4444' }
    ];
  }, [user]);

  const totalSolved = useMemo(() => {
    if (!user || !user.difficultyStats) return 0;
    return (user.difficultyStats.easy || 0) + (user.difficultyStats.medium || 0) + (user.difficultyStats.hard || 0);
  }, [user]);

  // Real Weekly consistency data calculated strictly from logged solutions
  const weeklyData = useMemo(() => {
    const daysMap = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    if (user && solutions) {
      const userSols = solutions.filter(s => s.userId === user.id || s.username === user.username);
      const now = new Date();
      const sevenDaysAgo = new Date(now);
      sevenDaysAgo.setDate(now.getDate() - 7);

      userSols.forEach(s => {
        const sDate = new Date(s.createdDate);
        if (sDate >= sevenDaysAgo) {
          const name = dayNames[sDate.getDay()];
          if (daysMap[name] !== undefined) {
            daysMap[name] += 1;
          }
        }
      });
    }

    return [
      { name: 'Mon', solved: daysMap.Mon },
      { name: 'Tue', solved: daysMap.Tue },
      { name: 'Wed', solved: daysMap.Wed },
      { name: 'Thu', solved: daysMap.Thu },
      { name: 'Fri', solved: daysMap.Fri },
      { name: 'Sat', solved: daysMap.Sat },
      { name: 'Sun', solved: daysMap.Sun }
    ];
  }, [user, solutions]);

  // Suggested questions
  const suggestions = useMemo(() => {
    return questions.filter(q => q.addedBy === 'Admin').slice(0, 3);
  }, [questions]);

  // User solutions
  const mySolutions = useMemo(() => {
    if (!user) return [];
    return solutions ? solutions.filter(s => s.userId === user.id).slice(0, 4) : [];
  }, [solutions, user]);

  // Achievements
  const myAchievements = useMemo(() => {
    if (!achievements) return [];
    return achievements.filter(a => a.isUnlocked).slice(0, 3);
  }, [achievements]);

  if (!user) {
    return (
      <div className="container" style={{ padding: isMobile ? '40px 16px' : '60px 24px', textAlign: 'center' }}>
        <div className="glass-card" style={{ maxWidth: '440px', margin: '0 auto', padding: '36px 24px' }}>
          <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--primary-glow)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px auto' }}>
            <Rocket size={32} color="var(--primary)" />
          </div>
          <h2 style={{ fontSize: '1.4rem', color: 'var(--text-title)', marginBottom: '8px' }}>Sign In to Your Dashboard</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '24px', lineHeight: 1.5 }}>
            Access your personal algorithm heatmap, track daily problem solving streaks, and log solutions to Cloud Firestore.
          </p>
          <button className="cosmic-btn cosmic-btn-primary" style={{ width: '100%', padding: '12px' }} onClick={openAuthModal}>
            Sign In / Register Account
          </button>
        </div>
      </div>
    );
  }

  // Render Heatmap Cell Color Class
  const getHeatmapColor = (count) => {
    if (count >= 4) return 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
    if (count === 3) return 'linear-gradient(135deg, #34d399 0%, #10b981 100%)';
    if (count === 2) return 'rgba(16, 185, 129, 0.45)';
    if (count === 1) return 'rgba(99, 102, 241, 0.35)';
    return 'rgba(255, 255, 255, 0.04)';
  };

  // ----------------------------------------------------
  // RENDER LAYOUT PARTS (MODULAR WIDGETS)
  // ----------------------------------------------------

  // Widget: Logger Form
  const renderQuickLogger = () => (
    <div className="glass-card" style={styles.loggerCard}>
      <div style={styles.cardHeaderRow}>
        <div>
          <div style={styles.badgeLabel}>
            <Zap size={13} style={{ color: '#06b6d4' }} /> Instant Logger
          </div>
          <h3 style={styles.cardTitle}>Quick Solve Logger</h3>
        </div>
        <span style={styles.cardSubtitleRight}>Commit solved DSA problems to your archive</span>
      </div>

      <form onSubmit={handleQuickLog} style={styles.loggerForm}>
        {!selectedQuestion && !showCreateForm && (
          <div style={styles.inputGroup}>
            <label style={styles.label}>Search Existing Question</label>
            <div style={styles.searchWrapper}>
              <Search size={18} style={styles.searchIcon} />
              <input 
                type="text" 
                className="cosmic-input"
                style={{ paddingLeft: '44px' }}
                placeholder="Search by problem title or topic (e.g., 3Sum, Graphs)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <X 
                  size={16} 
                  style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer', color: 'var(--text-muted)' }}
                  onClick={() => setSearchQuery('')}
                />
              )}
            </div>

            {filteredQuestions.length > 0 && (
              <div style={styles.searchResults}>
                {filteredQuestions.map(q => (
                  <div 
                    key={q.id} 
                    style={styles.searchResultItem}
                    onClick={() => {
                      setSelectedQuestion(q);
                      setSearchQuery('');
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-title)' }}>{q.title}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        {q.platform} • <span style={{ color: 'var(--accent)' }}>{q.topic}</span>
                      </div>
                    </div>
                    <span className={`diff-badge ${
                      q.difficulty === 'Hard' ? 'diff-hard' : q.difficulty === 'Medium' ? 'diff-medium' : 'diff-easy'
                    }`}>
                      {q.difficulty}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div style={{ textAlign: 'center', marginTop: '10px' }}>
              <button 
                type="button" 
                style={styles.createToggleBtn} 
                onClick={() => setShowCreateForm(true)}
              >
                <Plus size={14} /> Create Custom Question
              </button>
            </div>
          </div>
        )}

        {selectedQuestion && (
          <div style={styles.selectedQCard}>
            <div style={{ flex: 1 }}>
              <div style={styles.selectedQLabel}>
                <CheckCircle2 size={13} style={{ color: '#10b981', display: 'inline', marginRight: '4px' }} />
                Target Question Selected
              </div>
              <h4 style={{ color: 'var(--text-title)', fontSize: '1.05rem', margin: '2px 0' }}>{selectedQuestion.title}</h4>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {selectedQuestion.platform} • <span style={{ color: 'var(--accent)' }}>{selectedQuestion.topic}</span> • 
                <span className={`diff-badge ${selectedQuestion.difficulty === 'Hard' ? 'diff-hard' : selectedQuestion.difficulty === 'Medium' ? 'diff-medium' : 'diff-easy'}`} style={{ marginLeft: '6px' }}>
                  {selectedQuestion.difficulty}
                </span>
              </div>
            </div>
            <button 
              type="button" 
              style={styles.changeQBtn}
              onClick={() => setSelectedQuestion(null)}
            >
              Change
            </button>
          </div>
        )}

        {showCreateForm && (
          <div style={styles.createQForm}>
            <div style={styles.createQHeader}>
              <span style={{ fontWeight: 600, color: 'var(--text-title)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Plus size={14} color="var(--primary)" /> New Question Details
              </span>
              <span style={styles.formToggle} onClick={() => setShowCreateForm(false)}>Back to search</span>
            </div>

            <div style={styles.inputGroup}>
              <input 
                type="text" 
                className="cosmic-input"
                placeholder="Question Title (e.g. Reverse Nodes in k-Group)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                required
              />
            </div>

            <div style={styles.rowInputs}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={styles.inputLabelSmall}>Platform</label>
                <select 
                  className="cosmic-input"
                  value={newPlatform}
                  onChange={(e) => setNewPlatform(e.target.value)}
                >
                  <option>LeetCode</option>
                  <option>GeeksforGeeks</option>
                  <option>Codeforces</option>
                  <option>Coding Ninjas</option>
                  <option>HackerRank</option>
                </select>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label style={styles.inputLabelSmall}>Difficulty</label>
                <div style={styles.diffButtonGroup}>
                  {['Easy', 'Medium', 'Hard'].map(d => (
                    <button
                      key={d}
                      type="button"
                      style={{
                        ...styles.diffChipBtn,
                        ...(newDifficulty === d ? styles.diffChipBtnActive(d) : {})
                      }}
                      onClick={() => setNewDifficulty(d)}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={styles.rowInputs}>
              <input 
                type="text" 
                className="cosmic-input"
                style={{ flex: 1 }}
                placeholder="Topic (e.g. Dynamic Programming)"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                required
              />
              <input 
                type="text" 
                className="cosmic-input"
                style={{ flex: 1 }}
                placeholder="Problem URL (Optional)"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
              />
            </div>
          </div>
        )}

        {/* Difficulty selector override if existing question is NOT selected */}
        {!selectedQuestion && !showCreateForm && (
          <div style={styles.inputGroup}>
            <label style={styles.label}>Select Difficulty</label>
            <div style={styles.diffButtonGroup}>
              {['Easy', 'Medium', 'Hard'].map(d => (
                <button
                  key={d}
                  type="button"
                  style={{
                    ...styles.diffChipBtn,
                    ...(newDifficulty === d ? styles.diffChipBtnActive(d) : {})
                  }}
                  onClick={() => setNewDifficulty(d)}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Code solution textarea */}
        <div style={styles.inputGroup}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label style={styles.label}>Solution Code</label>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Monospace Editor</span>
          </div>
          <textarea 
            className="cosmic-input"
            style={styles.codeTextarea}
            placeholder="// Paste your clean, accepted solution here..."
            value={solCode}
            onChange={(e) => setSolCode(e.target.value)}
            required
          />
        </div>

        {/* Language & Time controls */}
        <div style={styles.rowInputs}>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={styles.inputLabelSmall}>Language</label>
            <select 
              className="cosmic-input" 
              value={solLanguage}
              onChange={(e) => setSolLanguage(e.target.value)}
            >
              <option>C++</option>
              <option>Java</option>
              <option>Python</option>
              <option>JavaScript</option>
              <option>TypeScript</option>
              <option>Rust</option>
              <option>Go</option>
            </select>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={styles.inputLabelSmall}>Time Taken (mins)</label>
            <div style={{ position: 'relative' }}>
              <Clock size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="number" 
                className="cosmic-input" 
                style={{ paddingLeft: '36px' }}
                placeholder="15" 
                value={solTime}
                onChange={(e) => setSolTime(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div style={styles.inputGroup}>
          <input 
            type="text" 
            className="cosmic-input" 
            placeholder="Approach notes (e.g., Two pointers with O(N) time & O(1) space)..." 
            value={solNotes}
            onChange={(e) => setSolNotes(e.target.value)}
          />
        </div>

        <button 
          type="submit" 
          className="cosmic-btn cosmic-btn-primary" 
          style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '1rem', marginTop: '6px' }}
          disabled={isLogging}
        >
          {isLogging ? (
            <>Transmitting code...</>
          ) : (
            <>
              <Sparkles size={18} /> Log Solution to Orbit 🚀
            </>
          )}
        </button>
      </form>
    </div>
  );

  // Widget: Streaks Panels
  const renderStreakTracker = () => (
    <div style={styles.streaksContainer}>
      <div className="glass-card" style={styles.streakCardPrimary}>
        <div style={styles.streakGlowBackground} />
        <div style={styles.streakIconWrapper}>
          <Flame size={32} color="#ef4444" style={styles.glowingFlame} />
        </div>
        <div>
          <div style={styles.streakVal}>{user.streakCurrent || 0} Days</div>
          <div style={styles.streakLabel}>Current Streak</div>
        </div>
        <div style={styles.streakSubtext}>
          {hasSolvedToday ? '🔥 Active today' : '⚡ Solve 1 question today to maintain!'}
        </div>
      </div>

      <div className="glass-card" style={styles.streakCardSecondary}>
        <div style={styles.streakIconWrapperCyan}>
          <Target size={32} color="#06b6d4" />
        </div>
        <div>
          <div style={styles.streakVal}>{user.streakLongest || 0} Days</div>
          <div style={styles.streakLabel}>Longest Streak</div>
        </div>
        <div style={styles.streakSubtextCyan}>
          🏆 Personal Record Benchmark
        </div>
      </div>
    </div>
  );

  // Widget: GitHub-Style 365-Day Contribution Heatmap Grid
  const renderHeatmap = () => (
    <div className="glass-card" style={styles.heatmapCard}>
      <div style={styles.cardHeaderRow}>
        <div>
          <h3 style={styles.cardTitle}>🌌 365-Day Contribution Activity</h3>
          <p style={styles.cardSubtitle}>Your coding consistency constellation coordinates</p>
        </div>
        <div style={styles.heatmapLegend}>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Less</span>
          <span style={styles.legendBox('rgba(255, 255, 255, 0.04)')} />
          <span style={styles.legendBox('rgba(99, 102, 241, 0.35)')} />
          <span style={styles.legendBox('rgba(16, 185, 129, 0.45)')} />
          <span style={styles.legendBox('linear-gradient(135deg, #10b981 0%, #059669 100%)')} />
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>More</span>
        </div>
      </div>

      <div style={{ overflowX: 'auto', paddingBottom: '8px', marginTop: '12px' }}>
        <div 
          style={{ 
            display: 'grid',
            gridTemplateRows: 'repeat(7, 11px)',
            gridAutoFlow: 'column',
            gridAutoColumns: '11px',
            gap: '4px',
            minWidth: '720px'
          }}
        >
          {heatmapDays.map((d, index) => (
            <div 
              key={index} 
              style={{
                width: '11px',
                height: '11px',
                borderRadius: '2px',
                background: getHeatmapColor(d.count),
                transition: 'all 0.15s ease',
                cursor: 'pointer',
                border: d.count > 0 ? '1px solid rgba(16, 185, 129, 0.4)' : '1px solid rgba(255, 255, 255, 0.03)'
              }}
              title={`${d.formattedDate}: ${d.count} problem${d.count === 1 ? '' : 's'} solved`}
            />
          ))}
        </div>
      </div>

      <div style={styles.heatmapFooter}>
        <span>Total active days recorded: <strong>{heatmapDays.filter(d => d.count > 0).length} days</strong></span>
        <span>Streak status: <strong>{hasSolvedToday ? 'Updated' : 'Pending Today'}</strong></span>
      </div>
    </div>
  );

  // Widget: Analytics
  const renderAnalytics = () => (
    <div className="glass-card" style={styles.chartsCard}>
      <div style={styles.cardHeaderRow}>
        <h3 style={styles.cardTitle}>📊 Analytics & Breakdown</h3>
        <span style={styles.totalBadge}>{totalSolved} Solved</span>
      </div>

      {/* Progress Bars for Difficulty */}
      <div style={styles.diffProgressSection}>
        <div style={styles.progressRow}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
            <span style={{ color: '#10b981', fontWeight: 600 }}>Easy</span>
            <span style={{ color: 'var(--text-title)', fontWeight: 700 }}>{user.difficultyStats.easy || 0}</span>
          </div>
          <div style={styles.progressTrack}>
            <div style={styles.progressBar('#10b981', Math.min(100, ((user.difficultyStats.easy || 0) / Math.max(1, totalSolved)) * 100))} />
          </div>
        </div>

        <div style={styles.progressRow}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
            <span style={{ color: '#f59e0b', fontWeight: 600 }}>Medium</span>
            <span style={{ color: 'var(--text-title)', fontWeight: 700 }}>{user.difficultyStats.medium || 0}</span>
          </div>
          <div style={styles.progressTrack}>
            <div style={styles.progressBar('#f59e0b', Math.min(100, ((user.difficultyStats.medium || 0) / Math.max(1, totalSolved)) * 100))} />
          </div>
        </div>

        <div style={styles.progressRow}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
            <span style={{ color: '#ef4444', fontWeight: 600 }}>Hard</span>
            <span style={{ color: 'var(--text-title)', fontWeight: 700 }}>{user.difficultyStats.hard || 0}</span>
          </div>
          <div style={styles.progressTrack}>
            <div style={styles.progressBar('#ef4444', Math.min(100, ((user.difficultyStats.hard || 0) / Math.max(1, totalSolved)) * 100))} />
          </div>
        </div>
      </div>

      <div style={{ ...styles.chartsWrapper, gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', marginTop: '20px' }}>
        <div style={styles.chartCol}>
          <h4 style={styles.chartTitle}>Distribution</h4>
          <div style={{ height: '130px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={30}
                  outerRadius={50}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div style={styles.chartCol}>
          <h4 style={styles.chartTitle}>Weekly Velocity</h4>
          <div style={{ height: '130px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorSolvedGrad" cx="0" cy="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={10} tickLine={false} />
                <Area type="monotone" dataKey="solved" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorSolvedGrad)" />
                <Tooltip />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );

  // Widget: Suggestions
  const renderSuggestions = () => (
    <div className="glass-card" style={styles.suggestionsCard}>
      <div style={styles.cardHeaderRow}>
        <div>
          <h3 style={styles.cardTitle}>💡 Recommended Questions</h3>
          <p style={styles.cardSubtitle}>Curated high-frequency target problems</p>
        </div>
      </div>
      <div style={styles.suggestionsList}>
        {suggestions.map(q => (
          <div key={q.id} style={styles.suggestionItem}>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-title)' }}>{q.title}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                {q.platform} • <span style={{ color: 'var(--accent)' }}>{q.topic}</span>
              </div>
            </div>
            <button 
              className="cosmic-btn cosmic-btn-secondary"
              style={{ padding: '6px 14px', fontSize: '0.78rem' }}
              onClick={() => {
                setSelectedQuestion(q);
                setShowCreateForm(false);
                if (isMobile) setActiveMobileTab('solve');
              }}
            >
              Solve Now <ChevronRight size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  // Widget: Recent Solutions Timeline
  const renderRecentOrbits = () => (
    <div className="glass-card" style={styles.recentSolvedCard}>
      <div style={styles.cardHeaderRow}>
        <h3 style={styles.cardTitle}>🌌 Recent Solutions Timeline</h3>
        <span 
          style={{ fontSize: '0.8rem', color: 'var(--accent)', cursor: 'pointer', fontWeight: 600 }}
          onClick={() => setCurrentView('library')}
        >
          View Library →
        </span>
      </div>

      <div style={styles.recentList}>
        {mySolutions.length === 0 ? (
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center', padding: '24px' }}>
            No solutions logged yet. Use the Quick Logger to submit your first solve!
          </div>
        ) : (
          mySolutions.map(sol => (
            <div 
              key={sol.id} 
              style={styles.recentSolItem}
              onClick={() => {
                setSelectedSolutionId(sol.id);
                setCurrentView('solution');
              }}
            >
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-title)' }}>{sol.questionTitle}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={styles.langPill}>{sol.programmingLanguage}</span>
                  <span>{new Date(sol.createdDate).toLocaleDateString()}</span>
                  {sol.timeTaken && <span>• {sol.timeTaken}m</span>}
                </div>
              </div>
              <ArrowRight size={16} color="var(--accent)" />
            </div>
          ))
        )}
      </div>
    </div>
  );

  // Widget: Recent Achievements
  const renderRecentAchievements = () => (
    (myAchievements && myAchievements.length > 0) ? (
      <div className="glass-card" style={styles.recentAchCard}>
        <h3 style={styles.cardTitle}>🏆 Unlocked Achievements</h3>
        <div style={styles.achList}>
          {myAchievements.map(ach => (
            <div key={ach.id} style={styles.achItem}>
              <span style={{ fontSize: '1.6rem' }}>{ach.icon}</span>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-title)' }}>{ach.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{ach.description}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    ) : null
  );

  return (
    <div className="container" style={{ ...styles.dashboard, padding: isMobile ? '16px 12px' : '36px 24px' }}>
      
      {/* 1. Header Welcome Banner */}
      <div className="glass-card" style={{ ...styles.welcomeBanner, padding: isMobile ? '20px 16px' : '28px 36px' }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <h2 style={{ ...styles.welcomeTitle, fontSize: isMobile ? '1.35rem' : '1.8rem' }}>
              Welcome back, <span className="gradient-text">{user.fullName}</span> 👋
            </h2>
          </div>
          
          <p style={styles.welcomeSubtitle}>
            Cadet Rank: Level {user.level || 1} • <span style={{ color: 'var(--accent)', fontWeight: 600 }}>{user.xp || 0} XP</span>
          </p>

          {/* XP Progress Bar */}
          <div style={styles.xpBarContainer}>
            <div style={styles.xpBarFill(((user.xp % 500) / 500) * 100)} />
          </div>
        </div>

        {/* Glowing Orbit Status & Streak Indicator */}
        <div style={{ ...styles.bannerStatusGroup, marginTop: isMobile ? '16px' : '0' }}>
          <div style={styles.streakBannerBox}>
            <Flame size={26} color="#ef4444" style={styles.glowingFlame} />
            <div>
              <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-title)' }}>{user.streakCurrent || 0} Days</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Streak Flame</div>
            </div>
          </div>

          <div style={styles.todayOrbit}>
            <span style={{ fontSize: '1.4rem' }}>{hasSolvedToday ? '🛸' : '🛰️'}</span>
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>Daily Target</div>
              <div style={{ 
                fontSize: '0.78rem', 
                color: hasSolvedToday ? '#10b981' : '#f59e0b',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}>
                {hasSolvedToday ? (
                  <><CheckCircle2 size={12} /> Solved Today</>
                ) : (
                  <>Pending Log</>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Responsive Content Layout */}
      {isMobile ? (
        /* ----------------------------------------------------
           MOBILE TABBED UI
           ---------------------------------------------------- */
        <div>
          {/* Sub tab navigator */}
          <div style={styles.mobileTabsContainer}>
            <button 
              style={{
                ...styles.mobileTabBtn,
                ...(activeMobileTab === 'solve' ? styles.mobileTabActive : {})
              }}
              onClick={() => setActiveMobileTab('solve')}
            >
              <Zap size={15} /> Log
            </button>
            <button 
              style={{
                ...styles.mobileTabBtn,
                ...(activeMobileTab === 'stats' ? styles.mobileTabActive : {})
              }}
              onClick={() => setActiveMobileTab('stats')}
            >
              <BarChart2 size={15} /> Stats
            </button>
            <button 
              style={{
                ...styles.mobileTabBtn,
                ...(activeMobileTab === 'history' ? styles.mobileTabActive : {})
              }}
              onClick={() => setActiveMobileTab('history')}
            >
              <BookOpen size={15} /> History
            </button>
          </div>

          {/* Active mobile tab rendering */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {activeMobileTab === 'solve' && (
              <>
                {renderQuickLogger()}
                {renderStreakTracker()}
                {renderHeatmap()}
              </>
            )}
            {activeMobileTab === 'stats' && (
              <>
                {renderAnalytics()}
                {renderSuggestions()}
              </>
            )}
            {activeMobileTab === 'history' && (
              <>
                {renderRecentOrbits()}
                {renderRecentAchievements()}
              </>
            )}
          </div>
        </div>
      ) : (
        /* ----------------------------------------------------
           DESKTOP DUAL COLUMN UI
           ---------------------------------------------------- */
        <div style={styles.dashboardGrid}>
          {/* Left Column: Logger, Streaks & Heatmap */}
          <div style={styles.leftCol}>
            {renderQuickLogger()}
            {renderStreakTracker()}
            {renderHeatmap()}
          </div>

          {/* Right Column: Analytics, Suggestions & Recent */}
          <div style={styles.rightCol}>
            {renderAnalytics()}
            {renderSuggestions()}
            {renderRecentOrbits()}
            {renderRecentAchievements()}
          </div>
        </div>
      )}

    </div>
  );
}

const styles = {
  dashboard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '28px',
    zIndex: 10,
    position: 'relative'
  },
  welcomeBanner: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.8) 0%, rgba(30, 27, 75, 0.6) 100%)',
    border: '1px solid rgba(99, 102, 241, 0.25)',
    boxShadow: '0 12px 40px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
    borderRadius: '20px'
  },
  welcomeTitle: {
    margin: 0,
    letterSpacing: '-0.02em'
  },
  welcomeSubtitle: {
    fontSize: '0.88rem',
    color: 'var(--text-muted)',
    marginTop: '4px'
  },
  xpBarContainer: {
    width: '100%',
    maxWidth: '240px',
    height: '6px',
    background: 'rgba(255, 255, 255, 0.08)',
    borderRadius: '10px',
    marginTop: '10px',
    overflow: 'hidden'
  },
  xpBarFill: (pct) => ({
    width: `${pct}%`,
    height: '100%',
    background: 'linear-gradient(90deg, #6366f1 0%, #06b6d4 100%)',
    borderRadius: '10px'
  }),
  bannerStatusGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    flexWrap: 'wrap'
  },
  streakBannerBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 18px',
    background: 'rgba(239, 68, 68, 0.08)',
    border: '1px solid rgba(239, 68, 68, 0.25)',
    borderRadius: '14px'
  },
  todayOrbit: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    background: 'rgba(255, 255, 255, 0.04)',
    border: '1px solid var(--card-border)',
    borderRadius: '14px',
    padding: '10px 18px'
  },
  dashboardGrid: {
    display: 'grid',
    gridTemplateColumns: '1.25fr 0.75fr',
    gap: '28px',
    alignItems: 'flex-start'
  },
  leftCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '28px'
  },
  rightCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '28px'
  },
  cardHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px'
  },
  badgeLabel: {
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
  cardTitle: {
    fontSize: '1.2rem',
    fontWeight: 700,
    color: 'var(--text-title)',
    margin: 0
  },
  cardSubtitle: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    margin: 0
  },
  cardSubtitleRight: {
    fontSize: '0.78rem',
    color: 'var(--text-muted)'
  },
  loggerCard: {
    padding: '28px'
  },
  loggerForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    position: 'relative'
  },
  inputLabelSmall: {
    fontSize: '0.72rem',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: 'var(--text-muted)'
  },
  label: {
    fontFamily: 'var(--font-heading)',
    fontSize: '0.78rem',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--text-title)'
  },
  searchWrapper: {
    position: 'relative'
  },
  searchIcon: {
    position: 'absolute',
    left: '16px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)'
  },
  searchResults: {
    position: 'absolute',
    top: '52px',
    left: 0,
    width: '100%',
    background: '#0b1120',
    border: '1px solid rgba(99, 102, 241, 0.3)',
    borderRadius: '12px',
    boxShadow: '0 12px 30px rgba(0,0,0,0.6)',
    zIndex: 100,
    maxHeight: '230px',
    overflowY: 'auto'
  },
  searchResultItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    cursor: 'pointer',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
    transition: 'background 0.2s ease',
    ':hover': {
      background: 'rgba(99, 102, 241, 0.15)'
    }
  },
  createToggleBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--accent)',
    fontSize: '0.82rem',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px'
  },
  formToggle: {
    fontSize: '0.8rem',
    color: 'var(--accent)',
    cursor: 'pointer',
    fontWeight: 600
  },
  selectedQCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'rgba(6, 182, 212, 0.08)',
    border: '1px solid rgba(6, 182, 212, 0.3)',
    padding: '16px 20px',
    borderRadius: '14px'
  },
  selectedQLabel: {
    fontSize: '0.7rem',
    textTransform: 'uppercase',
    color: 'var(--accent)',
    fontWeight: 700,
    letterSpacing: '0.05em'
  },
  changeQBtn: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid var(--card-border)',
    color: 'var(--text-title)',
    fontSize: '0.8rem',
    padding: '6px 14px',
    borderRadius: '8px',
    cursor: 'pointer'
  },
  createQForm: {
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--card-border)',
    borderRadius: '14px',
    padding: '18px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px'
  },
  createQHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.82rem',
    marginBottom: '2px'
  },
  rowInputs: {
    display: 'flex',
    gap: '12px'
  },
  diffButtonGroup: {
    display: 'flex',
    gap: '8px',
    width: '100%'
  },
  diffChipBtn: {
    flex: 1,
    padding: '10px',
    borderRadius: '10px',
    border: '1px solid var(--card-border)',
    background: 'rgba(255,255,255,0.03)',
    color: 'var(--text-muted)',
    fontWeight: 600,
    fontSize: '0.82rem',
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  diffChipBtnActive: (diff) => {
    if (diff === 'Easy') return { background: 'rgba(16, 185, 129, 0.15)', borderColor: '#10b981', color: '#10b981' };
    if (diff === 'Medium') return { background: 'rgba(245, 158, 11, 0.15)', borderColor: '#f59e0b', color: '#f59e0b' };
    return { background: 'rgba(239, 68, 68, 0.15)', borderColor: '#ef4444', color: '#ef4444' };
  },
  codeTextarea: {
    height: '130px',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.85rem',
    lineHeight: '1.5',
    resize: 'vertical',
    background: '#090d16'
  },
  streaksContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px'
  },
  streakCardPrimary: {
    display: 'flex',
    flexDirection: 'column',
    padding: '24px',
    gap: '12px',
    background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.08) 0%, rgba(15, 23, 42, 0.6) 100%)',
    border: '1px solid rgba(239, 68, 68, 0.25)'
  },
  streakCardSecondary: {
    display: 'flex',
    flexDirection: 'column',
    padding: '24px',
    gap: '12px',
    background: 'linear-gradient(135deg, rgba(6, 182, 212, 0.08) 0%, rgba(15, 23, 42, 0.6) 100%)',
    border: '1px solid rgba(6, 182, 212, 0.25)'
  },
  streakGlowBackground: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: '100px',
    height: '100px',
    background: 'radial-gradient(circle, rgba(239,68,68,0.2) 0%, rgba(0,0,0,0) 70%)',
    pointerEvents: 'none'
  },
  streakIconWrapper: {
    width: '44px',
    height: '44px',
    borderRadius: '12px',
    background: 'rgba(239, 68, 68, 0.12)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  streakIconWrapperCyan: {
    width: '44px',
    height: '44px',
    borderRadius: '12px',
    background: 'rgba(6, 182, 212, 0.12)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  streakVal: {
    fontFamily: 'var(--font-heading)',
    fontSize: '1.8rem',
    fontWeight: 800,
    color: 'var(--text-title)',
    lineHeight: 1.1
  },
  streakLabel: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    marginTop: '2px'
  },
  streakSubtext: {
    fontSize: '0.78rem',
    color: '#ef4444',
    fontWeight: 600
  },
  streakSubtextCyan: {
    fontSize: '0.78rem',
    color: '#06b6d4',
    fontWeight: 600
  },
  glowingFlame: {
    filter: 'drop-shadow(0 0 8px rgba(239, 68, 68, 0.7))',
    animation: 'pulse-glow 2s infinite ease-in-out'
  },
  heatmapCard: {
    padding: '28px'
  },
  heatmapLegend: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  legendBox: (bg) => ({
    width: '10px',
    height: '10px',
    borderRadius: '2px',
    background: bg
  }),
  heatmapFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '14px',
    paddingTop: '12px',
    borderTop: '1px solid var(--card-border)',
    fontSize: '0.78rem',
    color: 'var(--text-muted)'
  },
  chartsCard: {
    padding: '28px'
  },
  totalBadge: {
    background: 'rgba(99, 102, 241, 0.15)',
    color: 'var(--primary)',
    border: '1px solid rgba(99, 102, 241, 0.3)',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: 700
  },
  diffProgressSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: '10px'
  },
  progressRow: {
    display: 'flex',
    flexDirection: 'column'
  },
  progressTrack: {
    width: '100%',
    height: '8px',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '10px',
    overflow: 'hidden'
  },
  progressBar: (color, widthPct) => ({
    width: `${widthPct}%`,
    height: '100%',
    background: color,
    borderRadius: '10px',
    transition: 'width 0.5s ease'
  }),
  chartsWrapper: {
    display: 'grid',
    gap: '20px'
  },
  chartCol: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  chartTitle: {
    fontSize: '0.78rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '10px'
  },
  suggestionsCard: {
    padding: '24px'
  },
  suggestionsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  suggestionItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--card-border)',
    borderRadius: '12px',
    transition: 'all 0.2s ease',
    ':hover': {
      borderColor: 'var(--accent)'
    }
  },
  recentSolvedCard: {
    padding: '24px'
  },
  recentList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  recentSolItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 16px',
    borderRadius: '12px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--card-border)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    ':hover': {
      background: 'rgba(99, 102, 241, 0.08)',
      borderColor: 'var(--primary)'
    }
  },
  langPill: {
    background: 'rgba(99, 102, 241, 0.12)',
    color: 'var(--primary)',
    padding: '2px 8px',
    borderRadius: '6px',
    fontSize: '0.7rem',
    fontWeight: 600
  },
  recentAchCard: {
    padding: '24px'
  },
  achList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  achItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    padding: '12px',
    borderRadius: '12px',
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid var(--card-border)'
  },
  mobileTabsContainer: {
    display: 'flex',
    gap: '8px',
    marginBottom: '20px',
    background: 'rgba(15, 23, 42, 0.6)',
    padding: '4px',
    borderRadius: '14px',
    border: '1px solid var(--card-border)'
  },
  mobileTabBtn: {
    flex: 1,
    padding: '10px',
    borderRadius: '10px',
    border: 'none',
    background: 'transparent',
    color: 'var(--text-muted)',
    fontWeight: 600,
    fontSize: '0.88rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    cursor: 'pointer'
  },
  mobileTabActive: {
    background: 'var(--primary)',
    color: '#ffffff',
    boxShadow: '0 4px 15px var(--primary-glow)'
  }
};
