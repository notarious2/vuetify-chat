<template>
  <span class="avatar">
    <img v-if="source && !unavailable" :src="source" alt="" @error="handleError">
    <span v-else class="initials" :class="`shade-${shade}`" aria-hidden="true">{{ initials }}</span>
    <status-circle v-if="status" :friend-status="status" />
  </span>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { language } from '@/locales'
import StatusCircle from '@/components/StatusCircle.vue'

const props = defineProps({
  name: { type: String, default: '' },
  source: { type: String, default: '' },
  status: { type: String, default: '' },
})

const emit = defineEmits(['image-error'])
const unavailable = ref(false)

function handleError() {
  unavailable.value = true
  emit('image-error')
}

const initials = computed(() => props.name.trim().split(/\s+/).slice(0, 2)
  .map(word => Array.from(word)[0] ?? '').join('').toLocaleUpperCase(language.value))
const shade = computed(() => (props.name.codePointAt(0) ?? 0) % 4)

watch(() => props.source, () => { unavailable.value = false })
</script>

<style scoped>
.avatar {
  position: relative;
  display: inline-grid;
  flex: none;
  inline-size: var(--avatar-size, 44px);
  block-size: var(--avatar-size, 44px);
  place-items: center;
}

img, .initials {
  inline-size: 100%;
  block-size: 100%;
  border-radius: 50%;
}

img { object-fit: cover; }

.initials {
  display: grid;
  place-items: center;
  background: var(--chat-selected);
  color: var(--chat-accent);
  font-size: .95rem;
  font-weight: 900;
}

.shade-1 { background: #dbeafa; color: #234f82; }
.shade-2 { background: #ffedbf; color: #72531b; }
.shade-3 { background: #e8e4fc; color: #594787; }

.avatar :deep(.status-dot) {
  position: absolute;
  inset-inline-end: -1px;
  inset-block-end: -1px;
}
</style>
