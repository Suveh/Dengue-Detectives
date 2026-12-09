// Picks the data store: Firebase when the project is configured in .env.local, otherwise demo mode.
import { localStore } from './local.js'

const env = import.meta.env
export const firebaseConfig = env.VITE_FIREBASE_PROJECT_ID
  ? {
      apiKey: env.VITE_FIREBASE_API_KEY,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: env.VITE_FIREBASE_PROJECT_ID,
      appId: env.VITE_FIREBASE_APP_ID,
    }
  : null

export async function getStore() {
  if (!firebaseConfig) return localStore
  // Loaded only when needed, so the demo build stays small.
  const { createFirebaseStore } = await import('./firebase.js')
  return createFirebaseStore(firebaseConfig)
}
