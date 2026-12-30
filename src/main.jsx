import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, firebaseConfigured } from './firebase';
import AuthScreen from './auth/AuthScreen';
import AllergyPicker, { ALLERGENS } from './components/AllergyPicker';
import { saveAllergies, subscribeToProfile } from './services/profile';
import { removePantryItem, savePantryItem, subscribeToPantry } from './services/pantry';
import { createRoot } from 'react-dom/client';
import {
  Home, Refrigerator, Users, HeartHandshake, UserRound, Bell, Search,
  Plus, Check, Clock3, Sparkles, ShoppingBasket, Flame, Leaf, ChevronRight,
  Utensils, X, MessageCircle, MapPin, CircleHelp, Settings, CalendarDays,
  ArrowRight, Smile, Coffee, Soup, Salad, Send, Trash2, Pencil
} from 'lucide-react';
import './style.css';

const mealIdeas = [
  { name: 'Pap & akara', allergens: [], time: '10 mins', cost: '₦500–₦800', mood: 'comfort', note: 'A cosy, filling start to your day.', emoji: '🥣', tags: ['Breakfast', 'Budget-friendly'] },
  { name: 'Egg sandwich', allergens: ['egg', 'gluten', 'milk'], time: '8 mins', cost: '₦600–₦900', mood: 'quick', note: 'Quick, simple and satisfying.', emoji: '🥪', tags: ['Breakfast', 'Quick'] },
  { name: 'Jollof rice & egg', allergens: ['egg', 'fish'], time: '30 mins', cost: '₦900–₦1,400', mood: 'filling', note: 'A proper plate to power your afternoon.', emoji: '🍛', tags: ['Lunch', 'Filling'] },
  { name: 'Beans & plantain', allergens: ['fish'], time: '35 mins', cost: '₦800–₦1,300', mood: 'comfort', note: 'Comfort food that keeps you going.', emoji: '🍲', tags: ['Lunch', 'Filling'] },
  { name: 'Yam & egg sauce', allergens: ['egg', 'fish'], time: '25 mins', cost: '₦900–₦1,500', mood: 'surprise', note: 'A familiar favourite with a little twist.', emoji: '🍳', tags: ['Dinner', 'Comfort'] },
  { name: 'Fruit & yoghurt bowl', allergens: ['milk', 'groundnut'], time: '5 mins', cost: '₦700–₦1,000', mood: 'light', note: 'Something light when you want to keep it easy.', emoji: '🍓', tags: ['Snack', 'Light'] },
];

const people = [
  { id: 1, name: 'Bimbo A.', course: 'Mass Communication · 300L', likes: 'Jollof rice, noodles & small chops', emoji: '👩🏽‍🦱', match: '92% food match' },
  { id: 2, name: 'Chika N.', course: 'Computer Science · 200L', likes: 'Beans, yam & spicy food', emoji: '👩🏾', match: '87% food match' },
  { id: 3, name: 'Tobi O.', course: 'Economics · 400L', likes: 'Pasta, rice & smoothies', emoji: '🧑🏽', match: '81% food match' },
];

function App({ user }) {
  const [tab, setTab] = useState('Home');
  const [pantry, setPantry] = useState([]);
  const [meal, setMeal] = useState(mealIdeas[0]);
  const [mood, setMood] = useState('surprise');
  const [eaten, setEaten] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [newFood, setNewFood] = useState('');
  const [newAmount, setNewAmount] = useState('');
  const [connected, setConnected] = useState([]);
  const [sosSent, setSosSent] = useState(false);
  const [shopping, setShopping] = useState(['Milk', 'Onions', 'Pepper']);
  const [showShopping, setShowShopping] = useState(false);
  const [notice, setNotice] = useState('');
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(null);
  const [newLow, setNewLow] = useState(false);

  useEffect(() => {
    if (!user || !firebaseConfigured) return undefined;
    const unsubscribe = subscribeToPantry(
      user.uid,
      (items) => setPantry(items),
      (error) => { console.error('Pantry sync failed:', error); setNotice('Could not sync your kitchen. Check your connection.'); },
    );
    return unsubscribe;
  }, [user]);

  useEffect(() => {
    if (!user || !firebaseConfigured) return undefined;
    return subscribeToProfile(user.uid, setProfile, (error) => {
      console.error('Profile load failed:', error);
      setNotice('Could not load your profile. Check your connection and reload.');
    });
  }, [user]);

  // No meal is shown until we know the student's allergies.
  const allergies = profile?.allergiesConfirmed ? profile.allergies || [] : null;
  const safeMeals = allergies ? mealIdeas.filter(m => !m.allergens.some(a => allergies.includes(a))) : [];
  const shownMeal = safeMeals.find(m => m.name === meal.name) || safeMeals[0];
  const displayName = profile?.displayName || user.displayName;

  const updateAllergies = (next) => {
    if (next === null) return;
    saveAllergies(user, next).catch((error) => { console.error(error); setNotice('Could not save your allergies. Please try again.'); });
  };

  const chooseMeal = (selectedMood = mood) => {
    if (!safeMeals.length) return;
    const options = safeMeals.filter(m => selectedMood === 'surprise' || m.mood === selectedMood || m.tags.some(t => t.toLowerCase().includes(selectedMood)));
    const pool = options.length ? options : safeMeals;
    let next = pool[Math.floor(Math.random() * pool.length)];
    if (pool.length > 1 && next.name === shownMeal?.name) next = pool[(pool.indexOf(next) + 1) % pool.length];
    setMeal(next);
    setEaten(false);
  };

  const openForm = (item = null) => {
    setEditing(item);
    setNewFood(item?.name || '');
    setNewAmount(item?.amount === 'Not specified' ? '' : item?.amount || '');
    setNewLow(Boolean(item?.low));
    setShowAdd(true);
  };

  const saveFood = (e) => {
    e.preventDefault();
    if (!newFood.trim()) return;
    const item = { ...(editing || { id: Date.now(), category: 'Other' }), name: newFood.trim(), amount: newAmount.trim() || 'Not specified', low: newLow };
    setPantry(prev => editing ? prev.map(p => p.id === item.id ? item : p) : [...prev, item]);
    if (user && firebaseConfigured) savePantryItem(user.uid, item).catch((error) => { console.error(error); setNotice('Could not save this item. Please try again.'); });
    setShowAdd(false);
    setNotice(editing ? 'Kitchen updated!' : 'Added to your kitchen!'); setTimeout(() => setNotice(''), 2200);
  };

  const removeFood = (id) => {
    setPantry(pantry.filter(item => item.id !== id));
    if (user && firebaseConfigured) removePantryItem(user.uid, id).catch((error) => { console.error(error); setNotice('Could not remove this item. Please try again.'); });
  };
  const toggleConnect = (id) => setConnected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  const toggleShopping = (item) => setShopping(prev => prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item]);

  const nav = [
    { name: 'Home', icon: Home }, { name: 'My Kitchen', icon: Refrigerator },
    { name: 'Foodies', icon: Users }, { name: 'Food SOS', icon: HeartHandshake },
    { name: 'Profile', icon: UserRound }
  ];

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">🍲</span><span>chop<span className="brand-green">mate</span></span></div>
      <p className="side-caption">YOUR CAMPUS FOOD BUDDY</p>
      <nav>{nav.map(n => <button key={n.name} className={tab === n.name ? 'nav-item active' : 'nav-item'} onClick={() => setTab(n.name)}><n.icon size={19}/>{n.name}{n.name === 'Food SOS' && <span className="tiny-dot"/>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="side-tip"><Sparkles size={17}/><b>Little reminder</b><p>You deserve to eat well, even on your busiest days.</p></div><div className="demo-label">DEMO VERSION · 2026</div></div>
    </aside>

    <main className="main-area">
      <header className="topbar"><div className="mobile-brand">🍲 chop<span>mate</span></div><div className="top-greeting">A little care, one meal at a time.</div><button className="auth-logout" onClick={() => signOut(auth)}>Log out</button><div className="top-actions"><button className="icon-button" aria-label="Notifications" onClick={() => setNotice('You’re all caught up. No new reminders!')}><Bell size={19}/><i/></button><div className="avatar">{(displayName || user.email || 'C').charAt(0).toUpperCase()}</div></div></header>
      {notice && <div className="toast"><Check size={16}/>{notice}<button onClick={() => setNotice('')}><X size={15}/></button></div>}

      {tab === 'Home' && <section className="content">
        <div className="welcome-row"><div><div className="eyebrow">MONDAY · YOUR DAILY CHECK-IN</div><h1>Good morning, {displayName || 'there'} <span>☀️</span></h1><p className="muted">A new day, a fresh start. Have you had something to eat?</p></div><div className="streak-card"><span>🌱</span><div><b>One meal at a time</b><small>Your gentle food journey</small></div></div></div>
        {shownMeal ? <div className="hero-card"><div className="hero-copy"><span className="pill light-pill"><Sparkles size={13}/> TODAY'S MEAL IDEA</span><h2>{shownMeal.name}</h2><p>{shownMeal.note}</p><p>Recipes vary, so always check the ingredients.</p><div className="meal-meta"><span><Clock3 size={15}/>{shownMeal.time}</span><span><ShoppingBasket size={15}/>{shownMeal.cost}</span></div><button className="white-button" onClick={() => setTab('My Kitchen')}>Make it with my food <ArrowRight size={16}/></button></div><div className="hero-food">{shownMeal.emoji}</div><div className="hero-decoration decor-one"/><div className="hero-decoration decor-two"/></div> : <div className="panel allergy-panel">{allergies ? <p>None of our sample meals fit your allergies yet. You can review them in Profile.</p> : profile ? <><h3>Any food allergies?</h3><p className="small-muted">Choose before we suggest a meal. You can change this in Profile.</p><AllergyPicker value={null} onChange={updateAllergies}/></> : <p>Loading your meal ideas…</p>}</div>}
        <div className="meal-check"><div className="check-icon">{eaten ? <Check size={21}/> : <Utensils size={20}/>}</div><div className="check-copy"><b>{eaten ? 'Lovely! You’ve checked in.' : 'Have you eaten this morning?'}</b><span>{eaten ? 'Proud of you for taking care of yourself.' : 'No pressure — just checking in on you.'}</span></div><button className={eaten ? 'outline-button checked' : 'green-button'} onClick={() => setEaten(!eaten)}>{eaten ? 'Undo' : 'Yes, I have'}</button></div>
        <div className="section-heading"><div><h2>What are you in the mood for?</h2><p>Pick a vibe and let’s find something.</p></div><button className="text-button" onClick={() => chooseMeal('surprise')}>Surprise me <Sparkles size={15}/></button></div>
        <div className="mood-grid">{[{id:'quick',label:'Quick & easy',emoji:'⚡'},{id:'filling',label:'Really filling',emoji:'🍛'},{id:'light',label:'Something light',emoji:'🥗'},{id:'comfort',label:'Comfort food',emoji:'💛'},{id:'surprise',label:'Surprise me',emoji:'🎲'}].map(m => <button key={m.id} className={mood===m.id?'mood-card selected':'mood-card'} onClick={() => {setMood(m.id);chooseMeal(m.id)}}><span>{m.emoji}</span><b>{m.label}</b></button>)}</div>
        <div className="two-col"><div className="panel"><div className="panel-head"><div><span className="eyebrow">PERSONALISED FOR YOU</span><h3>Your kitchen snapshot</h3></div><button className="round-arrow" onClick={() => setTab('My Kitchen')}><ChevronRight size={18}/></button></div><div className="ingredient-preview">{pantry.slice(0,4).map(p=><span key={p.id} className="ingredient-chip">🥬 {p.name}</span>)}</div><p className="small-muted">{pantry.length} items in your kitchen · Add more to get better meal ideas.</p></div><div className="panel budget-panel"><div className="panel-head"><div><span className="eyebrow">A LITTLE PLAN</span><h3>Keep your food budget close</h3></div><span className="budget-emoji">💸</span></div><div className="budget-number">₦8,500 <small>/ ₦12,000 weekly</small></div><div className="progress"><span/></div><p className="small-muted">You have ₦3,500 left in your demo budget.</p></div></div>
      </section>}

      {tab === 'My Kitchen' && <section className="content"><div className="page-heading"><div><div className="eyebrow">YOUR FOOD, YOUR SPACE</div><h1>My Kitchen <span>🥑</span></h1><p className="muted">Keep track of what you have. We’ll help you make the most of it.</p></div><button className="green-button" onClick={() => openForm()}><Plus size={17}/> Add foodstuff</button></div>
        <div className="kitchen-summary"><div><span className="summary-icon">🧺</span><b>{pantry.length} items</b><small>in your kitchen</small></div><div><span className="summary-icon">⚠️</span><b>{pantry.filter(p=>p.low).length} running low</b><small>remember to restock</small></div><div><span className="summary-icon">🍽️</span><b>Meal ideas</b><small>based on your food</small></div></div>
        <div className="panel pantry-panel"><div className="panel-head"><div><h3>What you have</h3><p className="small-muted">Update quantities as you use things.</p></div><button className="text-button" onClick={() => setShowShopping(!showShopping)}><ShoppingBasket size={16}/> Shopping list</button></div><div className="pantry-list">{pantry.map((p,i)=><div className="pantry-item" key={p.id}><div className="food-icon">{['🍚','🥚','🍅','🍞','🥣','🥬'][i%6]}</div><div className="food-details"><b>{p.name}</b><small>{p.category}</small></div><span className="amount">{p.amount}</span>{p.low && <span className="low-tag">Running low</span>}<button className="delete-button" aria-label={'Edit '+p.name} onClick={()=>openForm(p)}><Pencil size={16}/></button><button className="delete-button" aria-label={'Remove '+p.name} onClick={()=>removeFood(p.id)}><Trash2 size={16}/></button></div>)}</div></div>
        {showShopping && <div className="panel shopping-panel"><div className="panel-head"><h3>Shopping list</h3><span className="small-muted">{shopping.length} to pick up</span></div>{['Milk','Onions','Pepper','Eggs','Tomatoes'].map(item=><label className="shopping-line" key={item}><input type="checkbox" checked={!shopping.includes(item)} onChange={()=>toggleShopping(item)}/><span>{item}</span></label>)}</div>}
        <div className="tip-banner"><span>💡</span><div><b>Make your food go further</b><p>Tell ChopMate what’s in your kitchen and get meal ideas that use what you already have.</p></div><button className="text-button" onClick={()=>chooseMeal('surprise')}>Get an idea <ArrowRight size={15}/></button></div>
      </section>}

      {tab === 'Foodies' && <section className="content"><div className="page-heading"><div><div className="eyebrow">GOOD FOOD, GOOD PEOPLE</div><h1>Find your foodies <span>🫶</span></h1><p className="muted">Meet students who love the same meals you do.</p></div><div className="foodie-count"><Users size={18}/> Campus community</div></div><div className="search-box"><Search size={18}/><input placeholder="Search meals or food lovers..." /></div><div className="foodie-banner"><div><span className="pill light-pill">YOUR FOOD CIRCLE</span><h2>Food tastes better<br/>when it’s shared.</h2><p>Discover people with similar food interests and make a new campus connection.</p></div><div className="foodie-art">🥘<span>💚</span></div></div><div className="section-heading"><div><h2>People you might vibe with</h2><p>Based on shared food interests · Demo profiles</p></div></div><div className="people-list">{people.map(p=><div className="person-card" key={p.id}><div className="person-avatar">{p.emoji}</div><div className="person-info"><b>{p.name}</b><small>{p.course}</small><span>🍴 {p.likes}</span><em>{p.match}</em></div><button className={connected.includes(p.id)?'outline-button connected':'green-button'} onClick={()=>toggleConnect(p.id)}>{connected.includes(p.id)?<><Check size={15}/> Requested</>:<>Connect <Plus size={15}/></>}</button></div>)}</div><p className="demo-note"><CircleHelp size={15}/> Connections are simulated in this demo. No real messages are sent.</p></section>}

      {tab === 'Food SOS' && <section className="content"><div className="page-heading"><div><div className="eyebrow">WE LOOK OUT FOR EACH OTHER</div><h1>Food SOS <span>💚</span></h1><p className="muted">A little support can make a big difference.</p></div><div className="sos-badge"><HeartHandshake size={18}/> Community care</div></div><div className="sos-hero"><div className="sos-illustration">🤝</div><div><span className="pill light-pill">YOU ARE NOT ALONE</span><h2>Need a little food support?</h2><p>Reach out to your campus food community. You can ask for a meal, groceries or help finding an affordable option.</p></div></div><div className="sos-grid"><div className="panel"><span className="sos-card-icon">🍱</span><h3>Request food support</h3><p>Let trusted community members know you could use a hand.</p><button className="green-button full-button" onClick={()=>setSosSent(true)}>{sosSent?<><Check size={16}/> Request submitted</>:<>I need some support <ArrowRight size={16}/></>}</button>{sosSent&&<p className="success-copy">Your demo request is recorded on this screen only.</p>}</div><div className="panel"><span className="sos-card-icon">🛍️</span><h3>Offer a helping hand</h3><p>Have extra food or groceries? You could make someone’s day.</p><button className="outline-button full-button" onClick={()=>setNotice('Thank you! The offer flow is a demo feature.')}>I can share food <HeartHandshake size={16}/></button></div></div><div className="safety-note"><span>🔒</span><div><b>Your safety matters</b><p>In a real launch, requests would be shared with consent, with privacy controls, reporting and trusted campus moderation. Never share your room number publicly.</p></div></div><p className="demo-note">This is a concept demo. No real requests or matches are sent to other students.</p></section>}

      {tab === 'Profile' && <section className="content"><div className="page-heading"><div><div className="eyebrow">YOUR CHOPMATE SPACE</div><h1>Your profile <span>✨</span></h1><p className="muted">A few details help us make your food experience feel like yours.</p></div></div><div className="profile-card"><div className="profile-avatar">{(displayName || user.email || 'C').charAt(0).toUpperCase()}</div><div><h2>{displayName || 'ChopMate student'}</h2><p>UNIZIK · Student</p><span className="pill green-pill">Food explorer 🌱</span></div><button className="outline-button" onClick={()=>setNotice('Profile editing will be connected in a later version.')}><Settings size={16}/> Edit profile</button></div><div className="profile-grid"><div className="panel"><h3>Food preferences</h3><div className="preference-row"><span>❤️ Favourite meals</span><b>Jollof rice, pasta</b></div><div className="preference-row"><span>🚫 Allergies</span><b>{allergies ? allergies.map(id => ALLERGENS.find(a => a.id === id)?.label || id).join(', ') || 'None' : 'Not added'}</b></div>{profile && <AllergyPicker value={allergies} onChange={updateAllergies}/>}<div className="preference-row"><span>🥦 Foods I avoid</span><b>Not added</b></div><button className="text-button" onClick={()=>setNotice('Preference editing is coming soon.')}>Edit preferences <ChevronRight size={15}/></button></div><div className="panel"><h3>Reminders</h3><div className="reminder-line"><span>🌅 Breakfast</span><b>8:00 AM</b></div><div className="reminder-line"><span>☀️ Lunch</span><b>1:00 PM</b></div><div className="reminder-line"><span>🌙 Dinner</span><b>7:00 PM</b></div><button className="text-button" onClick={()=>setNotice('Reminder settings are simulated in this demo.')}>Manage reminders <ChevronRight size={15}/></button></div></div><div className="tip-banner"><span>💚</span><div><b>Remember: this is your space.</b><p>You can change your preferences and reminder style whenever you need to.</p></div></div></section>}
      <footer className="footer">Made with care for campus life <span>♥</span> <small>ChopMate concept demo</small></footer>
    </main>

    {showAdd && <div className="modal-backdrop" onClick={()=>setShowAdd(false)}><form className="modal" onSubmit={saveFood} onClick={e=>e.stopPropagation()}><button type="button" className="modal-close" onClick={()=>setShowAdd(false)}><X size={18}/></button><span className="eyebrow">UPDATE YOUR KITCHEN</span><h2>{editing ? 'Edit foodstuff' : 'Add foodstuff'}</h2><p className="muted">What do you currently have at home?</p><label>Food item<input autoFocus value={newFood} onChange={e=>setNewFood(e.target.value)} placeholder="e.g. Beans, noodles, onions" required/></label><label>Quantity (optional)<input value={newAmount} onChange={e=>setNewAmount(e.target.value)} placeholder="e.g. 1 paint, 5 pieces"/></label><label className="low-check"><input type="checkbox" checked={newLow} onChange={e=>setNewLow(e.target.checked)}/> Running low</label><button className="green-button full-button" type="submit">{editing ? <><Check size={17}/> Save changes</> : <><Plus size={17}/> Add to my kitchen</>}</button></form></div>}
    <nav className="mobile-nav">{nav.map(n=><button key={n.name} className={tab===n.name?'mobile-nav-item active':'mobile-nav-item'} onClick={()=>setTab(n.name)}><n.icon size={19}/><span>{n.name==='My Kitchen'?'Kitchen':n.name==='Food SOS'?'SOS':n.name}</span></button>)}</nav>
  </div>;
}

function Root() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!firebaseConfigured) {
      setChecking(false);
      return undefined;
    }
    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setChecking(false);
    });
  }, []);

  if (!firebaseConfigured) {
    return <div className="setup-notice"><h2>🍲 ChopMate is almost ready</h2><p>Firebase is not configured yet. Copy <code>.env.example</code> to <code>.env.local</code>, add your Firebase web app settings, then restart the dev server.</p><p>The setup guide is in <code>README.md</code>.</p></div>;
  }
  if (checking) return <div className="setup-notice">Preparing your ChopMate space…</div>;
  return user ? <App user={user} /> : <AuthScreen />;
}

createRoot(document.getElementById('root')).render(<Root />);
