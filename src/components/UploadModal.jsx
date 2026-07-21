import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, Rocket, Search, Link, Code, Clock, AlertCircle, Sparkles, CheckCircle2, FileText, Cpu
} from 'lucide-react';

export default function UploadModal() {
  const { isUploadModalOpen, closeUploadModal, questions, uploadSolution, user } = useApp();

  // Search existing questions vs custom question
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [isCustomMode, setIsCustomMode] = useState(false);

  // New Question details
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [platform, setPlatform] = useState('LeetCode');
  const [difficulty, setDifficulty] = useState('Medium');
  const [topic, setTopic] = useState('Arrays');

  // Solution details
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('C++');
  const [timeTaken, setTimeTaken] = useState('15');
  const [attempts, setAttempts] = useState('1');
  const [timeComplexity, setTimeComplexity] = useState('O(N)');
  const [spaceComplexity, setSpaceComplexity] = useState('O(1)');
  const [approach, setApproach] = useState('');
  const [notes, setNotes] = useState('');
  const [visibility, setVisibility] = useState('Public');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Auto-filtering questions
  const filteredQuestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return questions.filter(q => 
      q.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      q.topic.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 5);
  }, [searchQuery, questions]);

  if (!isUploadModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedQuestion && !title.trim()) {
      setError('Please select an existing question or enter a question title.');
      return;
    }

    if (!code.trim()) {
      setError('Please enter your solution code.');
      return;
    }

    setLoading(true);
    try {
      let qData;
      let finalDiff = difficulty;

      if (selectedQuestion) {
        qData = {
          title: selectedQuestion.title,
          url: selectedQuestion.url,
          platform: selectedQuestion.platform,
          difficulty: selectedQuestion.difficulty,
          topic: selectedQuestion.topic
        };
        finalDiff = selectedQuestion.difficulty;
      } else {
        qData = {
          title: title.trim(),
          url: url.trim() || 'https://leetcode.com',
          platform,
          difficulty,
          topic
        };
      }

      const solData = {
        code,
        difficulty: finalDiff,
        programmingLanguage: language,
        timeTaken: parseInt(timeTaken) || 15,
        attempts: parseInt(attempts) || 1,
        timeComplexity,
        spaceComplexity,
        approach,
        notes,
        visibility
      };

      await uploadSolution(qData, solData);
      
      // Reset form & close modal
      setSelectedQuestion(null);
      setSearchQuery('');
      setTitle('');
      setUrl('');
      setCode('');
      setApproach('');
      setNotes('');
      closeUploadModal();

    } catch (err) {
      setError(err.message || 'Failed to upload solution.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={closeUploadModal}>
      <div 
        className="glass-card animate-fade-in" 
        style={styles.modal} 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={styles.iconBg}>
              <Rocket size={18} color="var(--primary)" />
            </div>
            <div>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--text-title)' }}>Upload Solution</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                Document your solution & fuel your daily streak (Takes &lt; 30 sec)
              </p>
            </div>
          </div>
          <button style={styles.closeBtn} onClick={closeUploadModal}>
            <X size={18} />
          </button>
        </div>

        {error && (
          <div style={styles.errorBox}>
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* 1. Question Selector / Creation */}
          <div style={styles.section}>
            <label style={styles.label}>1. Select Question *</label>
            {!selectedQuestion && !isCustomMode ? (
              <div>
                <div style={{ position: 'relative' }}>
                  <Search size={14} style={styles.searchIcon} />
                  <input 
                    type="text" 
                    className="cosmic-input" 
                    style={{ paddingLeft: '32px' }}
                    placeholder="Search LeetCode, GFG, Codeforces questions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {filteredQuestions.length > 0 && (
                  <div style={styles.searchDropdown}>
                    {filteredQuestions.map(q => (
                      <div 
                        key={q.id} 
                        style={styles.searchItem}
                        onClick={() => { setSelectedQuestion(q); setSearchQuery(''); }}
                      >
                        <div style={{ fontWeight: 600, color: 'var(--text-title)', fontSize: '0.85rem' }}>{q.title}</div>
                        <div style={{ display: 'flex', gap: '6px', fontSize: '0.725rem', marginTop: '2px' }}>
                          <span className={`difficulty-pill difficulty-${q.difficulty.toLowerCase()}`}>{q.difficulty}</span>
                          <span className="platform-pill">{q.platform}</span>
                          <span style={{ color: 'var(--text-muted)' }}>{q.topic}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ marginTop: '8px', textAlign: 'right' }}>
                  <button 
                    type="button" 
                    style={styles.textLinkBtn} 
                    onClick={() => setIsCustomMode(true)}
                  >
                    + Add New Custom Question
                  </button>
                </div>
              </div>
            ) : selectedQuestion ? (
              <div style={styles.selectedQCard}>
                <div>
                  <div style={{ fontWeight: 600, color: 'var(--text-title)', fontSize: '0.9rem' }}>{selectedQuestion.title}</div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '4px', fontSize: '0.725rem' }}>
                    <span className={`difficulty-pill difficulty-${selectedQuestion.difficulty.toLowerCase()}`}>{selectedQuestion.difficulty}</span>
                    <span className="platform-pill">{selectedQuestion.platform}</span>
                    <span style={{ color: 'var(--text-muted)' }}>{selectedQuestion.topic}</span>
                  </div>
                </div>
                <button 
                  type="button" 
                  style={styles.removeQBtn} 
                  onClick={() => setSelectedQuestion(null)}
                >
                  Change
                </button>
              </div>
            ) : (
              <div style={styles.customFormBox}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                  <div>
                    <span style={styles.miniLabel}>Title *</span>
                    <input 
                      type="text" 
                      className="cosmic-input" 
                      placeholder="e.g. Trapping Rain Water" 
                      value={title} 
                      onChange={(e) => setTitle(e.target.value)} 
                    />
                  </div>
                  <div>
                    <span style={styles.miniLabel}>URL (Optional)</span>
                    <input 
                      type="url" 
                      className="cosmic-input" 
                      placeholder="https://leetcode.com/problems/..." 
                      value={url} 
                      onChange={(e) => setUrl(e.target.value)} 
                    />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
                  <div>
                    <span style={styles.miniLabel}>Platform</span>
                    <select className="cosmic-select" value={platform} onChange={(e) => setPlatform(e.target.value)}>
                      <option value="LeetCode">LeetCode</option>
                      <option value="GeeksforGeeks">GeeksforGeeks</option>
                      <option value="Codeforces">Codeforces</option>
                      <option value="HackerRank">HackerRank</option>
                      <option value="AtCoder">AtCoder</option>
                      <option value="Coding Ninjas">Coding Ninjas</option>
                    </select>
                  </div>
                  <div>
                    <span style={styles.miniLabel}>Difficulty *</span>
                    <select className="cosmic-select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
                  <div>
                    <span style={styles.miniLabel}>Topic</span>
                    <select className="cosmic-select" value={topic} onChange={(e) => setTopic(e.target.value)}>
                      <option value="Arrays">Arrays</option>
                      <option value="Strings">Strings</option>
                      <option value="Linked List">Linked List</option>
                      <option value="Trees">Trees</option>
                      <option value="Graphs">Graphs</option>
                      <option value="Dynamic Programming">Dynamic Programming</option>
                      <option value="Heap">Heap / Priority Queue</option>
                      <option value="Sliding Window">Sliding Window</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* 2. Solution Code */}
          <div style={styles.section}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label style={styles.label}>2. Solution Code *</label>
              <select 
                className="cosmic-select" 
                style={{ width: 'auto', padding: '4px 8px', fontSize: '0.75rem' }} 
                value={language} 
                onChange={(e) => setLanguage(e.target.value)}
              >
                <option value="C++">C++</option>
                <option value="Java">Java</option>
                <option value="Python">Python</option>
                <option value="JavaScript">JavaScript</option>
                <option value="TypeScript">TypeScript</option>
                <option value="Go">Go</option>
                <option value="Rust">Rust</option>
              </select>
            </div>
            <textarea 
              className="cosmic-textarea cosmic-code-input"
              style={{ minHeight: '140px' }}
              placeholder={`// Paste your ${language} solution here...`}
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </div>

          {/* 3. Optional Metadata (Time, Attempts, Complexities, Approach) */}
          <div style={styles.section}>
            <label style={styles.label}>3. Approach & Details (Optional)</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '8px', marginBottom: '8px' }}>
              <div>
                <span style={styles.miniLabel}>Time (Mins)</span>
                <input type="number" className="cosmic-input" value={timeTaken} onChange={(e) => setTimeTaken(e.target.value)} />
              </div>
              <div>
                <span style={styles.miniLabel}>Attempts</span>
                <input type="number" className="cosmic-input" value={attempts} onChange={(e) => setAttempts(e.target.value)} />
              </div>
              <div>
                <span style={styles.miniLabel}>Time Complexity</span>
                <input type="text" className="cosmic-input" placeholder="O(N)" value={timeComplexity} onChange={(e) => setTimeComplexity(e.target.value)} />
              </div>
              <div>
                <span style={styles.miniLabel}>Space Complexity</span>
                <input type="text" className="cosmic-input" placeholder="O(1)" value={spaceComplexity} onChange={(e) => setSpaceComplexity(e.target.value)} />
              </div>
            </div>

            <textarea 
              className="cosmic-textarea"
              style={{ minHeight: '60px', fontSize: '0.8rem' }}
              placeholder="Briefly describe your approach or key intuition..."
              value={approach}
              onChange={(e) => setApproach(e.target.value)}
            />
          </div>

          {/* Submit CTA */}
          <div style={styles.footer}>
            <button type="button" className="cosmic-btn cosmic-btn-secondary" onClick={closeUploadModal}>
              Cancel
            </button>
            <button type="submit" className="cosmic-btn cosmic-btn-primary" disabled={loading}>
              {loading ? 'Uploading Orbit...' : '🚀 Submit & Claim +50 XP'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(0, 0, 0, 0.75)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
    padding: '16px'
  },
  modal: {
    width: '100%',
    maxWidth: '620px',
    maxHeight: '90vh',
    overflowY: 'auto',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--card-border)',
    borderRadius: 'var(--radius-lg)',
    padding: '20px'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: '1px solid var(--card-border)'
  },
  iconBg: {
    width: '36px',
    height: '36px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--primary-glow)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    padding: '4px'
  },
  errorBox: {
    padding: '10px 12px',
    borderRadius: 'var(--radius-xs)',
    background: 'rgba(244, 63, 94, 0.15)',
    border: '1px solid rgba(244, 63, 94, 0.3)',
    color: 'var(--danger)',
    fontSize: '0.8rem',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px'
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  label: {
    fontSize: '0.825rem',
    fontWeight: 600,
    color: 'var(--text-title)'
  },
  miniLabel: {
    fontSize: '0.725rem',
    color: 'var(--text-muted)',
    display: 'block',
    marginBottom: '2px'
  },
  searchIcon: {
    position: 'absolute',
    left: '10px',
    top: '12px',
    color: 'var(--text-muted)'
  },
  searchDropdown: {
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--card-border)',
    borderRadius: 'var(--radius-xs)',
    marginTop: '4px',
    maxHeight: '180px',
    overflowY: 'auto'
  },
  searchItem: {
    padding: '8px 12px',
    borderBottom: '1px solid var(--card-border)',
    cursor: 'pointer',
    transition: 'background var(--transition-fast)'
  },
  textLinkBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--primary)',
    fontSize: '0.775rem',
    cursor: 'pointer',
    fontWeight: 500
  },
  selectedQCard: {
    padding: '10px 14px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--primary)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  removeQBtn: {
    background: 'none',
    border: '1px solid var(--card-border)',
    color: 'var(--text-title)',
    padding: '4px 8px',
    borderRadius: 'var(--radius-xs)',
    fontSize: '0.75rem',
    cursor: 'pointer'
  },
  customFormBox: {
    padding: '12px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-tertiary)',
    border: '1px solid var(--card-border)'
  },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '10px',
    paddingTop: '12px',
    borderTop: '1px solid var(--card-border)'
  }
};
