
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MassPlan, GlobalSettings } from '../types';
import { COLOR_MAP, COLOR_BORDER_MAP } from '../constants';

interface MassReaderProps {
  masses: MassPlan[];
  settings: GlobalSettings;
  fontSize: number;
}

const MassReader: React.FC<MassReaderProps> = ({ masses, settings, fontSize }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const mass = masses.find(m => m.id === id);

  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(mass?.parts.map(p => p.id) || [])
  );

  if (!mass) return <div className="p-20 text-center">Missa não encontrada.</div>;

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  const renderContent = (content: any) => {
    if (!content) return '';
    const contentStr = typeof content === 'string' ? content : String(content);
    
    let text = contentStr.replace(/\\n/g, '\n').replace(/\n/g, '<br />');
    
    if (settings.popeName) {
      text = text.replace(/Papa/gi, `Papa <span class="text-rose-600 font-bold">(${settings.popeName})</span>`);
    }
    if (settings.bishopName) {
      text = text.replace(/Bispo/gi, `Bispo <span class="text-rose-600 font-bold">(${settings.bishopName})</span>`);
    }
    return <div dangerouslySetInnerHTML={{ __html: text }} />;
  };

  const downloadOfflineVersion = () => {
    const htmlContent = `
<!DOCTYPE html>
<html lang="pt-BR" class="light">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${mass.title} - Liturgia Master Offline</title>
    <style>
        :root {
            --bg: #f8fafc;
            --card-bg: #ffffff;
            --text: #1e293b;
            --text-secondary: #64748b;
            --accent: #b45309;
            --border: #f1f5f9;
            --control-bg: #1e293b;
            --control-text: #ffffff;
        }
        html.dark {
            --bg: #020617;
            --card-bg: #0f172a;
            --text: #f1f5f9;
            --text-secondary: #94a3b8;
            --accent: #f59e0b;
            --border: #1e293b;
            --control-bg: #f1f5f9;
            --control-text: #0f172a;
        }
        body { 
            font-family: 'Inter', sans-serif; 
            background: var(--bg); 
            color: var(--text); 
            padding: 20px; 
            transition: all 0.3s ease;
            margin: 0;
        }
        .container { 
            max-width: 900px; 
            margin: 20px auto 150px auto; 
            background: var(--card-bg); 
            padding: 40px md:80px; 
            border-radius: 40px; 
            box-shadow: 0 20px 50px rgba(0,0,0,0.1); 
            transition: all 0.3s ease;
        }
        h1 { font-family: 'Cinzel', serif; text-align: center; font-size: 3rem; margin: 20px 0; }
        .metadata { text-align: center; text-transform: uppercase; font-weight: bold; color: var(--text-secondary); letter-spacing: 1px; }
        .part { margin-bottom: 50px; border-bottom: 2px solid var(--border); padding-bottom: 30px; }
        .part-title { font-family: 'Cinzel', serif; font-weight: bold; color: var(--accent); text-transform: uppercase; letter-spacing: 2px; font-size: 1.2rem; }
        .content { font-family: 'Lora', serif; line-height: 1.6; margin-top: 20px; }
        
        /* MAGIC BAR CONTROLS */
        .controls { 
            position: fixed; 
            bottom: 30px; 
            left: 50%; 
            transform: translateX(-50%) translateY(0);
            background: var(--control-bg); 
            color: var(--control-text); 
            padding: 12px 25px; 
            border-radius: 50px; 
            display: flex; 
            align-items: center;
            gap: 20px; 
            box-shadow: 0 10px 40px rgba(0,0,0,0.4);
            z-index: 1000;
            transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease;
            white-space: nowrap;
        }
        
        /* Classe para ocultar a barra */
        .controls.hidden-bar {
            transform: translateX(-50%) translateY(120px);
            opacity: 0;
            pointer-events: none;
        }

        .btn { 
            border: none; 
            background: rgba(128,128,128,0.1); 
            color: inherit; 
            font-weight: bold; 
            cursor: pointer; 
            padding: 8px 15px;
            border-radius: 10px;
            font-size: 14px;
            transition: opacity 0.2s;
        }
        .btn:hover { opacity: 0.8; }
        .font-display { font-weight: 800; font-family: monospace; min-width: 30px; text-align: center; font-size: 18px; color: var(--accent); }
        
        @media print { 
            .controls { display: none; } 
            .container { box-shadow: none; border-radius: 0; width: 100%; max-width: 100%; margin: 0; padding: 0; } 
            body { background: white !important; color: black !important; }
        }
        @media (max-width: 600px) {
            .container { padding: 25px; border-radius: 20px; }
            h1 { font-size: 2rem; }
            .controls { bottom: 20px; gap: 10px; padding: 10px 15px; }
        }
    </style>
    <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700&family=Lora&family=Inter:wght@400;700&display=swap" rel="stylesheet">
</head>
<body>
    <div class="container" id="readerBody" style="font-size: ${fontSize}px">
        <p class="metadata">${mass.liturgicalSeason} • ${mass.celebrant}</p>
        <h1>${mass.title}</h1>
        <div style="margin-top: 50px;">
            ${mass.parts.map(p => `
                <div class="part">
                    <div class="part-title">${p.title}</div>
                    <div class="content">${String(p.content || "").replace(/\\n/g, '<br />').replace(/\n/g, '<br />')}</div>
                </div>
            `).join('')}
        </div>
        <p style="text-align: center; margin-top: 100px; font-family: 'Cinzel'; opacity: 0.3;">A.M.D.G.</p>
    </div>

    <div class="controls" id="magicBar">
        <div style="display: flex; align-items: center; gap: 8px;">
            <button class="btn" onclick="adjust(-4)">A-</button>
            <span class="font-display" id="sizeDisplay">${fontSize}</span>
            <button class="btn" onclick="adjust(4)">A+</button>
        </div>
        <div style="width: 1px; height: 20px; background: currentColor; opacity: 0.2;"></div>
        <button class="btn" onclick="toggleTheme()" id="themeBtn">MODO ESCURO</button>
        <button class="btn" onclick="window.print()" style="background: var(--accent); color: white;">IMPRIMIR</button>
    </div>

    <script>
        let size = ${fontSize};
        let lastScrollY = window.scrollY;
        const magicBar = document.getElementById('magicBar');

        // Lógica da Barra Mágica (Ocultar ao rolar para baixo)
        window.addEventListener('scroll', () => {
            const currentScrollY = window.scrollY;
            
            if (currentScrollY > lastScrollY && currentScrollY > 100) {
                // Rolar para baixo - Oculta
                magicBar.classList.add('hidden-bar');
            } else {
                // Rolar para cima - Mostra
                magicBar.classList.remove('hidden-bar');
            }
            lastScrollY = currentScrollY;
        }, { passive: true });

        function adjust(val) {
            size = Math.max(12, Math.min(100, size + val));
            document.getElementById('readerBody').style.fontSize = size + 'px';
            document.getElementById('sizeDisplay').innerText = size;
        }

        function toggleTheme() {
            const html = document.documentElement;
            const btn = document.getElementById('themeBtn');
            if (html.classList.contains('dark')) {
                html.classList.remove('dark');
                btn.innerText = 'MODO ESCURO';
            } else {
                html.classList.add('dark');
                btn.innerText = 'MODO CLARO';
            }
        }
    </script>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Missa_${mass.date}_${mass.title.replace(/\s+/g, '_')}.html`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const liturgicalColorClasses = COLOR_MAP[mass.liturgicalColor] || 'bg-slate-500 text-white';
  const borderClass = COLOR_BORDER_MAP[mass.liturgicalColor] || 'border-slate-500';

  return (
    <div className="max-w-5xl mx-auto pb-40 animate-fadeIn">
      <div className="mb-8 flex justify-between items-center">
        <button onClick={() => navigate('/')} className="flex items-center gap-2 px-5 py-2.5 bg-white dark:bg-slate-900 shadow-sm border dark:border-slate-800 rounded-2xl transition-all font-bold text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Sair
        </button>
        
        <button onClick={downloadOfflineVersion} className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 text-white shadow-lg rounded-2xl hover:bg-slate-700 transition-all font-bold text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          Salvar Offline (.html)
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[3rem] shadow-2xl p-8 md:p-20 border-t-[12px] border-slate-900 dark:border-amber-600">
        <div className="text-center space-y-6 mb-20">
          <span className={`px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest ${liturgicalColorClasses}`}>
            {mass.liturgicalColor}
          </span>
          <h1 className="text-4xl md:text-6xl font-cinzel font-bold text-slate-900 dark:text-white">{mass.title}</h1>
          <p className="font-lora text-lg italic text-slate-500">{mass.celebrant} • {mass.liturgicalSeason}</p>
        </div>

        <div className="space-y-12">
          {mass.parts.map((part) => {
            const isExpanded = expandedSections.has(part.id);
            return (
              <section key={part.id} className="border-b border-slate-100 dark:border-slate-800 pb-8 last:border-0">
                <button onClick={() => toggleSection(part.id)} className="w-full flex items-center justify-between py-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl px-4 transition-all">
                  <div className="flex items-center gap-4">
                    <div className={`h-8 w-1.5 rounded-full ${isExpanded ? borderClass.replace('border-', 'bg-') : 'bg-slate-200'}`} />
                    <h3 className={`text-xl font-cinzel font-bold uppercase tracking-widest ${isExpanded ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400'}`}>{part.title}</h3>
                  </div>
                  <svg className={`w-6 h-6 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </button>
                {isExpanded && (
                  <div className="mt-8 font-lora text-slate-900 dark:text-slate-100 px-4" style={{ fontSize: `${fontSize}px` }}>
                    {renderContent(part.content)}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MassReader;
