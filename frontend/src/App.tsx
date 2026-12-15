import { useEffect, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { Dashboard } from './components/Dashboard';
import {
  authApi,
  clearStoredToken,
  getStoredToken,
  registerUnauthorizedHandler,
} from './lib/api';
import type { StaffUser } from './types';

export default function App() {
  const [user, setUser] = useState<StaffUser | null>(null);
  const [bootstrapping, setBootstrapping] = useState(true);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setUser(null);
      setSessionNotice(
        'Sesi Anda telah berakhir atau token tidak valid (HTTP 401). Silakan masuk kembali.',
      );
    });

    const token = getStoredToken();
    if (!token) {
      setBootstrapping(false);
      return;
    }

    authApi
      .me()
      .then((profile) => {
        setUser(profile);
        setSessionNotice(null);
      })
      .catch(() => {
        clearStoredToken();
        setUser(null);
      })
      .finally(() => {
        setBootstrapping(false);
      });
  }, []);

  function handleLogout() {
    clearStoredToken();
    setUser(null);
    setSessionNotice('Anda telah keluar dari portal internal.');
  }

  if (bootstrapping) {
    return (
      <div className="min-h-screen bg-[#F5F1E8] flex flex-col items-center justify-center gap-4">
        <img src="/logo.webp" alt="Ryco Spices" className="h-10 w-auto" />
        <p className="text-sm text-[#5E6659]">
          Memverifikasi sesi JWT internal...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        sessionNotice={sessionNotice}
        onAuthenticated={(staff) => {
          setUser(staff);
          setSessionNotice(null);
        }}
      />
    );
  }

  return <Dashboard user={user} onLogout={handleLogout} />;
}
