import {
  collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, setDoc,
} from 'firebase/firestore';
import { db } from '../firebase';

const pantryCollection = (uid) => collection(db, 'users', uid, 'pantry');

export function subscribeToPantry(uid, onItems, onError) {
  const pantryQuery = query(pantryCollection(uid), orderBy('createdAt', 'asc'));
  return onSnapshot(
    pantryQuery,
    (snapshot) => onItems(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))),
    onError,
  );
}

export async function savePantryItem(uid, item) {
  const itemRef = doc(db, 'users', uid, 'pantry', String(item.id));
  await setDoc(itemRef, {
    name: item.name,
    amount: item.amount || 'Not specified',
    category: item.category || 'Other',
    low: Boolean(item.low),
    updatedAt: serverTimestamp(),
    createdAt: item.createdAt || serverTimestamp(),
  }, { merge: true });
}

export async function removePantryItem(uid, itemId) {
  await deleteDoc(doc(db, 'users', uid, 'pantry', String(itemId)));
}
