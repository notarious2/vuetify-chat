import { ref } from 'vue'
import { ar, es, ru, zhHans } from 'vuetify/locale'
import english from './en.json'
import spanish from './es.json'
import russian from './ru.json'
import chinese from './zh-Hans.json'
import hindi from './hi.json'
import arabic from './ar.json'

export const languages = [
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'ru', label: 'Русский', short: 'RU' },
  { code: 'es', label: 'Español', short: 'ES' },
  { code: 'zh-Hans', label: '简体中文', short: '中文' },
  { code: 'hi', label: 'हिन्दी', short: 'हि' },
  { code: 'ar', label: 'العربية', short: 'ع' },
]

const storageKey = 'ponder-pal-language'
const supported = new Set(languages.map(({ code }) => code))
const catalogs = { en: english, ru: russian, es: spanish, 'zh-Hans': chinese, hi: hindi, ar: arabic }

function savedLanguage() {
  try {
    const code = localStorage.getItem(storageKey)
    if (supported.has(code)) return code
  } catch {
    // A blocked local storage setting still allows switching for this visit.
  }
  return 'en'
}

export const language = ref(savedLanguage())

export function setLanguage(code) {
  if (!supported.has(code)) return
  language.value = code
  try {
    localStorage.setItem(storageKey, code)
  } catch {
    // The in-memory selection is still applied.
  }
}

export function translate(key, params = {}) {
  const message = catalogs[language.value][key] ?? english[key] ?? key
  return message.replace(/\{(\w+)\}/g, (placeholder, name) => params[name] ?? placeholder)
}

export const vuetifyMessages = {
  ar, es, ru, 'zh-Hans': zhHans,
  hi: {
    close: hindi.close,
    input: { clear: hindi.clear },
    fileInput: { counter: hindi.fileCount, counterSize: hindi.filesSize },
  },
}
