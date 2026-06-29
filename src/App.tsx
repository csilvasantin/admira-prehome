import { useState } from 'react';
import { Prehome } from './components/Prehome';
import type { GoogleProfile } from './lib/googleAuth';
import './styles/app.css';

const SESSION_KEY = 'admira_profile';

function loadSession(): GoogleProfile | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as GoogleProfile) : null;
  } catch {
    return null;
  }
}

// Prehome is the entry screen (gate). Until the user signs in with real Google
// OAuth we show it; afterwards we render the authenticated home. Mirrors the
// sibling projects' gate pattern (see AenaJones → PasswordGate), but the gate is
// real OAuth instead of a password.
function App() {
  const [profile, setProfile] = useState<GoogleProfile | null>(loadSession);

  const handleAuthenticated = (p: GoogleProfile) => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(p));
    setProfile(p);
  };

  const signOut = () => {
    sessionStorage.removeItem(SESSION_KEY);
    setProfile(null);
  };

  if (!profile) {
    return <Prehome onAuthenticated={handleAuthenticated} />;
  }

  // Authenticated home placeholder — proves real OAuth resolved by showing the
  // live Google profile. Replace with the real admira.live app.
  return (
    <div className="home">
      <div className="home-card">
        {profile.picture && (
          <img className="home-avatar" src={profile.picture} alt="" referrerPolicy="no-referrer" />
        )}
        <div className="home-hello">◆ HOLA, {(profile.given_name || profile.name || '').toUpperCase()} ◆</div>
        <div className="home-email">{profile.email}</div>
        <button className="home-signout" onClick={signOut}>
          ▸ CERRAR SESIÓN
        </button>
      </div>
    </div>
  );
}

export default App;
