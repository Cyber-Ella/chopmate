import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

export function subscribeToProfile(uid, onProfile, onError) {
  return onSnapshot(doc(db, 'users', uid), (snapshot) => onProfile(snapshot.data() || {}), onError);
}

export function saveAllergies(user, allergies) {
  return setDoc(doc(db, 'users', user.uid), {
    ...(user.displayName ? { displayName: user.displayName } : {}),
    email: user.email || '',
    allergies,
    allergiesConfirmed: true,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}
