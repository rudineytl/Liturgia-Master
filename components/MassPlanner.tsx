
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MassPlan, LiturgicalColor, MassPart, MassPartType, GlobalSettings, PrayerOption, LiturgicalSeason } from '../types';
import { fetchLiturgicalSuggestions } from '../services/geminiService';
import { MASS_STRUCTURE } from '../constants';
import RichTextEditor from './RichTextEditor';

interface MassPlannerProps {
  onSave: (mass: MassPlan) => Promise<void>;
  masses: MassPlan[];
  settings: GlobalSettings;
  prayerLibrary: PrayerOption[];
}

const MassPlanner: React.FC<MassPlannerProps> = ({ onSave, masses, settings, prayerLibrary }) => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [modalPart, setModalPart] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [massData, setMassData] = useState<Partial<MassPlan>>({
    date: new Date().toISOString().split('T')[0],
    celebrant: settings.celebrantDefault || '',
    liturgicalColor: LiturgicalColor.GREEN,
    liturgicalSeason: LiturgicalSeason.TEMPO_COMUM,
    title: '',
    parts: MASS_STRUCTURE.map(s => ({
      id: s.id,
      title: s.title,
      content: '',
      selected: false,
      type: (MassPartType as any)[s.type] || s.type
    }))
  });

  useEffect(() => {
    if (id) {
      const existingMass = masses.find(m => m.id === id);
      if (existingMass) {
        const allParts = MASS_STRUCTURE.map(s => {
          let found = existingMass.parts.find(p => p.id === s.id);
          if (!found && s.id === 'or-eucaristica') {
            found = existingMass.parts.find(p => p.id.startsWith('or-eucaristica-'));
          }
          return found ? { ...found, id: s.id, selected: true } : {
            id: s.id,
            title: s.title,
            content: '',
            selected: false,
            type: (MassPartType as any)[s.type] || s.type
          };
        });
        setMassData({ ...existingMass, parts: allParts });
      }
    }
  }, [id, masses]);

  const handleSuggestion = async () => {
    if (!massData.date) {
      setError("Por favor, selecione uma data primeiro.");
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const suggestion = await fetchLiturgicalSuggestions(massData.date);
      setMassData(prev => {
        const updatedParts = prev.parts?.map(part => {
          const found = suggestion.parts.find(suggestedPart => {
            const sTitle = String(suggestedPart.title).toLowerCase().trim();
            const pId = part.id;
            
            if (pId === 'evangelho') {
              const isEvangelho = sTitle.includes('evangelho');
              const isNotAclamacao = !sTitle.includes('aclamação') && !sTitle.includes('aclamacao') && !sTitle.includes('aleluia');
              return isEvangelho && isNotAclamacao;
            }
            
            if (pId === 'aclamacao') {
              return sTitle.includes('aclamação') || sTitle.includes('aclamacao') || sTitle.includes('aleluia');
            }

            const pTitle = String(part.title).toLowerCase().trim();
            return sTitle === pTitle || sTitle.includes(pTitle) || pTitle.includes(sTitle);
          });

          if (found) {
            const contentStr = String(found.content || "");
            const cleanContent = contentStr.replace(/\\n/g, '\n').replace(/\n/g, '<br />');
            return { ...part, content: cleanContent, selected: true };
          }
          return part;
        });

        return {
          ...prev,
          title: String(suggestion.title || ""),
          liturgicalColor: (suggestion.color as LiturgicalColor) || prev.liturgicalColor,
          liturgicalSeason: String(suggestion.season || ""),
          parts: updatedParts
        };
      });
    } catch (err: any) {
      console.error("Erro no Planner:", err);
      const msg = err?.message || "Falha na sincronização litúrgica.";
      setError(typeof msg === 'string' ? msg : "Erro inesperado.");
    } finally {
      setLoading(false);
    }
  };

  const selectFromLibrary = (prayer: PrayerOption) => {
    setMassData(prev => ({
      ...prev,
      parts: prev.parts?.map(p => p.id === modalPart ? { ...p, content: String(prayer.content || ""), selected: true } : p)
    }));
    setModalPart(null);
  };

  const handleSave = async () => {
    if (!massData.title || !massData.date) {
        setError("Preencha o título e data da missa.");
        return;
    }

    setLoading(true);
    setError(null);

    try {
      const payload: MassPlan = {
        id: massData.id || crypto.randomUUID(),
        date: massData.date!,
        title: massData.title!,
        liturgicalSeason: massData.liturgicalSeason || LiturgicalSeason.TEMPO_COMUM,
        celebrant: massData.celebrant || 'Celebrante',
        liturgicalColor: massData.liturgicalColor || LiturgicalColor.GREEN,
        parts: (massData.parts || []).filter(p => p.selected)
      };

      // Aguarda a persistência real no Supabase
      await onSave(payload);
      
      setShowSuccess(true);
      // Navegação só ocorre após sucesso garantido
      setTimeout(() => navigate('/'), 1200);
    } catch (err: any) {
      console.error("Erro ao salvar missa:", err);
      const msg = err?.message || err?.details || "Erro desconhecido ao salvar no banco de dados.";
      setError(`Falha ao salvar: ${msg}`);
      setLoading(false);
    }
  };

  const filteredLibrary = modalPart ? prayerLibrary.filter(p => {
    const isCategory = p.category_id === modalPart;
    const currentSeason = String(massData.liturgicalSeason || '').toLowerCase();
    const prayerSeason = String(p.liturgical_season || '').toLowerCase();
    const isSeasonMatch = currentSeason.includes(prayerSeason) || prayerSeason.includes(currentSeason) || prayerSeason === 'tempo comum';
    return isCategory && isSeasonMatch;
  }) : [];

  const currentPartTitle = MASS_STRUCTURE.find(s => s.id === modalPart)?.title;

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-32 animate-slideUp">
      {modalPart && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <div>
                <h3 className="font-bold text-xl">Biblioteca: {currentPartTitle}</h3>
                <p className="text-[10px] text-amber-600 font-bold uppercase tracking-widest">Sugeridos para {massData.liturgicalSeason}</p>
              </div>
              <button onClick={() => setModalPart(null)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-3">
              {filteredLibrary.length === 0 ? (
                <div className="text-center py-10 opacity-50">
                   Nenhuma oração específica encontrada para este tempo litúrgico.
                </div>
              ) : (
                filteredLibrary.map(p => (
                  <button key={p.id} onClick={() => selectFromLibrary(p)} className="w-full text-left p-4 rounded-xl border-2 border-slate-100 dark:border-slate-800 hover:border-amber-500 transition-all">
                    <h4 className="font-bold">{p.title}</h4>
                    <div className="text-xs text-slate-500 italic mt-1" dangerouslySetInnerHTML={{ __html: String(p.content || "").substring(0, 80) + '...' }} />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {showSuccess && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[200] bg-emerald-600 text-white px-8 py-4 rounded-2xl shadow-2xl font-bold animate-bounce flex items-center gap-3">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
          Sincronizado com Sucesso!
        </div>
      )}

      {error && (
        <div className="bg-rose-50 dark:bg-rose-950/30 border-2 border-rose-200 dark:border-rose-900/50 text-rose-600 p-4 rounded-2xl flex items-center gap-3 animate-shake">
          <svg className="w-6 h-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          <span className="font-medium">{error}</span>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-8 space-y-6 border border-slate-100 dark:border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Data da Missa</label>
            <div className="flex gap-2">
              <input 
                type="date" 
                value={massData.date} 
                disabled={loading}
                onChange={e => setMassData({...massData, date: e.target.value})} 
                className={`flex-grow p-4 border-2 rounded-xl dark:bg-slate-950 dark:border-slate-800 outline-none focus:border-amber-500 transition-all ${loading ? 'opacity-50 cursor-not-allowed bg-slate-50' : ''}`} 
              />
              <button
                onClick={handleSuggestion}
                disabled={loading || !massData.date}
                className={`px-6 rounded-xl font-bold flex items-center gap-2 transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${loading ? 'bg-slate-200 text-slate-500' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-200 dark:shadow-none'}`}
                title="Sincronizar liturgia diária da CNBB para esta data"
              >
                {loading && !showSuccess ? (
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" /></svg>
                )}
                <span className="hidden sm:inline">Sincronizar</span>
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Tempo Litúrgico (Auto)</label>
            <input type="text" readOnly value={String(massData.liturgicalSeason || "")} className="w-full p-4 border-2 rounded-xl bg-slate-50 dark:bg-slate-900 dark:border-slate-800 outline-none italic text-slate-500" />
          </div>
        </div>
        <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Título da Celebração</label>
            <input type="text" value={String(massData.title || "")} onChange={e => setMassData({...massData, title: e.target.value})} className="w-full p-4 border-2 rounded-xl dark:bg-slate-950 dark:border-slate-800 outline-none focus:border-amber-500" placeholder="Ex: XX Domingo do Tempo Comum" />
        </div>
      </div>

      <div className="space-y-6">
        {MASS_STRUCTURE.map(structureItem => {
          const part = massData.parts?.find(p => p.id === structureItem.id);
          const isAiManaged = ['leitura1', 'leitura2', 'salmo', 'evangelho', 'aclamacao'].includes(structureItem.id);
          if (!part) return null;

          return (
            <div key={part.id} className={`bg-white dark:bg-slate-900 rounded-2xl border-2 transition-all ${part.selected ? 'border-amber-500 shadow-md' : 'border-slate-100 dark:border-slate-800 opacity-60'}`}>
              <div className="px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-4 cursor-pointer" onClick={() => setMassData({...massData, parts: massData.parts?.map(p => p.id === part.id ? {...p, selected: !p.selected} : p)})}>
                  <div className={`w-5 h-5 rounded border-2 ${part.selected ? 'bg-amber-500 border-amber-500' : 'border-slate-300'}`}>
                    {part.selected && <svg className="text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" /></svg>}
                  </div>
                  <span className="font-bold text-slate-800 dark:text-slate-100">{part.title}</span>
                </div>
                {!isAiManaged && part.selected && (
                  <button onClick={() => setModalPart(part.id)} className="text-xs font-bold text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors">
                    BIBLIOTECA
                  </button>
                )}
              </div>
              {part.selected && (
                <div className="px-6 pb-6">
                  <RichTextEditor
                    value={String(part.content || '')}
                    onChange={(content) => setMassData({
                      ...massData,
                      parts: massData.parts?.map(p => p.id === part.id ? { ...p, content: String(content) } : p)
                    })}
                    placeholder="Texto litúrgico..."
                    minHeight="120px"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t p-4 flex justify-center z-50">
        <button 
          onClick={handleSave} 
          disabled={loading} 
          className="w-full max-w-md bg-amber-600 hover:bg-amber-700 text-white py-4 rounded-2xl font-bold shadow-xl transition-all active:scale-95 disabled:opacity-70 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              Sincronizando...
            </>
          ) : (
            id ? 'Atualizar Missa' : 'Salvar Planejamento'
          )}
        </button>
      </div>
    </div>
  );
};

export default MassPlanner;
