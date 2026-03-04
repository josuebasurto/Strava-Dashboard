import React from 'react';
import { Activity, Map, BarChart3, CloudRain, ArrowRight, HeartPulse } from 'lucide-react';

interface LandingPageProps {
  onLogin: () => void;
}

export default function LandingPage({ onLogin }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-white font-sans selection:bg-orange-500 selection:text-white">
      {/* Navigation */}
      <nav className="absolute top-0 left-0 right-0 z-50 px-6 py-6 flex justify-between items-center max-w-7xl mx-auto">
        <div className="flex items-center gap-2 text-white">
          <Activity className="w-8 h-8 text-orange-500" />
          <span className="text-2xl font-bold tracking-tight">Run Run Run</span>
        </div>
        <button 
          onClick={onLogin}
          className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white px-6 py-2.5 rounded-full font-medium transition-all"
        >
          Iniciar Sesión
        </button>
      </nav>

      {/* Hero Section */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1538805060514-97d9cc17730c?q=80&w=2574&auto=format&fit=crop" 
            alt="Corredora en la naturaleza" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80"></div>
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-20">
          <h1 className="text-5xl md:text-7xl font-extrabold text-white mb-6 tracking-tight leading-tight">
            Descubre el poder de <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-orange-600">cada kilómetro.</span>
          </h1>
          <p className="text-lg md:text-2xl text-slate-200 mb-10 max-w-2xl mx-auto font-light">
            El dashboard definitivo para analizar tus actividades. Conecta Strava hoy y visualiza tu rendimiento con un nivel de detalle increíble.
          </p>
          <button 
            onClick={onLogin}
            className="group relative inline-flex items-center justify-center gap-3 bg-[#FC4C02] hover:bg-[#E34402] text-white text-lg font-semibold px-8 py-4 rounded-full transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(252,76,2,0.4)]"
          >
            <Activity className="w-6 h-6" />
            <span>Conectar con Strava</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <p className="mt-6 text-sm text-slate-400">Más integraciones próximamente (Garmin, Nike, Fit, Google, Apple Fitness)</p>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight">Diseñado para entender tu esfuerzo</h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              No solo guardamos tus rutas. Analizamos cada latido, cada metro de desnivel y cada cambio de ritmo para darte la imagen completa.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<BarChart3 className="w-8 h-8 text-orange-500" />}
              title="Gráficas Interactivas"
              description="Mezcla frecuencia cardíaca, velocidad y altitud en una sola vista. Activa, desactiva y maximiza para un análisis profundo."
            />
            <FeatureCard 
              icon={<Map className="w-8 h-8 text-orange-500" />}
              title="Mapas con Precisión"
              description="Pasa el cursor sobre tus gráficas y ve exactamente dónde estabas en el mapa, con datos en tiempo real de ese punto exacto."
            />
            <FeatureCard 
              icon={<HeartPulse className="w-8 h-8 text-orange-500" />}
              title="Zonas de Frecuencia"
              description="Calculamos tus zonas de esfuerzo basadas en tu edad para que sepas exactamente cuándo estabas quemando grasa o en zona anaeróbica."
            />
          </div>
        </div>
      </section>

      {/* Split Section */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2">
              <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight leading-tight">
                Tus datos, <br/>tu historia.
              </h2>
              <p className="text-lg text-slate-600 mb-8">
                Run Run Run transforma los datos crudos de tus entrenamientos en visualizaciones hermosas y fáciles de entender. Ya seas un corredor principiante o un maratonista experimentado, entender tu rendimiento es el primer paso para mejorarlo.
              </p>
              <ul className="space-y-4 mb-10">
                {[
                  'Sincronización automática con Strava',
                  'Análisis de clima durante la actividad',
                  'Modo pantalla completa para gráficas',
                  'Privacidad primero: tus datos en tu navegador'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-slate-700 font-medium">
                    <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 shrink-0">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
              <button 
                onClick={onLogin}
                className="bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-full font-semibold transition-colors inline-flex items-center gap-2"
              >
                Empezar ahora <ArrowRight className="w-5 h-5" />
              </button>
            </div>
            <div className="lg:w-1/2 relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-orange-500 to-pink-500 rounded-[3rem] transform rotate-3 scale-105 opacity-20 blur-2xl"></div>
              <img 
                src="https://images.unsplash.com/photo-1502224562085-639556652f33?q=80&w=2669&auto=format&fit=crop" 
                alt="Corredora en asfalto" 
                className="relative z-10 rounded-[3rem] shadow-2xl object-cover h-[600px] w-full"
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 text-white">
            <Activity className="w-6 h-6 text-orange-500" />
            <span className="text-xl font-bold tracking-tight">Run Run Run</span>
          </div>
          <p>© {new Date().getFullYear()} Run Run Run. Todos los derechos reservados.</p>
          <div className="flex gap-4">
            <span className="text-sm hover:text-white cursor-pointer transition-colors">Términos</span>
            <span className="text-sm hover:text-white cursor-pointer transition-colors">Privacidad</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
      <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
      <p className="text-slate-600 leading-relaxed">
        {description}
      </p>
    </div>
  );
}
