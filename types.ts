
export enum LiturgicalColor {
  GREEN = 'Verde',
  WHITE = 'Branco',
  PURPLE = 'Roxo',
  RED = 'Vermelho',
  ROSE = 'Rosa'
}

export enum LiturgicalSeason {
  ADVENTO = 'Advento',
  NATAL = 'Natal',
  QUARESMA = 'Quaresma',
  SEMANA_SANTA = 'Semana Santa',
  PASCOA = 'Páscoa',
  TEMPO_COMUM = 'Tempo Comum',
  SOLENIDADES = 'Solenidades e Festas'
}

export enum MassPartType {
  INTRODUCTORY = 'Ritos Iniciais',
  WORD = 'Liturgia da Palavra',
  EUCHARIST = 'Liturgia Eucarística',
  ORDINARY = 'Ordinário da Missa',
  FINAL = 'Ritos Finais'
}

export interface MassPart {
  id: string;
  title: string;
  content: string;
  selected: boolean;
  type: MassPartType;
}

export interface MassPlan {
  id: string;
  date: string;
  title: string;
  liturgicalSeason: string;
  liturgicalColor: LiturgicalColor;
  parts: MassPart[];
  celebrant: string;
  updatedAt?: string;
}

export interface GlobalSettings {
  celebrantDefault: string;
  popeName: string;
  bishopName: string;
}

export interface PrayerOption {
  id: string;
  category_id: string;
  liturgical_season: LiturgicalSeason;
  title: string;
  content: string;
}

export interface LiturgicalSuggestion {
  color: LiturgicalColor;
  season: string;
  title: string;
  parts: {
    title: string;
    content: string;
    type: MassPartType;
  }[];
}
