import { initializeApp } from 'firebase/app'
import { collection, doc, getDoc, getDocs, getFirestore, query, where } from 'firebase/firestore'
import { getAuth } from 'firebase/auth'
import firebaseConfig from './firebaseConfig.js'

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
export const auth = getAuth(app)

export async function loadSessions(uid) {
  const q = query(collection(db, 'sessions'), where('userId', '==', uid))
  const snapshot = await getDocs(q)
  const rows = snapshot.docs.map((sessionDoc) => ({ id: sessionDoc.id, ...sessionDoc.data() }))
  rows.sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt)
  return rows
}

// The security rules deny reads of sessions that are missing or belong to
// someone else, so a permission error here means "not found".
export async function getOwnSession(sessionId, uid) {
  try {
    const sessionDoc = await getDoc(doc(db, 'sessions', sessionId))
    if (sessionDoc.exists() && sessionDoc.data().userId === uid) {
      return sessionDoc.data()
    }
  } catch (err) {
    if (err.code !== 'permission-denied') {
      throw err
    }
  }
  return null
}
