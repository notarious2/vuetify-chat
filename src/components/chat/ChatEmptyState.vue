<template>
  <div class="empty-chat" :class="{ 'with-scene': mode === 'chats' }">
    <div class="empty-copy">
      <span class="empty-icon">
        <brand-mark v-if="mode === 'chats'" />
        <v-icon v-else :icon="mode === 'contacts' ? 'mdi-account-search-outline' : 'mdi-account-group-outline'" size="32" />
      </span>
      <h2 v-if="mode === 'chats'">{{ $t('chooseChat') }}</h2>
      <h2 v-else-if="mode === 'contacts'">{{ $t('chooseContact') }}</h2>
      <h2 v-else>{{ $t('comingSoon') }}</h2>
    </div>
    <img v-if="mode === 'chats'" class="welcome-scene" :src="dark ? nightScene : dayScene" alt="">
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useTheme } from 'vuetify'
import BrandMark from '@/components/BrandMark.vue'
import dayScene from '@/assets/home/day.webp'
import nightScene from '@/assets/home/night.webp'

defineProps({ mode: { type: String, required: true } })

const theme = useTheme()
const dark = computed(() => theme.global.current.value.dark)
</script>

<style scoped>
.empty-chat {
  display: grid;
  place-items: center;
  position: relative;
  isolation: isolate;
  min-width: 0;
  width: 100%;
  min-height: 220px;
  padding: 24px;
  text-align: center;
  background: radial-gradient(ellipse at 50% 38%, var(--chat-orbit), transparent 72%), var(--chat-tint);
  overflow: hidden;
}

.with-scene {
  align-items: start;
  padding-block-start: clamp(28px, 13vh, 112px);
}

.empty-copy {
  width: min(100%, 390px);
}

.empty-icon {
  display: inline-grid;
  place-items: center;
  width: 66px;
  height: 66px;
  margin-block-end: 18px;
  border-radius: 21px;
  border: 1px solid var(--chat-line);
  background: var(--chat-surface);
  color: var(--chat-accent);
  box-shadow: 0 6px 16px #10283f14;
  --brand-color: #087773;
}

.empty-icon svg {
  width: 40px;
}

h2 {
  font-size: clamp(1.3rem, 2.8vw, 2rem);
  font-weight: 900;
  line-height: 1.22;
  text-wrap: balance;
}

.welcome-scene {
  position: absolute;
  z-index: -1;
  inset-inline: 0;
  inset-block-end: 0;
  width: 100%;
  height: 52%;
  object-fit: cover;
  object-position: center bottom;
  mask-image: linear-gradient(transparent, black 38%);
}
</style>
