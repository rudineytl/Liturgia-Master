
import React, { useState, useEffect, useRef } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, useMatch } from 'react-router-dom';
import { MassPlan, GlobalSettings, PrayerOption, LiturgicalColor } from './types';
import { supabase, isSupabaseConfigured } from './services/supabase';
import Dashboard from './components/Dashboard';
import MassPlanner from './components/MassPlanner';
import MassReader from './components/MassReader';
import Settings from './components/Settings';

function AppContent() {
  const [masses, setMasses] = useState<MassPlan[]>([]);
  const [settings, setSettings] = useState<GlobalSettings>({ celebrantDefault: '', popeName: '', bishopName: '' });
  const [prayerLibrary, setPrayerLibrary] = useState<PrayerOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: any; code?: string } | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem('liturgia-theme');
    return savedTheme === 'dark' ? 'dark' : 'light';
  });

  const [fontSize, setFontSize] = useState(32);
  const [showHeader, setShowHeader] = useState(true);
  const lastScrollY = useRef(0);
  const location = useLocation();
  const isReaderPage = useMatch("/reader/:id");

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < 50 || currentScrollY < lastScrollY.current) {
        setShowHeader(true);
      } else if (currentScrollY > 100 && currentScrollY > lastScrollY.current) {
        setShowHeader(false);
      }
      lastScrollY.current = currentScrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setShowHeader(true);
  }, [location.pathname]);

  useEffect(() => {
    async function initData() {
      if (!isSupabaseConfigured) {
        setError({ message: "Configuração do Supabase ausente ou inválida." });
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const { data: settingsData, error: sError } = await supabase
          .from('global_settings')
          .select('*')
          .maybeSingle();

        if (sError) {
           setError({ message: sError.message || "As tabelas não foram encontradas no banco de dados.", code: sError.code });
           setLoading(false);
           return;
        }

        if (settingsData) {
          setSettings({
            celebrantDefault: String(settingsData.celebrant_default || ''),
            popeName: String(settingsData.pope_name || ''),
            bishopName: String(settingsData.bishop_name || '')
          });
        } else {
          await supabase.from('global_settings').insert([{ id: 1 }]);
        }

        const [mRes, lRes] = await Promise.all([
          supabase.from('mass_plans').select('*').order('date', { ascending: false }),
          supabase.from('prayer_library').select('*').order('title')
        ]);

        if (mRes.data) {
          const mappedMasses: MassPlan[] = mRes.data.map((m: any) => ({
            id: m.id,
            date: m.date,
            title: String(m.title || ""),
            liturgicalSeason: String(m.liturgical_season || 'Tempo Comum'),
            liturgicalColor: (m.liturgical_color as LiturgicalColor) || LiturgicalColor.GREEN,
            celebrant: String(m.celebrant || ''),
            parts: m.parts || [],
            updatedAt: m.updated_at
          }));
          setMasses(mappedMasses);
        }
        
        if (lRes.data) setPrayerLibrary(lRes.data);
        setError(null);
      } catch (err: any) {
        console.error("Erro na inicialização:", err);
        setError({ message: err?.message || String(err) || "Erro inesperado ao conectar ao banco." });
      } finally {
        setLoading(false);
      }
    }
    initData();
  }, []);

  useEffect(() => {
    localStorage.setItem('liturgia-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');

  const saveMass = async (mass: MassPlan) => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase.from('mass_plans').upsert({
        id: mass.id,
        date: mass.date,
        title: mass.title,
        liturgical_season: mass.liturgicalSeason,
        liturgical_color: mass.liturgicalColor,
        celebrant: mass.celebrant,
        parts: mass.parts
      }).select().single();
      
      if (error) throw error;

      const updatedMass: MassPlan = {
        ...mass,
        updatedAt: data.updated_at
      };

      setMasses(prev => {
        const index = prev.findIndex(m => m.id === mass.id);
        if (index > -1) {
          const updated = [...prev];
          updated[index] = updatedMass;
          return updated;
        }
        return [updatedMass, ...prev];
      });
    } catch (err: any) {
      console.error("Erro ao salvar missa no App.tsx:", err);
      throw err;
    }
  };

  const deleteMass = async (id: string) => {
    if (!supabase) return;
    try {
      const { error } = await supabase.from('mass_plans').delete().eq('id', id);
      if (error) throw error;
      setMasses(prev => prev.filter(m => m.id !== id));
    } catch (err: any) {
      alert(`Erro ao excluir missa: ${err.message || String(err)}`);
    }
  };

  const updateGlobalSettings = async (newSettings: GlobalSettings) => {
    if (!supabase) return;
    try {
      const { error } = await supabase
        .from('global_settings')
        .update({
          celebrant_default: newSettings.celebrantDefault,
          pope_name: newSettings.popeName,
          bishop_name: newSettings.bishopName
        })
        .eq('id', 1);
      if (error) throw error;
      setSettings(newSettings);
    } catch (err: any) {
      alert(`Erro ao salvar configurações: ${err.message || String(err)}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex flex-col items-center gap-6">
          <div className="relative"><div className="w-20 h-20 border-4 border-amber-600 border-t-transparent rounded-full animate-spin"></div></div>
          <p className="font-cinzel text-2xl animate-pulse tracking-widest">Liturgia Master</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-6 text-center">
        <div className="bg-white dark:bg-slate-900 p-8 md:p-12 rounded-[2.5rem] shadow-2xl border-2 border-rose-500 max-w-2xl space-y-8 animate-fadeIn">
          <div className="text-rose-500 flex justify-center"><svg className="w-20 h-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg></div>
          <h2 className="text-3xl font-cinzel font-bold">Atenção</h2>
          <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-lg">
            {typeof error.message === 'string' ? error.message : JSON.stringify(error.message)}
          </p>
          <button onClick={() => window.location.reload()} className="w-full bg-slate-900 dark:bg-amber-600 text-white py-4 rounded-2xl font-bold shadow-xl">Tentar Novamente</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-inter">
      <header className={`fixed top-0 left-0 right-0 bg-slate-900 text-white py-3 md:py-4 px-4 shadow-2xl z-[100] transition-transform duration-500 ease-in-out border-b border-white/5 ${showHeader ? 'translate-y-0' : '-translate-y-full'}`}>
        <div className="max-w-6xl mx-auto flex justify-between items-center gap-4">
          <Link to="/" className="flex items-center gap-2 group shrink-0">
             <div className="bg-amber-500 p-1.5 md:p-2 rounded-full group-hover:rotate-12 transition-transform shadow-lg"><svg className="w-5 h-5 md:w-6 md:h-6 text-slate-900" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L4.5 20.29L5.21 21L12 18L18.79 21L19.5 20.29L12 2Z" /></svg></div>
             <h1 className="text-sm md:text-xl font-cinzel font-bold tracking-widest uppercase hidden sm:block">Liturgia Master</h1>
          </Link>
          {isReaderPage && (
            <div className="flex items-center gap-1 md:gap-2 bg-white/10 p-1 rounded-xl border border-white/10">
              <button onClick={() => setFontSize(prev => Math.max(16, prev - 4))} className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center hover:bg-white/20 rounded-lg">A-</button>
              <div className="px-2 md:px-3 text-center min-w-[3rem]"><span className="text-amber-400 font-black text-sm md:text-lg block leading-none">{fontSize}</span></div>
              <button onClick={() => setFontSize(prev => Math.min(90, prev + 4))} className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center hover:bg-white/20 rounded-lg">A+</button>
            </div>
          )}
          <div className="flex items-center gap-2 md:gap-4 shrink-0">
            <Link to="/settings" className="p-2 rounded-full bg-slate-800 hover:bg-amber-600 transition-colors border border-slate-700"><svg className="w-4 h-4 md:w-5 md:h-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg></Link>
            <button onClick={toggleTheme} className="p-2 rounded-full bg-slate-800 transition-all border border-slate-700">{theme === 'light' ? <svg className="w-4 h-4 md:w-5 md:h-5 text-amber-400" fill="currentColor" viewBox="0 0 20 20"><path d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" /></svg> : <svg className="w-4 h-4 md:w-5 md:h-5 text-indigo-400" fill="currentColor" viewBox="0 0 20 20"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" /></svg>}</button>
          </div>
        </div>
      </header>
      <main className="flex-grow max-w-6xl mx-auto w-full p-4 md:p-8 pt-24 md:pt-32 animate-fadeIn">
        <Routes>
          <Route path="/" element={<Dashboard masses={masses} onDelete={deleteMass} />} />
          <Route path="/planner" element={<MassPlanner onSave={saveMass} masses={masses} settings={settings} prayerLibrary={prayerLibrary} />} />
          <Route path="/edit/:id" element={<MassPlanner onSave={saveMass} masses={masses} settings={settings} prayerLibrary={prayerLibrary} />} />
          <Route path="/reader/:id" element={<MassReader masses={masses} settings={settings} fontSize={fontSize} />} />
          <Route path="/settings" element={<Settings settings={settings} setSettings={updateGlobalSettings} library={prayerLibrary} setLibrary={setPrayerLibrary} />} />
        </Routes>
      </main>
    </div>
  );
}

const App: React.FC = () => <HashRouter><AppContent /></HashRouter>;
export default App;
