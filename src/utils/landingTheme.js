import { ref } from 'vue'

const storageKey = 'ponder-home-night'

function savedNightMode() {
  try {
    return localStorage.getItem(storageKey) === 'true'
  } catch {
    return false
  }
}

export const night = ref(savedNightMode())

export function toggleNight() {
  night.value = !night.value
  try {
    localStorage.setItem(storageKey, String(night.value))
  } catch {
    // The current visit still uses the selected appearance.
  }
}
