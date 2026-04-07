import { create } from 'zustand';
import { Lead, Theme, Language } from '../types';
import { mockLeads } from '../data/mockData';

const PREMADE_THEMES: Theme[] = [
  {
    id: 'web-dev',
    title: 'Разработка сайта',
    keywords: {
      ru: ['нужен сайт', 'сделать сайт', 'заказать сайт', 'создать сайт', 'разработка сайта'],
      ua: ['потрібен сайт', 'зробити сайт', 'замовити сайт', 'створити сайт', 'розробка сайту']
    },
    minusWords: ['сам', 'самому', 'бесплатно', 'курс', 'как сделать', 'github', 'stackoverflow']
  },
  {
    id: 'web-design',
    title: 'Веб-дизайн',
    keywords: {
      ru: ['нужен дизайнер', 'дизайн сайта', 'заказать дизайн', 'ui ux дизайн', 'макет сайта'],
      ua: ['потрібен дизайнер', 'дизайн сайту', 'замовити дизайн', 'ui ux дизайн', 'макет сайту']
    },
    minusWords: ['портфолио', 'мой проект', 'behance', 'dribbble', 'figma урок', 'вакансия']
  },
  {
    id: 'web-fix',
    title: 'Фикс/поддержка сайта',
    keywords: {
      ru: ['сломался сайт', 'не работает сайт', 'ошибка на сайте', 'помогите с сайтом', 'wordpress ошибка'],
      ua: ['зламався сайт', 'не працює сайт', 'помилка на сайті', 'допоможіть з сайтом', 'wordpress помилка']
    },
    minusWords: ['сам починил', 'решил проблему', 'stackoverflow', 'github issue', 'хостинг техподдержка']
  }
];

export const GLOBAL_MINUS_RU = [
  'бесплатно', 'даром', 'сам', 'самому', 'своими руками', 
  'курс', 'обучение', 'туториал', 'урок', 'учусь', 'студент', 
  'дипломная', 'пет-проект', 'практика', 'вакансия', 
  'ищу работу', 'стажировка', 'джун', 'junior', 
  'как сделать', 'как установить', 'как настроить'
];

export const GLOBAL_MINUS_UA = [
  'безкоштовно', 'даром', 'сам', 'самому', 'своїми руками',
  'курс', 'навчання', 'туторіал', 'урок', 'навчаюсь', 'студент',
  'дипломна', 'пет-проект', 'практика', 'портфоліо', 'вакансія', 
  'шукаю роботу', 'стажування', 'джун', 'junior',
  'як зробити', 'як встановити', 'як налаштувати'
];

interface LeadsState {
  leads: Lead[];
  setLeads: (leads: Lead[]) => void;
  updateLeadStatus: (id: string, status: Lead['status']) => void;
}

export const useLeadsStore = create<LeadsState>((set) => ({
  leads: mockLeads,
  setLeads: (leads) => set({ leads }),
  updateLeadStatus: (id, status) => set((state) => ({
    leads: state.leads.map((l) => l.id === id ? { ...l, status } : l)
  })),
}));

interface PipelineState {
  columns: { id: Lead['status']; title: string }[];
}

export const usePipelineStore = create<PipelineState>(() => ({
  columns: [
    { id: 'Scraped', title: 'Scraped' },
    { id: 'Scored', title: 'Scored' },
    { id: 'Qualified', title: 'Qualified' },
    { id: 'Contacted', title: 'Contacted' },
    { id: 'Replied', title: 'Replied' },
    { id: 'Converted', title: 'Converted' },
  ],
}));

interface SettingsState {
  claudeKey: string;
  telegramToken: string;
  metaLogin: string;
  metaPass: string;
  xLogin: string;
  xPass: string;
  liLogin: string;
  liPass: string;
  minScore: number;
  themes: Theme[];
  selectedThemeIds: string[];
  activeLanguages: Language[];
  globalMinusWords: string[];
  oneThemePerSession: boolean;
  randomizeKeys: boolean;
  refreshMin: number;
  refreshMax: number;
  platforms: string[];
  emailAlerts: boolean;
  telegramAlerts: boolean;
  dailyDigest: boolean;
  digestEmail: string;
  dataRetention: string;
  setClaudeKey: (key: string) => void;
  setTelegramToken: (token: string) => void;
  setMetaLogin: (login: string) => void;
  setMetaPass: (pass: string) => void;
  setXLogin: (login: string) => void;
  setXPass: (pass: string) => void;
  setLiLogin: (login: string) => void;
  setLiPass: (pass: string) => void;
  setMinScore: (score: number) => void;
  setThemes: (themes: Theme[]) => void;
  setSelectedThemeIds: (ids: string[]) => void;
  setActiveLanguages: (langs: Language[]) => void;
  setGlobalMinusWords: (words: string[]) => void;
  resetGlobalMinusWords: () => void;
  setOneThemePerSession: (enabled: boolean) => void;
  setRandomizeKeys: (enabled: boolean) => void;
  addCustomTheme: (theme: Theme) => void;
  setRefreshRange: (min: number, max: number) => void;
  setPlatforms: (platforms: string[]) => void;
  setEmailAlerts: (enabled: boolean) => void;
  setTelegramAlerts: (enabled: boolean) => void;
  setDailyDigest: (enabled: boolean) => void;
  setDigestEmail: (email: string) => void;
  setDataRetention: (days: string) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  claudeKey: 'sk-ant-••••••••••••••••',
  telegramToken: '6829••••••••••••••••',
  metaLogin: '',
  metaPass: '',
  xLogin: '',
  xPass: '',
  liLogin: '',
  liPass: '',
  minScore: 7,
  themes: PREMADE_THEMES,
  selectedThemeIds: ['web-dev'],
  activeLanguages: ['ru'],
  globalMinusWords: GLOBAL_MINUS_RU,
  oneThemePerSession: true,
  randomizeKeys: true,
  refreshMin: 30,
  refreshMax: 120,
  platforms: ['LinkedIn'],
  emailAlerts: true,
  telegramAlerts: true,
  dailyDigest: false,
  digestEmail: 'admin@swarm-ai.com',
  dataRetention: '90',
  setClaudeKey: (claudeKey) => set({ claudeKey }),
  setTelegramToken: (telegramToken) => set({ telegramToken }),
  setMetaLogin: (metaLogin) => set({ metaLogin }),
  setMetaPass: (metaPass) => set({ metaPass }),
  setXLogin: (xLogin) => set({ xLogin }),
  setXPass: (xPass) => set({ xPass }),
  setLiLogin: (liLogin) => set({ liLogin }),
  setLiPass: (liPass) => set({ liPass }),
  setMinScore: (minScore) => set({ minScore }),
  setThemes: (themes) => set({ themes }),
  setSelectedThemeIds: (selectedThemeIds) => set({ selectedThemeIds }),
  setActiveLanguages: (activeLanguages) => set((state) => {
    let newMinusWords = [...state.globalMinusWords];
    if (activeLanguages.includes('ua')) {
      // Add UA words if not already present
      const toAdd = GLOBAL_MINUS_UA.filter(w => !newMinusWords.includes(w));
      newMinusWords = [...newMinusWords, ...toAdd];
    } else {
      // Remove UA words
      newMinusWords = newMinusWords.filter(w => !GLOBAL_MINUS_UA.includes(w));
    }
    return { activeLanguages, globalMinusWords: newMinusWords };
  }),
  setGlobalMinusWords: (globalMinusWords) => set({ globalMinusWords }),
  resetGlobalMinusWords: () => set((state) => {
    let words = [...GLOBAL_MINUS_RU];
    if (state.activeLanguages.includes('ua')) {
      words = [...words, ...GLOBAL_MINUS_UA];
    }
    return { globalMinusWords: Array.from(new Set(words)) };
  }),
  setOneThemePerSession: (oneThemePerSession) => set({ oneThemePerSession }),
  setRandomizeKeys: (randomizeKeys) => set({ randomizeKeys }),
  addCustomTheme: (theme) => set((state) => ({ 
    themes: [...state.themes, theme],
    selectedThemeIds: [...state.selectedThemeIds, theme.id]
  })),
  setRefreshRange: (refreshMin, refreshMax) => set({ refreshMin, refreshMax }),
  setPlatforms: (platforms) => set({ platforms }),
  setEmailAlerts: (emailAlerts) => set({ emailAlerts }),
  setTelegramAlerts: (telegramAlerts) => set({ telegramAlerts }),
  setDailyDigest: (dailyDigest) => set({ dailyDigest }),
  setDigestEmail: (digestEmail) => set({ digestEmail }),
  setDataRetention: (dataRetention) => set({ dataRetention }),
}));
