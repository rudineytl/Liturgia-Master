
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MassPlan, LiturgicalColor } from '../types';
import { COLOR_MAP } from '../constants';

interface DashboardProps {
  masses: MassPlan[];
  onDelete: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ masses, onDelete }) => {
  const navigate = useNavigate();
  const [massToDelete, setMassToDelete] = useState<MassPlan | null>(null);

  const handleDeleteConfirm = () => {
    if (massToDelete) {
      onDelete(massToDelete.id);
      setMassToDelete(null);
    }
  };

  const formatDisplayDate = (dateString: string) => {
    if (!dateString) return '';
    try {
      const parts = dateString.split('-');
      if (parts.length !== 3) return dateString;
      const [year, month, day] = parts;
      return `${day}/${month}/${year}`;
    } catch (e) {
      return dateString;
    }
  };

  const formatUpdatedAt = (isoString?: string) => {
    if (!isoString) return null;
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('pt-BR', { 
        day: '2-digit', 
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).replace(',', ' às');
    } catch (e) {
      return null;
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {massToDelete && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 animate-slideUp">
            <div className="p-8 text-center space-y-6">
              <div className="w-20 h-20 bg-rose-50 dark:bg-rose-950/30 rounded-full flex items-center justify-center mx-auto text-rose-500">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              
              <div className="space-y-2">
                <h3 className="text-2xl font-cinzel font-bold text-slate-800 dark:text-slate-100">Excluir Missa?</h3>
                <p className="text-slate-500 dark:text-slate-400 font-medium">
                  Você está prestes a remover o planejamento: <br/>
                  <span className="text-slate-900 dark:text-slate-200 font-bold">"{massToDelete.title}"</span>.
                </p>
                <p className="text-xs text-rose-500 font-bold uppercase tracking-widest mt-2">Esta ação não pode ser desfeita.</p>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  onClick={handleDeleteConfirm}
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white py-4 rounded-2xl font-bold shadow-lg shadow-rose-200 dark:shadow-none transition-all active:scale-[0.98]"
                >
                  Sim, Excluir Planejamento
                </button>
                <button
                  onClick={() => setMassToDelete(null)}
                  className="w-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 py-4 rounded-2xl font-bold transition-all"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-cinzel font-bold text-slate-800 dark:text-slate-100">Seu Repertório</h2>
        <button
          onClick={() => navigate('/planner')}
          className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 transition-all font-semibold active:scale-95"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Novo Planejamento
        </button>
      </div>

      {masses.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-16 text-center space-y-4 transition-colors">
          <div className="text-slate-300 dark:text-slate-700 flex justify-center">
             <svg className="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
             </svg>
          </div>
          <p className="text-slate-500 dark:text-slate-400 font-lora text-xl">Nenhuma missa planejada ainda.</p>
          <p className="text-slate-400 dark:text-slate-500">Comece criando um planejamento para as celebrações.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {masses.map((mass) => {
            const colorClasses = COLOR_MAP[mass.liturgicalColor] || 'bg-slate-500 text-white';
            const topBarClass = colorClasses.split(' ')[0] || 'bg-slate-500';
            const updatedAtStr = formatUpdatedAt(mass.updatedAt);
            
            return (
              <div key={mass.id} className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col hover:shadow-md transition-all group">
                <div className={`h-2 ${topBarClass}`} />
                <div className="p-6 flex-grow">
                  <div className="flex justify-between items-start mb-4">
                    <span className={`text-xs px-2 py-1 rounded-full font-bold uppercase ${colorClasses}`}>
                      {mass.liturgicalColor || 'Comum'}
                    </span>
                    <span className="text-slate-400 dark:text-slate-500 text-sm font-medium">
                      {formatDisplayDate(mass.date)}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2 leading-tight group-hover:text-amber-700 dark:group-hover:text-amber-500 transition-colors">
                    {mass.title}
                  </h3>
                  <div className="space-y-1">
                    <p className="text-slate-500 dark:text-slate-400 text-sm line-clamp-1 italic">Presidida por: {mass.celebrant}</p>
                    {updatedAtStr && (
                      <p className="text-[10px] text-slate-400 uppercase tracking-tight">Sincronizado: {updatedAtStr}</p>
                    )}
                  </div>
                </div>
                <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 flex gap-2">
                  <button
                    onClick={() => navigate(`/reader/${mass.id}`)}
                    className="flex-grow bg-slate-800 dark:bg-slate-700 text-white py-2 rounded-lg text-sm font-semibold hover:bg-slate-900 dark:hover:bg-slate-600 transition-all flex items-center justify-center gap-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    Exibir
                  </button>
                  <button
                    onClick={() => navigate(`/edit/${mass.id}`)}
                    className="p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-all"
                    title="Editar"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setMassToDelete(mass)}
                    className="p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-all"
                    title="Excluir"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
