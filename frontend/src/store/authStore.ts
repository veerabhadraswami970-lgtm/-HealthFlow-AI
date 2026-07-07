import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  onAuthStateChanged,
  User as FirebaseUser,
  updateProfile,
} from 'firebase/auth'
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore'
import { auth, db } from '@/lib/firebase'
import { UserProfile, UserRole } from '@/types'

interface AuthState {
  user: FirebaseUser | null
  profile: UserProfile | null
  loading: boolean
  initialized: boolean
  error: string | null

  // Actions
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, displayName: string, role: UserRole) => Promise<void>
  logout: () => Promise<void>
  resetPassword: (email: string) => Promise<void>
  resendVerification: () => Promise<void>
  refreshProfile: () => Promise<void>
  clearError: () => void
  setProfile: (profile: UserProfile) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      profile: null,
      loading: false,
      initialized: false,
      error: null,

      login: async (email, password) => {
        set({ loading: true, error: null })
        if (import.meta.env.VITE_FIREBASE_API_KEY === 'your-firebase-api-key') {
          await new Promise((resolve) => setTimeout(resolve, 800))
          const role = email.includes('admin')
            ? 'admin'
            : email.includes('doctor')
            ? 'doctor'
            : 'patient'
          const dummyUser = {
            uid: `mock-uid-${role}`,
            email: email,
            displayName: email.split('@')[0],
            emailVerified: true,
            getIdToken: async () => `mock-id-token-${role}`,
          } as unknown as FirebaseUser
          const dummyProfile = {
            uid: `mock-uid-${role}`,
            email: email,
            displayName: email.split('@')[0],
            role,
            emailVerified: true,
          } as UserProfile
          set({ user: dummyUser, profile: dummyProfile, loading: false })
          return
        }
        try {
          const credential = await signInWithEmailAndPassword(auth, email, password)
          const profile = await fetchUserProfile(credential.user.uid)
          set({ user: credential.user, profile, loading: false })
        } catch (error: unknown) {
          const msg = getFirebaseErrorMessage(error)
          set({ error: msg, loading: false })
          throw new Error(msg)
        }
      },

      register: async (email, password, displayName, role) => {
        set({ loading: true, error: null })
        if (import.meta.env.VITE_FIREBASE_API_KEY === 'your-firebase-api-key') {
          await new Promise((resolve) => setTimeout(resolve, 800))
          const dummyUser = {
            uid: `mock-uid-${role}`,
            email: email,
            displayName,
            emailVerified: true,
            getIdToken: async () => `mock-id-token-${role}`,
          } as unknown as FirebaseUser
          const dummyProfile = {
            uid: `mock-uid-${role}`,
            email: email,
            displayName,
            role,
            emailVerified: true,
          } as UserProfile
          set({ user: dummyUser, profile: dummyProfile, loading: false })
          return
        }
        try {
          const credential = await createUserWithEmailAndPassword(auth, email, password)
          const { user } = credential

          await updateProfile(user, { displayName })
          await sendEmailVerification(user)

          const profile: UserProfile = {
            uid: user.uid,
            email: user.email!,
            displayName,
            role,
            emailVerified: false,
            createdAt: new Date().toISOString(),
          }

          await setDoc(doc(db, 'users', user.uid), {
            ...profile,
            createdAt: serverTimestamp(),
          })

          // Also create patient record if role is patient
          if (role === 'patient') {
            await setDoc(doc(db, 'patients', user.uid), {
              userId: user.uid,
              name: displayName,
              email: user.email,
              createdAt: serverTimestamp(),
            })
          }

          set({ user, profile, loading: false })
        } catch (error: unknown) {
          const msg = getFirebaseErrorMessage(error)
          set({ error: msg, loading: false })
          throw new Error(msg)
        }
      },

      logout: async () => {
        if (import.meta.env.VITE_FIREBASE_API_KEY === 'your-firebase-api-key') {
          set({ user: null, profile: null, error: null })
          return
        }
        await signOut(auth)
        set({ user: null, profile: null, error: null })
      },

      resetPassword: async (email) => {
        set({ loading: true, error: null })
        try {
          await sendPasswordResetEmail(auth, email)
          set({ loading: false })
        } catch (error: unknown) {
          const msg = getFirebaseErrorMessage(error)
          set({ error: msg, loading: false })
          throw new Error(msg)
        }
      },

      resendVerification: async () => {
        const user = get().user
        if (user) {
          await sendEmailVerification(user)
        }
      },

      refreshProfile: async () => {
        const user = get().user
        if (user) {
          const profile = await fetchUserProfile(user.uid)
          set({ profile })
        }
      },

      clearError: () => set({ error: null }),
      setProfile: (profile) => set({ profile }),
    }),
    {
      name: 'healthflow-auth',
      partialize: (state) => ({ profile: state.profile }),
    }
  )
)

// ── Firebase Auth Observer ──────────────────────────────────────
export function initAuthObserver() {
  if (import.meta.env.VITE_FIREBASE_API_KEY === 'your-firebase-api-key') {
    const profileStr = localStorage.getItem('healthflow-auth')
    let profile = null
    try {
      if (profileStr) {
        const parsed = JSON.parse(profileStr)
        profile = parsed.state?.profile || null
      }
    } catch (e) {}

    if (profile) {
      const dummyUser = {
        uid: profile.uid,
        email: profile.email,
        displayName: profile.displayName,
        emailVerified: true,
        getIdToken: async () => `mock-id-token-${profile.role}`,
      } as unknown as FirebaseUser
      useAuthStore.setState({ user: dummyUser, profile, initialized: true, loading: false })
    } else {
      useAuthStore.setState({ user: null, profile: null, initialized: true, loading: false })
    }
    return () => {}
  }

  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      const profile = await fetchUserProfile(user.uid)
      useAuthStore.setState({ user, profile, initialized: true, loading: false })
    } else {
      useAuthStore.setState({ user: null, profile: null, initialized: true, loading: false })
    }
  })
}

// ── Helpers ─────────────────────────────────────────────────────
async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const docSnap = await getDoc(doc(db, 'users', uid))
    if (docSnap.exists()) {
      return { uid, ...docSnap.data() } as UserProfile
    }
    return null
  } catch {
    return null
  }
}

function getFirebaseErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const code = (error as { code?: string }).code || ''
    const messages: Record<string, string> = {
      'auth/user-not-found': 'No account found with this email.',
      'auth/wrong-password': 'Incorrect password. Please try again.',
      'auth/email-already-in-use': 'An account with this email already exists.',
      'auth/weak-password': 'Password must be at least 6 characters.',
      'auth/invalid-email': 'Please enter a valid email address.',
      'auth/too-many-requests': 'Too many attempts. Please try again later.',
      'auth/network-request-failed': 'Network error. Check your connection.',
      'auth/invalid-credential': 'Invalid email or password.',
    }
    return messages[code] || error.message
  }
  return 'An unexpected error occurred.'
}
