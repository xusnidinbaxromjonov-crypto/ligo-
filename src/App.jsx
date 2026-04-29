import React, { useState, useEffect } from 'react';
import { Plus, Globe, Book, Play, Trash2, ArrowLeft, Search, Trophy, Volume2, Settings, Zap, LogOut, User, Lock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import './App.css';

// --- Components ---

const Navbar = ({ onHome, stats, user, onLogout }) => (
  <nav className="navbar glass-card">
    <motion.div 
      className="nav-logo" 
      onClick={onHome}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <div className="logo-orb">
        <Globe className="logo-icon" />
      </div>
      <span>LingoMaster</span>
    </motion.div>
    
    <div className="nav-right">
      <div className="nav-stats">
        <div className="stat-item">
          <Zap size={16} className="zap-icon" />
          <span>{stats.totalWords} so'z</span>
        </div>
        <div className="stat-item">
          <Book size={16} />
          <span>{stats.languagesCount} til</span>
        </div>
      </div>

      <div className="user-menu glass-card">
        <div className="user-info">
          <User size={16} />
          <span>{user.name}</span>
        </div>
        <button className="logout-btn" onClick={onLogout} title="Chiqish">
          <LogOut size={18} />
        </button>
      </div>
    </div>
  </nav>
);

const LanguageCard = ({ lang, onClick, onDelete }) => (
  <motion.div 
    layout
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}
    className="lang-card glass-card"
    onClick={() => onClick(lang)}
  >
    <div className="lang-icon">{lang.icon || '📚'}</div>
    <div className="lang-info">
      <h3>{lang.name}</h3>
      <p>{lang.words.length} ta so'z jamg'arildi</p>
    </div>
    <button 
      className="delete-btn" 
      onClick={(e) => { e.stopPropagation(); onDelete(lang.id); }}
    >
      <Trash2 size={18} />
    </button>
  </motion.div>
);

// --- Main App ---

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('lingo-user');
    return saved ? JSON.parse(saved) : null;
  });

  const [languages, setLanguages] = useState(() => {
    const saved = localStorage.getItem('lingo-data');
    return saved ? JSON.parse(saved) : [];
  });
  const [view, setView] = useState('home'); 
  const [activeLang, setActiveLang] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddingLang, setIsAddingLang] = useState(false);
  const [newLangName, setNewLangName] = useState('');

  // Game state
  const [gameState, setGameState] = useState({
    isPlaying: false,
    questions: [],
    currentIndex: 0,
    score: 0,
    isFinished: false,
    feedback: null // { selectedOption: string, isCorrect: boolean }
  });

  useEffect(() => {
    localStorage.setItem('lingo-data', JSON.stringify(languages));
  }, [languages]);

  const speak = (text) => {
    const utterance = new SpeechSynthesisUtterance(text);
    // Try to find a matching language voice
    const voices = window.speechSynthesis.getVoices();
    utterance.voice = voices.find(v => v.lang.startsWith('en')) || voices[0];
    window.speechSynthesis.speak(utterance);
  };

  const addLanguage = () => {
    if (!newLangName.trim()) return;
    
    const langMap = {
      'ingliz': '🇺🇸',
      'english': '🇺🇸',
      'rus': '🇷🇺',
      'russian': '🇷🇺',
      'uzbek': '🇺🇿',
      'o\'zbek': '🇺🇿',
      'nemis': '🇩🇪',
      'german': '🇩🇪',
      'fransuz': '🇫🇷',
      'french': '🇫🇷',
      'ispan': '🇪🇸',
      'spanish': '🇪🇸',
      'turk': '🇹🇷',
      'turkish': '🇹🇷',
      'yapon': '🇯🇵',
      'japanese': '🇯🇵',
      'koreys': '🇰🇷',
      'korean': '🇰🇷'
    };

    const nameLower = newLangName.toLowerCase();
    let selectedIcon = '📚';
    
    for (const [key, value] of Object.entries(langMap)) {
      if (nameLower.includes(key)) {
        selectedIcon = value;
        break;
      }
    }

    const newLang = {
      id: Date.now().toString(),
      name: newLangName,
      icon: selectedIcon,
      words: []
    };
    setLanguages([...languages, newLang]);
    setNewLangName('');
    setIsAddingLang(false);
  };

  const deleteLanguage = (id) => {
    if (window.confirm('Haqiqatdan ham bu tilni o\'chirmoqchimisiz?')) {
      setLanguages(languages.filter(l => l.id !== id));
    }
  };

  const addWord = (word, translation) => {
    if (!word.trim() || !translation.trim()) return;
    const updated = languages.map(lang => {
      if (lang.id === activeLang.id) {
        return {
          ...lang,
          words: [{ id: Date.now().toString(), word, translation }, ...lang.words]
        };
      }
      return lang;
    });
    setLanguages(updated);
    setActiveLang(updated.find(l => l.id === activeLang.id));
  };

  const deleteWord = (wordId) => {
    const updated = languages.map(lang => {
      if (lang.id === activeLang.id) {
        return {
          ...lang,
          words: lang.words.filter(w => w.id !== wordId)
        };
      }
      return lang;
    });
    setLanguages(updated);
    setActiveLang(updated.find(l => l.id === activeLang.id));
  };

  const startQuiz = () => {
    if (activeLang.words.length < 4) {
      alert('O\'yin boshlash uchun kamida 4 ta so\'z bo\'lishi kerak!');
      return;
    }
    
    const quizWords = [...activeLang.words].sort(() => 0.5 - Math.random()).slice(0, 10);
    setGameState({
      currentIndex: 0,
      score: 0,
      questions: quizWords.map(w => {
        const options = [w.translation];
        const allTranslations = activeLang.words.map(aw => aw.translation);
        while (options.length < 4) {
          const randomTrans = allTranslations[Math.floor(Math.random() * allTranslations.length)];
          if (!options.includes(randomTrans)) options.push(randomTrans);
        }
        return {
          ...w,
          correct: w.translation,
          options: options.sort(() => 0.5 - Math.random())
        };
      }),
      isFinished: false,
      feedback: null
    });
    setView('game');
  };

  const handleAnswer = (selected) => {
    if (gameState.feedback) return; // Prevent multiple clicks

    const correct = gameState.questions[gameState.currentIndex].correct;
    const isCorrect = selected === correct;
    
    setGameState(prev => ({
      ...prev,
      feedback: { selectedOption: selected, isCorrect }
    }));

    setTimeout(() => {
      setGameState(prev => {
        const nextIndex = prev.currentIndex + 1;
        const newScore = isCorrect ? prev.score + 1 : prev.score;
        
        if (nextIndex >= prev.questions.length) {
          if (newScore === prev.questions.length) confetti();
          return { ...prev, score: newScore, isFinished: true, feedback: null };
        }
        
        return { ...prev, currentIndex: nextIndex, score: newScore, feedback: null };
      });
    }, 800);
  };

  const totalWords = languages.reduce((acc, l) => acc + l.words.length, 0);

  const handleLogin = (name) => {
    const newUser = { name, id: Date.now().toString() };
    setUser(newUser);
    localStorage.setItem('lingo-user', JSON.stringify(newUser));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('lingo-user');
    setView('home');
  };

  if (!user) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      <Navbar 
        onHome={() => setView('home')} 
        stats={{ totalWords, languagesCount: languages.length }} 
        user={user}
        onLogout={handleLogout}
      />
      
      <main className="container">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div 
              key="home"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <header className="home-header">
                <div className="hero-text">
                  <h1>Salom! Qaysi tilni o'rganamiz?</h1>
                  <p>Lug'atingizni yarating va o'yinlar orqali bilimingizni mustahkamlang.</p>
                </div>
              </header>

              <AnimatePresence>
                {isAddingLang && (
                  <motion.div 
                    className="modal-overlay"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsAddingLang(false)}
                  >
                    <motion.div className="add-lang-modal glass-card" initial={{ y: 50 }} animate={{ y: 0 }} onClick={e => e.stopPropagation()}>
                      <h2>Yangi til</h2>
                      <input 
                        autoFocus
                        placeholder="Til nomi (masalan: English)" 
                        value={newLangName}
                        onChange={(e) => setNewLangName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addLanguage()}
                      />
                      <div className="form-actions">
                        <button className="btn-secondary" onClick={() => setIsAddingLang(false)}>Bekor qilish</button>
                        <button className="btn-primary" onClick={addLanguage}>Yaratish</button>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="lang-grid">
                {languages.map(lang => (
                  <LanguageCard 
                    key={lang.id} 
                    lang={lang} 
                    onClick={(l) => { setActiveLang(l); setView('detail'); }}
                    onDelete={deleteLanguage}
                  />
                ))}
              </div>
              
              {languages.length === 0 && !isAddingLang && (
                <div className="empty-state">
                  <div className="empty-icon-wrapper">
                    <Globe size={64} className="float-anim" />
                  </div>
                  <h3>Hali tillar qo'shilmagan</h3>
                  <p>Bilim olishni bugundan boshlang!</p>
                </div>
              )}

              <motion.button 
                className="btn-primary fab-btn" 
                onClick={() => setIsAddingLang(true)}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
              >
                <Plus size={32} />
              </motion.button>
            </motion.div>
          )}

          {view === 'detail' && activeLang && (
            <motion.div 
              key="detail"
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -100 }}
              className="detail-view"
            >
              <div className="detail-header-container glass-card">
                <div className="detail-header-top">
                  <button className="back-btn" onClick={() => setView('home')}>
                    <ArrowLeft size={24} />
                  </button>
                  <div className="title-group">
                    <span className="lang-emoji">{activeLang.icon}</span>
                    <h2>{activeLang.name}</h2>
                  </div>
                  <motion.button 
                    className="btn-game" 
                    disabled={activeLang.words.length < 4}
                    onClick={startQuiz}
                    whileHover={activeLang.words.length >= 4 ? { scale: 1.05 } : {}}
                  >
                    <Play size={20} fill="currentColor" /> Mashqni boshlash
                  </motion.button>
                </div>
                
                <div className="word-stats">
                  <div className="word-stat-box">
                    <strong>{activeLang.words.length}</strong>
                    <span>jami so'zlar</span>
                  </div>
                  <div className="word-stat-box">
                    <strong>{Math.floor(activeLang.words.length / 10)}</strong>
                    <span>daraja</span>
                  </div>
                </div>
              </div>

              <div className="word-controls">
                <div className="search-bar glass-card">
                  <Search size={18} className="search-icon" />
                  <input 
                    placeholder="So'zlarni qidirish..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <AddWordForm onAdd={addWord} />
              </div>

              <div className="word-list">
                <AnimatePresence>
                  {activeLang.words
                    .filter(w => w.word.toLowerCase().includes(searchTerm.toLowerCase()) || w.translation.toLowerCase().includes(searchTerm.toLowerCase()))
                    .map(word => (
                      <motion.div 
                        key={word.id} 
                        layout
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="word-item glass-card"
                      >
                        <div className="word-content">
                          <div className="word-main">
                            <span className="original">{word.word}</span>
                            <button className="speak-btn" onClick={() => speak(word.word)}>
                              <Volume2 size={16} />
                            </button>
                          </div>
                          <span className="arrow">→</span>
                          <span className="translation">{word.translation}</span>
                        </div>
                        <button className="delete-btn-small" onClick={() => deleteWord(word.id)}>
                          <Trash2 size={16} />
                        </button>
                      </motion.div>
                    ))}
                </AnimatePresence>
                {activeLang.words.length === 0 && (
                  <div className="empty-words">
                    <Book size={48} opacity={0.3} />
                    <p>Bu tilga hali so'zlar qo'shilmagan.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {view === 'game' && gameState && (
            <motion.div 
              key="game"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.1, opacity: 0 }}
              className="game-view"
            >
              {!gameState.isFinished ? (
                <div className="quiz-container glass-card">
                  <div className="quiz-progress">
                    <motion.div 
                      className="progress-bar" 
                      initial={{ width: 0 }}
                      animate={{ width: `${(gameState.currentIndex / gameState.questions.length) * 100}%` }}
                    />
                  </div>
                  <div className="quiz-header">
                    <div className="quiz-info">
                      <span className="q-count">SAVOL <b>{gameState.currentIndex + 1}</b> / {gameState.questions.length}</span>
                    </div>
                    <div className="quiz-score">
                      <Trophy size={16} />
                      <span>{gameState.score} ball</span>
                    </div>
                  </div>
                  <motion.div 
                    key={gameState.currentIndex}
                    initial={{ x: 50, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="question-box"
                  >
                    <div className="question-word-row">
                      <h3>{gameState.questions[gameState.currentIndex].word}</h3>
                      <button className="speak-btn-inline" onClick={() => speak(gameState.questions[gameState.currentIndex].word)}>
                        <Volume2 size={24} />
                      </button>
                    </div>
                    <p>To'g'ri tarjimani tanlang:</p>
                  </motion.div>
                  <div className="options-grid">
                    {gameState.questions[gameState.currentIndex].options.map((opt, i) => {
                      const isSelected = gameState.feedback?.selectedOption === opt;
                      const isCorrect = gameState.feedback?.isCorrect;
                      const buttonClass = `btn-secondary option-btn ${
                        isSelected ? (isCorrect ? 'correct' : 'wrong') : ''
                      }`;
                      
                      return (
                        <motion.button 
                          key={i}
                          className={buttonClass}
                          onClick={() => handleAnswer(opt)}
                          whileHover={!gameState.feedback ? { scale: 1.02, backgroundColor: 'rgba(255,255,255,0.1)' } : {}}
                          whileTap={!gameState.feedback ? { scale: 0.98 } : {}}
                        >
                          {opt}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <motion.div 
                  className="result-card glass-card"
                  initial={{ y: 50 }}
                  animate={{ y: 0 }}
                >
                  <div className="result-icon">
                    <Trophy size={80} color="#fbbf24" />
                  </div>
                  <h2>Ajoyib natija!</h2>
                  <p className="final-score">Siz <b>{gameState.questions.length}</b> tadan <b>{gameState.score}</b> tasiga to'g'ri javob berdingiz.</p>
                  <div className="score-ring">
                    <svg viewBox="0 0 36 36" className="circular-chart">
                      <path className="circle-bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                      <motion.path 
                        className="circle" 
                        strokeDasharray={`${(gameState.score / gameState.questions.length) * 100}, 100`}
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                      />
                      <text x="18" y="20.35" className="percentage">{(gameState.score / gameState.questions.length * 100).toFixed(0)}%</text>
                    </svg>
                  </div>
                  <div className="result-actions">
                    <button className="btn-primary" onClick={startQuiz}>Yana urinish</button>
                    <button className="btn-secondary" onClick={() => setView('detail')}>Lug'atga qaytish</button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

const AddWordForm = ({ onAdd }) => {
  const [word, setWord] = useState('');
  const [trans, setTrans] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onAdd(word, trans);
    setWord('');
    setTrans('');
  };

  return (
    <form className="add-word-form glass-card" onSubmit={handleSubmit}>
      <input placeholder="So'z" value={word} onChange={e => setWord(e.target.value)} required />
      <input placeholder="Tarjimasi" value={trans} onChange={e => setTrans(e.target.value)} required />
      <motion.button 
        type="submit" 
        className="btn-primary add-btn-circle"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <Plus size={20} />
      </motion.button>
    </form>
  );
};

const LoginView = ({ onLogin }) => {
  const [name, setName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) onLogin(name);
  };

  return (
    <div className="login-container">
      <motion.div 
        className="login-card glass-card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="login-header">
          <div className="login-logo-orb">
            <Globe size={40} color="white" />
          </div>
          <h1>LingoMaster</h1>
          <p>Til o'rganishni hozir boshlang</p>
        </div>
        
        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            <User className="input-icon" size={20} />
            <input 
              type="text" 
              placeholder="Ismingizni kiriting" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="input-group">
            <Lock className="input-icon" size={20} />
            <input 
              type="password" 
              placeholder="Parol (ixtiyoriy)" 
            />
          </div>
          <motion.button 
            type="submit" 
            className="btn-primary login-btn"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Kirish
          </motion.button>
        </form>
        
        <div className="login-footer">
          <p>Hisobingiz yo'qmi? <span>Ro'yxatdan o'ting</span></p>
        </div>
      </motion.div>
    </div>
  );
};

export default App;

