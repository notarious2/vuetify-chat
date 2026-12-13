<template>
  <label class="language-picker">
    <v-icon icon="mdi-translate" size="20" aria-hidden="true" />
    <span aria-hidden="true">{{ selected.short }}</span>
    <select :value="language" :aria-label="$t('language')" @change="setLanguage($event.target.value)">
      <option v-for="option in languages" :key="option.code" :value="option.code" :lang="option.code" dir="auto">
        {{ option.label }}
      </option>
    </select>
  </label>
</template>

<script setup>
import { computed } from 'vue'
import { language, languages, setLanguage } from '@/locales'

const selected = computed(() => languages.find(({ code }) => code === language.value))
</script>

<style scoped>
.language-picker {
  position: relative;
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-inline-size: 44px;
  min-block-size: 44px;
  padding-inline: 6px;
  border-radius: 10px;
  font-size: .875rem;
  font-weight: 800;
  white-space: nowrap;
}

.language-picker:hover {
  background: #8882;
}

.language-picker:focus-within {
  outline: 2px solid currentColor;
  outline-offset: -2px;
}

select {
  position: absolute;
  inset: 0;
  inline-size: 100%;
  block-size: 100%;
  opacity: 0;
  cursor: pointer;
}
</style>
