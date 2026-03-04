import React, { useEffect, useState } from 'react';
import { Activity, Map, Calendar, BarChart3, HeartPulse, CloudSun, LogOut } from 'lucide-react';
import Dashboard from './components/Dashboard';
import LandingPage from './components/LandingPage';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [athlete, setAthlete] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    checkAuthStatus();

    const handleMessage = (event: MessageEvent) => {
      if (!event.origin.endsWith('.run.app') && !event.origin.includes('localhost')) {
        return;
      }
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        const payload = event.data.payload;
        localStorage.setItem('strava_auth', JSON.stringify(payload));
        checkAuthStatus();
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const checkAuthStatus = async () => {
    try {
      const authData = localStorage.getItem('strava_auth');
      if (authData) {
        const parsed = JSON.parse(authData);
        
        // Check if token is expired
        if (Date.now() / 1000 > parsed.expiresAt) {
          // Refresh token
          const res = await fetch('/api/auth/refresh', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh_token: parsed.refreshToken })
          });
          if (res.ok) {
            const data = await res.json();
            const newAuthData = {
              ...parsed,
              accessToken: data.accessToken,
              refreshToken: data.refreshToken,
              expiresAt: data.expiresAt
            };
            localStorage.setItem('strava_auth', JSON.stringify(newAuthData));
            setIsAuthenticated(true);
            setAthlete(newAuthData.athlete);
            setToken(newAuthData.accessToken);
          } else {
            // Refresh failed
            handleLogout();
          }
        } else {
          setIsAuthenticated(true);
          setAthlete(parsed.athlete);
          setToken(parsed.accessToken);
        }
      } else {
        setIsAuthenticated(false);
        setAthlete(null);
        setToken(null);
      }
    } catch (err) {
      console.error('Failed to check auth status', err);
      handleLogout();
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    try {
      // Abrir la ventana sincrónicamente para evitar bloqueadores de popups
      const authWindow = window.open('', 'oauth_popup', 'width=600,height=700');
      if (!authWindow) {
        alert('Por favor, permite las ventanas emergentes (popups) para conectar tu cuenta.');
        return;
      }
      
      authWindow.document.write('Cargando conexión con Strava...');

      const redirectUri = encodeURIComponent(`${window.location.origin}/auth/callback`);
      const res = await fetch(`/api/auth/url?redirect_uri=${redirectUri}`);
      const data = await res.json();
      
      if (!res.ok || data.error) {
        authWindow.close();
        alert(`Error de configuración: ${data.error || 'Faltan las credenciales de Strava'}\n\nPor favor, configura las variables STRAVA_CLIENT_ID y STRAVA_CLIENT_SECRET en AI Studio.`);
        return;
      }

      // Redirigir el popup a la URL de Strava
      authWindow.location.href = data.url;
    } catch (err) {
      console.error('Failed to get auth URL', err);
      alert('Error al intentar conectar con el servidor. Revisa la consola para más detalles.');
    }
  };

  const handleLogout = async () => {
    try {
      localStorage.removeItem('strava_auth');
      setIsAuthenticated(false);
      setAthlete(null);
      setToken(null);
    } catch (err) {
      console.error('Failed to logout', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LandingPage onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <Activity className="w-6 h-6 text-[#FC4C02]" />
              <span className="text-xl font-bold text-slate-900">Strava Dashboard</span>
            </div>
            <div className="flex items-center gap-4">
              {athlete && (
                <div className="flex items-center gap-3">
                  <img
                    src={athlete.profile_medium || 'https://picsum.photos/seed/athlete/100/100'}
                    alt={athlete.firstname}
                    className="w-8 h-8 rounded-full border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                  <span className="text-sm font-medium text-slate-700 hidden sm:block">
                    {athlete.firstname} {athlete.lastname}
                  </span>
                </div>
              )}
              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
                title="Cerrar sesión"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {token && <Dashboard token={token} />}
      </main>
    </div>
  );
}
