import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendEmailVerification, 
  sendPasswordResetEmail, 
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  increment 
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// ----------------------------------------------------
// 1. Firebase Project Configuration
// ----------------------------------------------------
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyCDcb4lylnFMT3Ze6jGwwqM_jmqsM46LaA",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "dsa-paglu.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "dsa-paglu",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "dsa-paglu.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "239027823186",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:239027823186:web:d909b683446bac770b758b",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-6M0GW970BP"
};

let app, auth, db, storage;
let googleProvider;
let isFirebaseConnected = false;

try {
  app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
  googleProvider = new GoogleAuthProvider();
  isFirebaseConnected = true;
  console.log("🔥 DSA Paglu: Cloud Firebase Service Connected!");
} catch (error) {
  console.error("⚠️ Firebase Connection Notice:", error);
  isFirebaseConnected = false;
}

// ----------------------------------------------------
// 2. Cloud Firestore & Auth Service API
// ----------------------------------------------------
export const firebaseService = {
  // Sign up with Email & Password + Send Email Verification Link
  signUpWithEmail: async (email, password, username, fullName) => {
    if (!isFirebaseConnected) return mockAuth.signup(email, password, username, fullName);
    
    // 1. Create Auth User
    const res = await createUserWithEmailAndPassword(auth, email, password);
    const fbUser = res.user;

    // 2. Send Email Verification Link
    try {
      await sendEmailVerification(fbUser);
      console.log("✉️ Email verification sent to:", email);
    } catch (e) {
      console.warn("Could not send email verification immediately:", e);
    }

    // 3. Create User Document in Firestore `users` collection
    const userDocRef = doc(db, 'users', fbUser.uid);
    const newUserProfile = {
      id: fbUser.uid,
      uid: fbUser.uid,
      email: email,
      username: (username || email.split('@')[0]).toLowerCase().trim(),
      fullName: fullName || 'Stellar Engineer',
      bio: 'Solving algorithms and documenting daily consistency on DSA Paglu! 🚀',
      college: 'Computer Science Institute',
      location: 'Earth Orbit',
      portfolioLinks: { github: '', linkedin: '', leetcode: '', codeforces: '', portfolio: '' },
      avatar: '👨‍🚀',
      banner: 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=1200&auto=format&fit=crop&q=80',
      streakCurrent: 0,
      streakLongest: 0,
      xp: 100,
      level: 1,
      totalSolved: 0,
      difficultyStats: { easy: 0, medium: 0, hard: 0 },
      emailVerified: fbUser.emailVerified || false,
      privacy: 'Public',
      createdDate: new Date().toISOString()
    };

    await setDoc(userDocRef, newUserProfile, { merge: true });
    
    // Backup to localStorage session
    localStorage.setItem("dsa_paglu_session", JSON.stringify(newUserProfile));
    return newUserProfile;
  },

  // Login with Email & Password
  loginWithEmail: async (email, password) => {
    if (!isFirebaseConnected) return mockAuth.login(email, password);

    const res = await signInWithEmailAndPassword(auth, email, password);
    const fbUser = res.user;

    // Fetch user profile from Firestore `users` collection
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
        email: email,
        username: email.split('@')[0],
        fullName: fbUser.displayName || 'Stellar Engineer',
        bio: 'Solving algorithms on DSA Paglu! 🚀',
        college: '',
        location: '',
        portfolioLinks: { github: '', linkedin: '', leetcode: '', codeforces: '', portfolio: '' },
        avatar: '👨‍🚀',
        banner: 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=1200&auto=format&fit=crop&q=80',
        streakCurrent: 0,
        streakLongest: 0,
        xp: 100,
        level: 1,
        totalSolved: 0,
        difficultyStats: { easy: 0, medium: 0, hard: 0 },
        createdDate: new Date().toISOString()
      };
      await setDoc(userDocRef, profile, { merge: true });
    }

    localStorage.setItem("dsa_paglu_session", JSON.stringify(profile));
    return profile;
  },

  // Login with Google Popup
  loginWithGooglePopup: async () => {
    if (!isFirebaseConnected) return mockAuth.loginWithGoogle();

    const res = await signInWithPopup(auth, googleProvider);
    const fbUser = res.user;

    const userDocRef = doc(db, 'users', fbUser.uid);
    const docSnap = await getDoc(userDocRef);

    let profile;
    if (docSnap.exists()) {
      profile = docSnap.data();
    } else {
      profile = {
        id: fbUser.uid,
        uid: fbUser.uid,
        email: fbUser.email,
        username: fbUser.email.split('@')[0],
        fullName: fbUser.displayName || 'Stellar Engineer',
        bio: 'Documenting my coding journey on DSA Paglu! 🚀',
        college: '',
        location: '',
        portfolioLinks: { github: '', linkedin: '', leetcode: '', codeforces: '', portfolio: '' },
        avatar: fbUser.photoURL || '🚀',
        banner: 'https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=1200&auto=format&fit=crop&q=80',
        streakCurrent: 0,
        streakLongest: 0,
        xp: 100,
        level: 1,
        totalSolved: 0,
        difficultyStats: { easy: 0, medium: 0, hard: 0 },
        createdDate: new Date().toISOString()
      };
      await setDoc(userDocRef, profile, { merge: true });
    }

    localStorage.setItem("dsa_paglu_session", JSON.stringify(profile));
    return profile;
  },

  // Resend Email Verification
  resendEmailVerification: async () => {
    if (auth?.currentUser) {
      await sendEmailVerification(auth.currentUser);
      return true;
    }
    return false;
  },

  // Password Reset Email
  sendPasswordReset: async (email) => {
    if (isFirebaseConnected && auth) {
      await sendPasswordResetEmail(auth, email);
      return true;
    }
    alert(`Password reset instructions sent to ${email}`);
    return true;
  },

  // Logout
  signOutUser: async () => {
    if (isFirebaseConnected && auth) {
      await signOut(auth);
    }
    localStorage.removeItem("dsa_paglu_session");
    return true;
  },

  // Update Profile document in Firestore
  updateUserProfileDoc: async (userId, updatedFields) => {
    if (isFirebaseConnected && db) {
      try {
        const userDocRef = doc(db, 'users', userId);
        await setDoc(userDocRef, updatedFields, { merge: true });
      } catch (e) {
        console.warn("Firestore profile update fallback:", e);
      }
    }
    return mockDb.updateUserProfile(userId, updatedFields);
  },

  // Add Question with Deduplication in Firestore `questions` collection
  saveQuestionToFirestore: async (qData) => {
    if (!isFirebaseConnected || !db) return mockDb.addQuestion(qData);

    try {
      const qCol = collection(db, 'questions');
      const qQuery = query(qCol, where('title', '==', qData.title));
      const querySnap = await getDocs(qQuery);

      if (!querySnap.empty) {
        const existingDoc = querySnap.docs[0];
        const existingData = existingDoc.data();
        await updateDoc(doc(db, 'questions', existingDoc.id), {
          solvedCount: increment(1)
        });
        return { id: existingDoc.id, ...existingData, solvedCount: (existingData.solvedCount || 1) + 1 };
      } else {
        const newQ = {
          ...qData,
          solvedCount: 1,
          createdDate: new Date().toISOString()
        };
        const docRef = await addDoc(qCol, newQ);
        return { id: docRef.id, ...newQ };
      }
    } catch (e) {
      console.warn("Firestore Question save fallback:", e);
      return mockDb.addQuestion(qData);
    }
  },

  // Save Solution to Firestore `solutions` collection & update User stats
  saveSolutionToFirestore: async (qData, solData, user) => {
    // 1. Deduplicate & save Question
    const question = await firebaseService.saveQuestionToFirestore(qData);

    const solutionRecord = {
      questionId: question.id,
      questionTitle: question.title,
      userId: user.id,
      username: user.username,
      avatar: user.avatar,
      code: solData.code,
      difficulty: solData.difficulty,
      programmingLanguage: solData.programmingLanguage || 'C++',
      timeTaken: solData.timeTaken || 15,
      attempts: solData.attempts || 1,
      timeComplexity: solData.timeComplexity || 'O(N)',
      spaceComplexity: solData.spaceComplexity || 'O(1)',
      approach: solData.approach || '',
      notes: solData.notes || '',
      visibility: solData.visibility || 'Public',
      likes: 0,
      createdDate: new Date().toISOString()
    };

    if (isFirebaseConnected && db) {
      try {
        const solCol = collection(db, 'solutions');
        const solDocRef = await addDoc(solCol, solutionRecord);
        solutionRecord.id = solDocRef.id;

        // Update User stats in Firestore `users/{user.id}`
        const userDocRef = doc(db, 'users', user.id);
        const newXp = (user.xp || 0) + 50;
        const newLevel = Math.floor(newXp / 300) + 1;
        const newStreak = (user.streakCurrent || 0) + 1;
        const newLongest = Math.max(newStreak, user.streakLongest || 0);

        const diffKey = `difficultyStats.${(solData.difficulty || 'Medium').toLowerCase()}`;

        await updateDoc(userDocRef, {
          totalSolved: increment(1),
          xp: newXp,
          level: newLevel,
          streakCurrent: newStreak,
          streakLongest: newLongest,
          [diffKey]: increment(1)
        });

      } catch (e) {
        console.warn("Firestore Solution save fallback:", e);
      }
    }

    // Always keep mock storage synced for local speed
    mockDb.addSolution({
      ...solutionRecord,
      id: solutionRecord.id || "sol_" + Date.now()
    });

    return solutionRecord;
  },

  // Fetch Questions from Firestore
  fetchQuestions: async () => {
    if (isFirebaseConnected && db) {
      try {
        const querySnap = await getDocs(collection(db, 'questions'));
        if (!querySnap.empty) {
          return querySnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }
      } catch (e) {
        console.warn("Firestore fetchQuestions fallback:", e);
      }
    }
    return mockDb.getQuestions();
  },

  // Fetch Solutions from Firestore
  fetchSolutions: async () => {
    if (isFirebaseConnected && db) {
      try {
        const querySnap = await getDocs(collection(db, 'solutions'));
        if (!querySnap.empty) {
          return querySnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }
      } catch (e) {
        console.warn("Firestore fetchSolutions fallback:", e);
      }
    }
    return mockDb.getSolutions();
  },

  // Fetch All Users for Leaderboard & Community
  fetchUsers: async () => {
    if (isFirebaseConnected && db) {
      try {
        const querySnap = await getDocs(collection(db, 'users'));
        if (!querySnap.empty) {
          return querySnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        }
      } catch (e) {
        console.warn("Firestore fetchUsers fallback:", e);
      }
    }
    return mockDb.getUsers();
  }
};

// ----------------------------------------------------
// 3. Local Data Store (Fallback & Offline Caching)
// ----------------------------------------------------
const MOCK_QUESTIONS = [
  { id: "q1", title: "Two Sum", url: "https://leetcode.com/problems/two-sum/", platform: "LeetCode", difficulty: "Easy", topic: "Arrays", addedBy: "Admin", createdDate: "2026-01-01T00:00:00.000Z", solvedCount: 154 },
  { id: "q2", title: "Reverse a Linked List", url: "https://leetcode.com/problems/reverse-linked-list/", platform: "LeetCode", difficulty: "Easy", topic: "Linked List", addedBy: "Admin", createdDate: "2026-01-02T00:00:00.000Z", solvedCount: 120 },
  { id: "q3", title: "Longest Substring Without Repeating Characters", url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/", platform: "LeetCode", difficulty: "Medium", topic: "Strings", addedBy: "Admin", createdDate: "2026-01-03T00:00:00.000Z", solvedCount: 95 },
  { id: "q4", title: "Edit Distance", url: "https://leetcode.com/problems/edit-distance/", platform: "LeetCode", difficulty: "Hard", topic: "Dynamic Programming", addedBy: "Admin", createdDate: "2026-01-04T00:00:00.000Z", solvedCount: 34 },
  { id: "q5", title: "Binary Tree Maximum Path Sum", url: "https://leetcode.com/problems/binary-tree-maximum-path-sum/", platform: "LeetCode", difficulty: "Hard", topic: "Trees", addedBy: "Admin", createdDate: "2026-01-05T00:00:00.000Z", solvedCount: 22 }
];

const MOCK_USERS = [
  {
    id: "user_paglu",
    username: "paglu_master",
    fullName: "Paglu Master",
    bio: "Floating in deep space. Solving algorithms at light speed. ✨",
    college: "Galactic Institute of Coding",
    location: "Nebula Sector 9",
    portfolioLinks: { github: "https://github.com", linkedin: "https://linkedin.com", leetcode: "https://leetcode.com", codeforces: "https://codeforces.com", portfolio: "https://paglu.dev" },
    avatar: "🪐",
    banner: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1200&auto=format&fit=crop&q=80",
    streakCurrent: 14,
    streakLongest: 28,
    xp: 2850,
    level: 9,
    totalSolved: 85,
    difficultyStats: { easy: 40, medium: 35, hard: 10 }
  }
];

if (!localStorage.getItem("dsa_paglu_questions")) {
  localStorage.setItem("dsa_paglu_questions", JSON.stringify(MOCK_QUESTIONS));
}
if (!localStorage.getItem("dsa_paglu_users")) {
  localStorage.setItem("dsa_paglu_users", JSON.stringify(MOCK_USERS));
}
if (!localStorage.getItem("dsa_paglu_solutions")) {
  localStorage.setItem("dsa_paglu_solutions", JSON.stringify([]));
}

const mockAuth = {
  currentUser: null,
  onAuthStateChanged: (callback) => {
    const savedUser = localStorage.getItem("dsa_paglu_session");
    if (savedUser) mockAuth.currentUser = JSON.parse(savedUser);
    else mockAuth.currentUser = null;
    callback(mockAuth.currentUser);
    return () => {};
  },
  signup: async (email, password, username, fullName) => {
    const users = JSON.parse(localStorage.getItem("dsa_paglu_users") || "[]");
    const newU = {
      id: "user_" + Date.now(),
      username: username || email.split("@")[0],
      fullName: fullName || "Cosmic Voyager",
      bio: "Just launched onto DSA Paglu! 🚀",
      college: "",
      location: "",
      portfolioLinks: { github: "", linkedin: "", leetcode: "", codeforces: "", portfolio: "" },
      avatar: "👨‍🚀",
      banner: "https://images.unsplash.com/photo-1506318137071-a8e063b4bec0?w=1200&auto=format&fit=crop&q=80",
      streakCurrent: 0,
      streakLongest: 0,
      xp: 100,
      level: 1,
      totalSolved: 0,
      difficultyStats: { easy: 0, medium: 0, hard: 0 }
    };
    users.push(newU);
    localStorage.setItem("dsa_paglu_users", JSON.stringify(users));
    localStorage.setItem("dsa_paglu_session", JSON.stringify(newU));
    return newU;
  },
  login: async (email, password) => {
    const users = JSON.parse(localStorage.getItem("dsa_paglu_users") || "[]");
    let user = users.find(u => u.username === email.split("@")[0] || u.email === email);
    if (!user) {
      user = await mockAuth.signup(email, password, email.split("@")[0], "Cosmic Voyager");
    }
    localStorage.setItem("dsa_paglu_session", JSON.stringify(user));
    return { user };
  },
  loginWithGoogle: async () => {
    const users = JSON.parse(localStorage.getItem("dsa_paglu_users") || "[]");
    let user = users[0];
    localStorage.setItem("dsa_paglu_session", JSON.stringify(user));
    return { user };
  },
  logout: async () => {
    localStorage.removeItem("dsa_paglu_session");
    return true;
  }
};

const mockDb = {
  getQuestions: () => JSON.parse(localStorage.getItem("dsa_paglu_questions") || "[]"),
  addQuestion: (qData) => {
    const questions = mockDb.getQuestions();
    const existing = questions.find(q => q.title.toLowerCase() === qData.title.toLowerCase() || q.url === qData.url);
    if (existing) {
      existing.solvedCount = (existing.solvedCount || 0) + 1;
      localStorage.setItem("dsa_paglu_questions", JSON.stringify(questions));
      return existing;
    }
    const newQ = { id: "q_" + Date.now(), ...qData, solvedCount: 1, createdDate: new Date().toISOString() };
    questions.push(newQ);
    localStorage.setItem("dsa_paglu_questions", JSON.stringify(questions));
    return newQ;
  },
  getSolutions: () => JSON.parse(localStorage.getItem("dsa_paglu_solutions") || "[]"),
  addSolution: (solData) => {
    const solutions = mockDb.getSolutions();
    const newSol = { id: solData.id || "sol_" + Date.now(), createdDate: new Date().toISOString(), likes: 0, ...solData };
    solutions.unshift(newSol);
    localStorage.setItem("dsa_paglu_solutions", JSON.stringify(solutions));

    const users = JSON.parse(localStorage.getItem("dsa_paglu_users") || "[]");
    const userIndex = users.findIndex(u => u.id === solData.userId || u.username === solData.username);
    if (userIndex !== -1) {
      const u = users[userIndex];
      u.totalSolved = (u.totalSolved || 0) + 1;
      u.streakCurrent = (u.streakCurrent || 0) + 1;
      u.streakLongest = Math.max(u.streakCurrent, u.streakLongest || 0);
      u.xp = (u.xp || 100) + 50;
      u.level = Math.floor(u.xp / 300) + 1;
      const diff = (solData.difficulty || 'Medium').toLowerCase();
      u.difficultyStats = u.difficultyStats || { easy: 0, medium: 0, hard: 0 };
      u.difficultyStats[diff] = (u.difficultyStats[diff] || 0) + 1;
      users[userIndex] = u;
      localStorage.setItem("dsa_paglu_users", JSON.stringify(users));
      localStorage.setItem("dsa_paglu_session", JSON.stringify(u));
    }
    return newSol;
  },
  getUsers: () => JSON.parse(localStorage.getItem("dsa_paglu_users") || "[]"),
  updateUserProfile: (userId, updatedFields) => {
    const users = mockDb.getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index] = { ...users[index], ...updatedFields };
      localStorage.setItem("dsa_paglu_users", JSON.stringify(users));
      localStorage.setItem("dsa_paglu_session", JSON.stringify(users[index]));
      return users[index];
    }
    return null;
  },
  getNotifications: (userId) => JSON.parse(localStorage.getItem("dsa_paglu_notifications") || "[]"),
  getUserAchievements: () => [],
  getBookmarks: () => []
};

export {
  app,
  auth,
  db,
  storage,
  isFirebaseConnected,
  mockAuth,
  mockDb
};
