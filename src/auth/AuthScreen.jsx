import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import AllergyPicker from '../components/AllergyPicker';

export default function AuthScreen() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [allergies, setAllergies] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    if (mode === 'signup' && allergies === null) {
      setMessage('Choose your food allergies, or tap “None of these”.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signup') {
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(credential.user, { displayName: name.trim() });
        await setDoc(doc(db, 'users', credential.user.uid), {
          displayName: name.trim(),
          email: email.trim().toLowerCase(),
          university: '',
          favouriteFoods: [],
          allergies,
          allergiesConfirmed: true,
          foodsToAvoid: [],
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }, { merge: true });
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (error) {
      const messages = {
        'auth/email-already-in-use': 'An account already exists with this email.',
        'auth/invalid-email': 'Please enter a valid email address.',
        'auth/invalid-credential': 'Email or password is incorrect.',
        'auth/weak-password': 'Use a password with at least 6 characters.',
        'auth/too-many-requests': 'Too many attempts. Please try again later.',
      };
      setMessage(messages[error.code] || error.message || 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function resetPassword() {
    if (!email.trim()) {
      setMessage('Enter your email address first, then choose Forgot password.');
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setMessage('Password reset email sent. Check your inbox.');
    } catch (error) {
      setMessage(error.message || 'Could not send the reset email.');
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">🍲 chop<span>mate</span></div>
        <p className="auth-kicker">YOUR CAMPUS FOOD BUDDY</p>
        <h1>{mode === 'signup' ? 'Let’s get you settled.' : 'Welcome back.'}</h1>
        <p className="auth-subtitle">A little care, one meal at a time.</p>
        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'signup' && (
            <label>What should we call you?
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" required minLength={2} />
            </label>
          )}
          <label>Email address
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required />
          </label>
          <label>Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} required minLength={6} />
          </label>
          {mode === 'signup' && (
            <fieldset className="allergy-field">
              <legend>Any food allergies?</legend>
              <AllergyPicker value={allergies} onChange={setAllergies} />
            </fieldset>
          )}
          {message && <p className="auth-message" role="alert">{message}</p>}
          <button className="green-button auth-submit" disabled={busy}>{busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Log in'}</button>
        </form>
        {mode === 'login' && <button className="auth-link" onClick={resetPassword}>Forgot password?</button>}
        <p className="auth-switch">
          {mode === 'signup' ? 'Already have an account?' : 'New to ChopMate?'}
          <button onClick={() => { setMode(mode === 'signup' ? 'login' : 'signup'); setMessage(''); }}>
            {mode === 'signup' ? 'Log in' : 'Create an account'}
          </button>
        </p>
        <p className="auth-footnote">Your food space is yours. We’ll never display your private kitchen inventory to other students.</p>
      </section>
    </main>
  );
}
