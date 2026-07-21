import React, { createContext, useContext, useState, useEffect } from 'react';
import { isFirebaseConnected, auth, db, firebaseService, mockAuth, mockDb } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

const AppContext = createContext();

export const AppContextProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => localStorage.getItem('dsa_paglu_theme') || 'dark');
  const [currentView, setCurrentView] = useState('home');
  const [selectedSolutionId, setSelectedSolutionId] = useState(null);
  const [viewedUsername, setViewedUsername] = useState(null);
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("dsa_paglu_session");
      return saved ? JSON.parse(saved) : null;
    } catch(e) {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  // Modals
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => setIsAuthModalOpen(false);

  const openUploadModal = () => setIsUploadModalOpen(true);
  const closeUploadModal = () => setIsUploadModalOpen(false);

  const toggleTheme = () => {
    setTheme(prevTheme => {
      const nextTheme = prevTheme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', nextTheme);
      localStorage.setItem('dsa_paglu_theme', nextTheme);
      return nextTheme;
    });
  };

  const viewUserProfile = (username) => {
    setViewedUsername(username);
    setCurrentView('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  // Real-time Data lists
  const [questions, setQuestions] = useState([]);
  const [solutions, setSolutions] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);

  // Theme Sync
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dsa_paglu_theme', theme);
  }, [theme]);

  // Auth Synchronization with Cloud Firebase Auth & Firestore
  useEffect(() => {
    let unsubscribe = () => {};

    if (isFirebaseConnected && auth) {
      unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
        if (fbUser) {
          try {
            const userDocRef = doc(db, 'users', fbUser.uid);
            const docSnap = await getDoc(userDocRef);
            let profile;
            if (docSnap.exists()) {
              profile = docSnap.data();
              profile.emailVerified = fbUser.emailVerified;
            } else {
              profile = {
                id: fbUser.uid,
                uid: fbUser.uid,
                email: fbUser.email,
                username: fbUser.email?.split('@')[0] || 'voyager',
                fullName: fbUser.displayName || 'Stellar Engineer',
                bio: 'Solving algorithms on DSA Paglu! 🚀',
                college: '',
                location: '',
                portfolioLinks: { github: '', linkedin: '', leetcode: '', codeforces: '', portfolio: '' },
                avatar: fbUser.photoURL || '👨‍🚀',
                banner: 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=1200&auto=format&fit=crop&q=80',
                streakCurrent: 0,
                streakLongest: 0,
                xp: 100,
                level: 1,
                totalSolved: 0,
                difficultyStats: { easy: 0, medium: 0, hard: 0 },
                emailVerified: fbUser.emailVerified
              };
            }
            setUser(profile);
            localStorage.setItem("dsa_paglu_session", JSON.stringify(profile));
          } catch (e) {
            console.warn("Auth sync fallback:", e);
            const saved = localStorage.getItem("dsa_paglu_session");
            if (saved) setUser(JSON.parse(saved));
          }
        } else {
          setUser(null);
        }
        setLoading(false);
      });
    } else {
      unsubscribe = mockAuth.onAuthStateChanged((u) => {
        setUser(u);
        setLoading(false);
      });
    }

    return () => unsubscribe();
  }, []);

  // Fetch Collections from Firebase Firestore & sync local state
  const refreshData = async () => {
    try {
      const [qList, sList, uList] = await Promise.all([
        firebaseService.fetchQuestions(),
        firebaseService.fetchSolutions(),
        firebaseService.fetchUsers()
      ]);
      setQuestions(qList);
      setSolutions(sList);
      setLeaderboard(uList.sort((a,b) => (b.xp || 0) - (a.xp || 0)));
      
      if (user) {
        setNotifications(mockDb.getNotifications(user.id));
      }
    } catch (e) {
      console.warn("Refresh data fallback:", e);
      setQuestions(mockDb.getQuestions());
      setSolutions(mockDb.getSolutions());
      setLeaderboard(mockDb.getUsers().sort((a,b) => b.xp - a.xp));
    }
  };

  useEffect(() => {
    refreshData();
  }, [user]);

  // Auth Operations
  const signup = async (email, password, username, fullName) => {
    setLoading(true);
    try {
      const u = await firebaseService.signUpWithEmail(email, password, username, fullName);
      setUser(u);
      setCurrentView('dashboard');
      return u;
    } catch (e) {
      console.error("Signup failed:", e);
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const u = await firebaseService.loginWithEmail(email, password);
      setUser(u);
      setCurrentView('dashboard');
      return u;
    } catch (e) {
      console.error("Login failed:", e);
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const u = await firebaseService.loginWithGooglePopup();
      setUser(u);
      setCurrentView('dashboard');
      return u;
    } catch (e) {
      console.error("Google Login failed:", e);
      throw e;
    } finally {
      setLoading(false);
    }
  };

  const resendVerification = async () => {
    try {
      await firebaseService.resendEmailVerification();
      alert("✉️ Verification link sent to your email address!");
    } catch (e) {
      alert("Verification email request failed: " + e.message);
    }
  };

  const resetPassword = async (email) => {
    await firebaseService.sendPasswordReset(email);
  };

  const logout = async () => {
    setLoading(true);
    await firebaseService.signOutUser();
    setUser(null);
    setCurrentView('home');
    setLoading(false);
  };

  // Solution Upload Operation to Cloud Firestore
  const uploadSolution = async (qData, solData) => {
    if (!user) {
      setIsAuthModalOpen(true);
      throw new Error("Please connect your orbit profile to log solutions.");
    }
    
    const record = await firebaseService.saveSolutionToFirestore(qData, solData, user);

    // Refresh user state
    const updatedUsers = await firebaseService.fetchUsers();
    const updatedUser = updatedUsers.find(u => u.id === user.id || u.username === user.username);
    if (updatedUser) {
      setUser(updatedUser);
      localStorage.setItem("dsa_paglu_session", JSON.stringify(updatedUser));
    }

    await refreshData();
    return record;
  };

  const updateProfile = async (profileData) => {
    if (!user) return;
    const updatedUser = await firebaseService.updateUserProfileDoc(user.id, profileData);
    if (updatedUser) {
      setUser(updatedUser);
      localStorage.setItem("dsa_paglu_session", JSON.stringify(updatedUser));
      await refreshData();
    }
  };

  const markNotificationsRead = () => {
    if (!user) return;
    mockDb.markNotificationsAsRead(user.id);
    refreshData();
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        currentView,
        setCurrentView,
        selectedSolutionId,
        setSelectedSolutionId,
        viewedUsername,
        setViewedUsername,
        viewUserProfile,
        isMobile,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        isUploadModalOpen,
        openUploadModal,
        closeUploadModal,
        user,
        loading,
        signup,
        login,
        loginWithGoogle,
        resendVerification,
        resetPassword,
        logout,
        questions,
        solutions,
        leaderboard,
        notifications,
        achievements,
        bookmarks,
        uploadSolution,
        updateProfile,
        markNotificationsRead,
        refreshData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);
