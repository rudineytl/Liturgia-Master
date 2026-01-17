
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GlobalSettings, PrayerOption, LiturgicalSeason } from '../types';
import { MASS_STRUCTURE, SEASON_OPTIONS } from '../constants';
import { supabase } from '../services/supabase';
import RichTextEditor from './RichTextEditor';

interface SettingsProps {
  settings: GlobalSettings;
  setSettings: (s: GlobalSettings) => void;
  library: PrayerOption[];
  // Fix: changed from (l: PrayerOption[]) => void to React.Dispatch<React.SetStateAction<PrayerOption[]>>
  // to correctly handle functional state updates (prev => ...) used in the savePrayer method.
  setLibrary: React.Dispatch<React.SetStateAction<PrayerOption[]>>;
}

const Settings: React.FC<SettingsProps> = ({ settings, setSettings, library, setLibrary }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'profile' | 'library'>('profile');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [seasonFilter, setSeasonFilter] = useState<string>('all');
  const [saving, setSaving] = useState(false);
  
  const [prayerForm, setPrayerForm] = useState<Partial<PrayerOption>>({ 
    category_id: MASS_STRUCTURE[0].id,
    liturgical_season: LiturgicalSeason.TEMPO_COMUM,
    title: '',
    content: ''
  });

  const savePrayer = async () => {
    // Validação rigorosa do título e conteúdo (removendo tags HTML para verificar se há texto real)
    const hasTitle = prayerForm.title && prayerForm.title.trim().length > 0;
    const hasContent = prayerForm.content && prayerForm.content.replace(/<[^>]*>?/gm, '').trim().length > 0;

    if (!hasTitle || !hasContent || !prayerForm.category_id || !supabase) {
        alert("Por favor, preencha o título e o conteúdo da oração antes de salvar.");
        return;
    }

    setSaving(true);
    try {
      const id = editingId || crypto.randomUUID();
      const payload = {
        id,
        category_id: String(prayerForm.category_id),
        liturgical_season: String(prayerForm.liturgical_season),
        title: String(prayerForm.title).trim(),
        content: String(prayerForm.content)
      };

      const { error } = await supabase
        .from('prayer_library')
        .upsert(payload);

      if (error) {
        // Se houver erro no Supabase, lançamos para o bloco catch
        throw error;
      }

      const updatedEntry: PrayerOption = {
        id,
        category_id: payload.category_id,
        liturgical_season: payload.liturgical_season as LiturgicalSeason,
        title: payload.title,
        content: payload.content
      };

      if (editingId) {
        setLibrary(library.map(p => p.id === editingId ? updatedEntry : p));
        setEditingId(null);
      } else {
        // The fix above allows using functional update syntax here
        setLibrary(prev => [updatedEntry, ...prev]);
      }
      
      // Limpa o formulário apenas após sucesso
      setPrayerForm({ 
        category_id: prayerForm.category_id,
        liturgical_season: prayerForm.liturgical_season,
        title: '', 
        content: '' 
      });
      
      alert("Oração salva com sucesso na biblioteca!");
    } catch (error: any) {
      console.error("Erro detalhado do Supabase:", error);
      
      // Tratamento robusto para evitar [object Object]
      let errorMessage = "Erro desconhecido ao salvar.";
      if (typeof error === 'string') {
        errorMessage = error;
      } else if (error && typeof error === 'object') {
        errorMessage = error.message || error.details || JSON.stringify(error);
      }
      
      alert(`Erro ao salvar oração: ${errorMessage}`);
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (prayer: PrayerOption) => {
    setEditingId(prayer.id);
    setPrayerForm({
      category_id: prayer.category_id,
      liturgical_season: prayer.liturgical_season,
      title: prayer.title,
      content: prayer.content
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setPrayerForm({ 
      category_id: MASS_STRUCTURE[0].id, 
      liturgical_season: LiturgicalSeason.TEMPO_COMUM, 
      title: '', 
      content: '' 
    });
  };

  const removePrayer = async (id: string) => {
    if (!supabase) return;
    if (window.confirm("Deseja realmente excluir esta oração definitivamente?")) {
      try {
        const { error } = await supabase.from('prayer_library').delete().eq('id', id);
        if (error) throw error;
        setLibrary(library.filter(p => p.id !== id));
      } catch (error: any) {
        alert(`Erro ao remover: ${error.message || 'Erro inesperado.'}`);
      }
    }
  };

  const filteredLibrary = library.filter(p => {
    const matchCategory = categoryFilter === 'all' || p.category_id === categoryFilter;
    const matchSeason = seasonFilter === 'all' || p.liturgical_season === seasonFilter;
    return matchCategory && matchSeason;
  });

  const getPartTitle = (catId: string) => MASS_STRUCTURE.find(s => s.id === catId)?.title || 'Desconhecido';

  return (
    <div className="max-w-4xl mx-auto animate-fadeIn pb-20 font-inter">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/')} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <h2 className="text-3xl font-cinzel font-bold text-slate-800 dark:text-slate-100">Configurações</h2>
      </div>

      <div className="flex border-b dark:border-slate-800 mb-8 overflow-x-auto">
        <button 
          onClick={() => setActiveTab('profile')} 
          className={`px-6 py-3 font-bold transition-all border-b-2 whitespace-nowrap ${activeTab === 'profile' ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-400'}`}
        >
          Perfil do Celebrante
        </button>
        <button 
          onClick={() => setActiveTab('library')} 
          className={`px-6 py-3 font-bold transition-all border-b-2 whitespace-nowrap ${activeTab === 'library' ? 'border-amber-500 text-amber-600' : 'border-transparent text-slate-400'}`}
        >
          Biblioteca de Orações
        </button>
      </div>

      {activeTab === 'profile' ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 shadow-xl border border-slate-100 dark:border-slate-800 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Nome do Celebrante</label>
              <input 
                type="text" 
                value={settings.celebrantDefault} 
                onChange={e => setSettings({...settings, celebrantDefault: e.target.value})} 
                className="w-full p-4 rounded-xl border-2 border-slate-100 dark:border-slate-800 dark:bg-slate-950 focus:border-amber-500 outline-none transition-all" 
                placeholder="Ex: Pe. João Silva" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Nome do Papa Atual</label>
              <input 
                type="text" 
                value={settings.popeName} 
                onChange={e => setSettings({...settings, popeName: e.target.value})} 
                className="w-full p-4 rounded-xl border-2 border-slate-100 dark:border-slate-800 dark:bg-slate-950 focus:border-amber-500 outline-none transition-all" 
                placeholder="Ex: Francisco" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Nome do Bispo Diocesano</label>
              <input 
                type="text" 
                value={settings.bishopName} 
                onChange={e => setSettings({...settings, bishopName: e.target.value})} 
                className="w-full p-4 rounded-xl border-2 border-slate-100 dark:border-slate-800 dark:bg-slate-950 focus:border-amber-500 outline-none transition-all" 
                placeholder="Ex: Dom José" 
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-12 animate-slideDown">
          {/* Formulário de Cadastro */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-xl border border-slate-100 dark:border-slate-800 space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="font-bold text-xl text-slate-800 dark:text-slate-100">
                    {editingId ? 'Editar Oração' : 'Cadastrar na Biblioteca'}
                </h3>
                {editingId && (
                    <button onClick={cancelEdit} className="text-sm text-rose-500 font-bold hover:underline">Cancelar Edição</button>
                )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Parte da Missa</label>
                <select 
                  value={prayerForm.category_id} 
                  onChange={e => setPrayerForm({...prayerForm, category_id: e.target.value})} 
                  className="w-full p-3 rounded-xl border-2 border-slate-100 dark:border-slate-800 dark:bg-slate-950 focus:border-amber-500 outline-none"
                >
                  {MASS_STRUCTURE.filter(s => !['leitura1', 'leitura2', 'salmo', 'evangelho', 'aclamacao'].includes(s.id)).map(s => (
                    <option key={s.id} value={s.id}>{s.title}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tempo Litúrgico</label>
                <select 
                  value={prayerForm.liturgical_season} 
                  onChange={e => setPrayerForm({...prayerForm, liturgical_season: e.target.value as LiturgicalSeason})} 
                  className="w-full p-3 rounded-xl border-2 border-slate-100 dark:border-slate-800 dark:bg-slate-950 focus:border-amber-500 outline-none"
                >
                  {SEASON_OPTIONS.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Título Curto</label>
                <input 
                  type="text" 
                  value={prayerForm.title} 
                  onChange={e => setPrayerForm({...prayerForm, title: e.target.value})} 
                  className="w-full p-3 rounded-xl border-2 border-slate-100 dark:border-slate-800 dark:bg-slate-950 focus:border-amber-500 outline-none" 
                  placeholder="Ex: Oração Eucarística II" 
                />
              </div>
            </div>

            <RichTextEditor
              value={prayerForm.content || ''}
              onChange={(content) => setPrayerForm(prev => ({ ...prev, content: String(content || "") }))}
              placeholder="Digite ou cole o texto da oração aqui..."
              minHeight="200px"
            />

            <button 
              onClick={savePrayer} 
              disabled={saving}
              className={`w-full flex justify-center items-center gap-2 ${saving ? 'bg-slate-400' : (editingId ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-amber-600 hover:bg-amber-700')} text-white font-bold py-4 rounded-xl shadow-lg transition-all active:scale-[0.98]`}
            >
              {saving ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Salvando...
                </>
              ) : (editingId ? 'Atualizar na Biblioteca' : 'Salvar na Biblioteca')}
            </button>
          </div>

          {/* Listagem com Filtro Duplo */}
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
              <h3 className="font-bold text-xl text-slate-800 dark:text-slate-100">Orações Registradas</h3>
              <div className="flex flex-wrap gap-2">
                <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="p-2 border rounded-lg text-xs font-bold outline-none dark:bg-slate-900">
                  <option value="all">Todas as Partes</option>
                  {MASS_STRUCTURE.filter(s => !['leitura1', 'leitura2', 'salmo', 'evangelho', 'aclamacao'].includes(s.id)).map(s => (
                    <option key={s.id} value={s.id}>{s.title}</option>
                  ))}
                </select>
                <select value={seasonFilter} onChange={e => setSeasonFilter(e.target.value)} className="p-2 border rounded-lg text-xs font-bold outline-none dark:bg-slate-900">
                  <option value="all">Todos os Tempos</option>
                  {SEASON_OPTIONS.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
                {filteredLibrary.length === 0 ? (
                  <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800">
                    <p className="text-slate-500">Nenhuma oração encontrada com os filtros selecionados.</p>
                  </div>
                ) : filteredLibrary.map(p => (
                <div key={p.id} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-between items-center hover:shadow-md transition-all">
                    <div className="flex-grow min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] uppercase font-black text-amber-600 tracking-wider">{getPartTitle(p.category_id)}</span>
                          <span className="text-[10px] uppercase font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">{p.liturgical_season}</span>
                        </div>
                        <h4 className="font-bold text-lg text-slate-800 dark:text-slate-100 truncate">{p.title}</h4>
                    </div>
                    <div className="flex gap-2 shrink-0 ml-4">
                        <button onClick={() => startEdit(p)} className="p-2 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 rounded-lg">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        </button>
                        <button onClick={() => removePrayer(p.id)} className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/30 rounded-lg">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </button>
                    </div>
                </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
