
import { LiturgicalColor, LiturgicalSeason } from './types';

export const COLOR_MAP: Record<LiturgicalColor, string> = {
  [LiturgicalColor.GREEN]: 'bg-emerald-700 text-white',
  [LiturgicalColor.WHITE]: 'bg-slate-100 text-slate-800 border-2 border-slate-200',
  [LiturgicalColor.PURPLE]: 'bg-indigo-900 text-white',
  [LiturgicalColor.RED]: 'bg-rose-700 text-white',
  [LiturgicalColor.ROSE]: 'bg-pink-300 text-pink-900',
};

export const COLOR_BORDER_MAP: Record<LiturgicalColor, string> = {
  [LiturgicalColor.GREEN]: 'border-emerald-700',
  [LiturgicalColor.WHITE]: 'border-slate-300',
  [LiturgicalColor.PURPLE]: 'border-indigo-900',
  [LiturgicalColor.RED]: 'border-rose-700',
  [LiturgicalColor.ROSE]: 'border-pink-300',
};

export const SEASON_OPTIONS = Object.values(LiturgicalSeason);

export const MASS_STRUCTURE = [
  // RITOS INICIAIS
  { id: 'ant-ent', title: 'Antífona de Entrada', type: 'INTRODUCTORY' },
  { id: 'saudacao', title: 'Saudação Inicial', type: 'INTRODUCTORY' },
  { id: 'ato-pen', title: 'Ato Penitencial', type: 'INTRODUCTORY' },
  { id: 'kyrie', title: 'Kyrie Eleison', type: 'INTRODUCTORY' },
  { id: 'gloria', title: 'Glória', type: 'INTRODUCTORY' },
  { id: 'coleta', title: 'Oração da Coleta', type: 'INTRODUCTORY' },
  
  // LITURGIA DA PALAVRA
  { id: 'leitura1', title: 'Primeira Leitura', type: 'WORD' },
  { id: 'salmo', title: 'Salmo Responsorial', type: 'WORD' },
  { id: 'leitura2', title: 'Segunda Leitura', type: 'WORD' },
  { id: 'aclamacao', title: 'Aclamação ao Evangelho', type: 'WORD' },
  { id: 'evangelho', title: 'Evangelho', type: 'WORD' },
  { id: 'homilia', title: 'Homilia', type: 'WORD' },
  { id: 'credo', title: 'Profissão de Fé', type: 'WORD' },
  { id: 'prece-fiel', title: 'Preces dos Fiéis', type: 'WORD' },
  
  // LITURGIA EUCARÍSTICA
  { id: 'ant-ofert', title: 'Antífona do Ofertório', type: 'EUCHARIST' },
  { id: 'or-oferendas', title: 'Oração sobre as Oferendas', type: 'EUCHARIST' },

  // ORAÇÃO EUCARÍSTICA
  { id: 'prefacio', title: 'Prefácio', type: 'ORDINARY' },
  { id: 'santus', title: 'Santo', type: 'ORDINARY' },
  { id: 'or-eucaristica', title: 'Oração Eucarística', type: 'ORDINARY' },

  // RITOS DA COMUNHÃO
  { id: 'pai-nosso', title: 'Rito do Pai Nosso', type: 'ORDINARY' },
  { id: 'paz', title: 'Saudação da Paz', type: 'ORDINARY' },
  { id: 'cordeiro', title: 'Cordeiro de Deus', type: 'ORDINARY' },
  { id: 'comunhao-rito', title: 'Rito da Comunhão', type: 'ORDINARY' },
  { id: 'ant-comunhao', title: 'Antífona da Comunhão', type: 'EUCHARIST' },
  { id: 'or-pos-comunhao', title: 'Oração após a Comunhão', type: 'EUCHARIST' },

  // RITOS FINAIS
  { id: 'avisos', title: 'Avisos Paroquiais', type: 'FINAL' },
  { id: 'bencao', title: 'Bênção Final', type: 'FINAL' },
  { id: 'despedida', title: 'Despedida', type: 'FINAL' },
];
