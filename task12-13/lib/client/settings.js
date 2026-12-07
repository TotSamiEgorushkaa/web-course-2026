import { isValidIsoDate } from './dates.js';

const FILTERS_KEY = 'zenMoney:filters';
const THEME_KEY = 'zenMoney:theme';

export const EMPTY_FILTERS = Object.freeze({ categoryId: '', type: '', from: '', to: '' });

function normalizeFilters(value) {
  const source = value !== null && typeof value === 'object' ? value : {};
  const categoryId = String(source.categoryId ?? '');
  const type = String(source.type ?? '');
  const from = String(source.from ?? '');
  const to = String(source.to ?? '');

  return {
    categoryId: /^\d+$/.test(categoryId) ? categoryId : '',
    type: type === 'income' || type === 'expense' ? type : '',
    from: isValidIsoDate(from) ? from : '',
    to: isValidIsoDate(to) ? to : ''
  };
}

export class SettingsStore {
  #getStorage;

  constructor(getStorage) {
    this.#getStorage = getStorage;
  }

  loadFilters() {
    try {
      const raw = this.#getStorage().getItem(FILTERS_KEY);
      return raw === null ? { ...EMPTY_FILTERS } : normalizeFilters(JSON.parse(raw));
    } catch (error) {
      console.warn('Не удалось прочитать сохранённые фильтры:', error);
      return { ...EMPTY_FILTERS };
    }
  }

  saveFilters(filters) {
    try {
      this.#getStorage().setItem(FILTERS_KEY, JSON.stringify(normalizeFilters(filters)));
    } catch (error) {
      console.warn('Не удалось сохранить фильтры:', error);
    }
  }

  loadTheme() {
    try {
      const theme = this.#getStorage().getItem(THEME_KEY);
      return theme === 'dark' || theme === 'light' ? theme : null;
    } catch (error) {
      console.warn('Не удалось прочитать тему:', error);
      return null;
    }
  }

  saveTheme(theme) {
    try {
      this.#getStorage().setItem(THEME_KEY, theme);
    } catch (error) {
      console.warn('Не удалось сохранить тему:', error);
    }
  }
}

export function createSettings() {
  return new SettingsStore(() => window.localStorage);
}
