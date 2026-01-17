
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
      const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      return `${day} de ${months[parseInt(month) - 1]}`;
    } catch (e) {
      return dateString;
    }
  };

  const formatUpdatedAt = (isoString?: string) => {
    if (!isoString) return null;
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return null;
    }
  };

  return (
    <div className="space-y-10 animate-fadeIn">
      {massToDelete && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 dark:border-slate-800 animate-slideUp">
            <div className="p-8 text-center space-y-6">
              <div className="w-20 h-20 bg-rose-50 dark:bg-rose-950/30 rounded-full flex items-center justify-center mx-auto text-rose-500">
                <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-cinzel font-bold text-slate-800 dark:text-slate-100">Excluir?</h3>
                <p className="text-slate-500 dark:text-slate-400 font-medium">
                  "{massToDelete.title}"<br/>será removido permanentemente.
                </p>
              </div>
              <div className="flex flex-col gap-3">
                <button onClick={handleDeleteConfirm} className="w-full bg-rose-600 hover:bg-rose-700 text-white py-4 rounded-2xl font-bold shadow-lg transition-all active:scale-[0.98]">Confirmar Exclusão</button>
                <button onClick={() => setMassToDelete(null)} className="w-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 py-4 rounded-2xl font-bold transition-all">Cancelar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl font-cinzel font-bold text-slate-800 dark:text-slate-100">Celebrações</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm">Gerencie o repertório litúrgico da sua paróquia.</p>
        </div>
        <button
          onClick={() => navigate('/planner')}
          className="w-full sm:w-auto bg-amber-600 hover:bg-amber-700 text-white px-8 py-4 rounded-2xl shadow-xl shadow-amber-600/20 flex items-center justify-center gap-2 transition-all font-bold active:scale-95 group"
        >
          <svg className="w-5 h-5 group-hover:rotate-90 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Planejar Missa
        </button>
      </div>

      {masses.length === 0 ? (
        <div className="bg-white dark:bg-slate-900/50 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[3rem] p-20 text-center space-y-6 transition-colors group hover:border-amber-500/50">
          <div className="text-slate-200 dark:text-slate-800 flex justify-center group-hover:scale-110 transition-transform duration-500">
             <svg className="w-32 h-32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
             </svg>
          </div>
          <div className="space-y-2">
            <p className="text-slate-500 dark:text-slate-400 font-lora text-2xl italic">"Onde dois ou três estiverem reunidos..."</p>
            <p className="text-slate-400 dark:text-slate-500 font-medium">Inicie o seu primeiro planejamento litúrgico clicando no botão acima.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {masses.map((mass) => {
            const colorClasses = COLOR_MAP[mass.liturgicalColor] || 'bg-slate-500 text-white';
            const topBarClass = colorClasses.split(' ')[0] || 'bg-slate-500';
            const updatedTime = formatUpdatedAt(mass.updatedAt);
            
            return (
              <div key={mass.id} className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden flex flex-col hover:shadow-2xl hover:-translate-y-1 transition-all group">
                <div className={`h-1.5 ${topBarClass}`} />
                <div className="p-8 flex-grow space-y-4">
                  <div className="flex justify-between items-center">
                    <span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-widest ${colorClasses}`}>
                      {mass.liturgicalColor}
                    </span>
                    <span className="text-slate-400 dark:text-slate-500 text-xs font-bold font-cinzel">
                      {formatDisplayDate(mass.date)}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 leading-snug group-hover:text-amber-600 transition-colors">
                    {mass.title}
                  </h3>
                  <div className="pt-2 flex items-center justify-between border-t border-slate-50 dark:border-slate-800">
                    <p className="text-slate-400 dark:text-slate-500 text-[11px] font-bold uppercase tracking-wider">{mass.celebrant}</p>
                    {updatedTime && <p className="text-[10px] text-emerald-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">Sinc: {updatedTime}</p>}
                  </div>
                </div>
                <div className="px-6 py-4 bg-slate-50/50 dark:bg-slate-800/20 border-t border-slate-100 dark:border-slate-800 flex gap-3">
                  <button
                    onClick={() => navigate(`/reader/${mass.id}`)}
                    className="flex-grow bg-slate-900 dark:bg-amber-600 text-white py-3 rounded-xl text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-2"
                  >
                    Ler
                  </button>
                  <button
                    onClick={() => navigate(`/edit/${mass.id}`)}
                    className="p-3 text-slate-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-xl transition-all"
                    title="Editar"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setMassToDelete(mass)}
                    className="p-3 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all"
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
