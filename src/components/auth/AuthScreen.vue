<template>
  <div class="auth-page">
    <div class="auth-card">
      <div
        class="auth-scene"
        :style="{ '--scene-image': `url(${night ? nightScene : dayScene})` }"
        aria-hidden="true"
      >
        <div class="scene-copy">
          <p>{{ $t('homeLead') }}</p>
          <p>{{ headline[0] }}<span>{{ headline[1] }}</span>{{ headline[2] }}</p>
        </div>
      </div>

      <section class="auth-content" aria-labelledby="auth-heading">
        <div class="auth-content-inner">
          <header class="auth-heading">
            <span class="auth-icon">
              <v-icon :icon="registration ? 'mdi-account-plus-outline' : 'mdi-message-text-outline'" size="26" />
            </span>
            <h1 id="auth-heading">{{ $t(registration ? 'registerHeading' : 'loginHeading') }}</h1>
          </header>

          <slot />

          <div class="auth-divider"><span>{{ $t('or') }}</span></div>

          <v-btn
            class="auth-google"
            type="button"
            block
            variant="outlined"
            prepend-icon="mdi-google"
            :disabled="busy"
            @click="$emit('google')"
          >
            {{ $t('continueGoogle') }}
          </v-btn>

          <p class="auth-switch">
            {{ $t(registration ? 'hasAccount' : 'noAccount') }}
            <router-link :to="{ name: registration ? 'Login' : 'Register' }">
              {{ $t(registration ? 'login' : 'register') }}
            </router-link>
          </p>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { translate } from '@/locales'
import { night } from '@/utils/landingTheme'
import dayScene from '@/assets/home/day-portrait.webp'
import nightScene from '@/assets/home/night-portrait.webp'

defineProps({ registration: Boolean, busy: Boolean })
defineEmits(['google'])

onMounted(() => window.scrollTo(0, 0))

const headline = computed(() => translate('homeHighlight').split(/<\/?accent>/))
</script>

<style scoped>
.auth-page {
  --auth-surface: rgb(var(--v-theme-surface));
  --auth-ink: rgb(var(--v-theme-on-surface));
  --auth-muted: rgb(var(--v-theme-chat-muted));
  --auth-line: rgb(var(--v-theme-chat-line));
  --auth-tint: rgb(var(--v-theme-chat-tint));
  --auth-accent: rgb(var(--v-theme-primary));
  --auth-on-accent: rgb(var(--v-theme-on-primary));
  min-height: calc(100vh - var(--v-layout-top, 0px));
  min-height: calc(100svh - var(--v-layout-top, 0px));
  display: grid;
  place-items: center;
  padding: clamp(18px, 4vw, 54px) clamp(12px, 4vw, 48px);
  background: radial-gradient(ellipse at 12% 4%, rgb(var(--v-theme-chat-orbit)), transparent 72%),
    rgb(var(--v-theme-background));
  color: var(--auth-ink);
  font: 650 1rem/1.45 Nunito, system-ui, sans-serif;
}

.auth-card {
  width: min(100%, 1080px);
  display: grid;
  grid-template-columns: minmax(0, .9fr) minmax(0, 1fr);
  border: 1px solid var(--auth-line);
  background: var(--auth-surface);
  overflow: hidden;
  border-radius: 28px;
  box-shadow: 0 22px 60px #0b405224;
}

.auth-scene {
  display: grid;
  align-content: start;
  min-height: 570px;
  padding: clamp(28px, 5vw, 64px) clamp(20px, 4vw, 47px);
  text-align: start;
  background: #9bdaef var(--scene-image) center bottom / cover no-repeat;
  color: #102855;
}

.scene-copy {
  font-size: clamp(1.95rem, 3.75vw, 3.25rem);
  font-weight: 950;
  letter-spacing: -.05em;
  line-height: 1.06;
  overflow-wrap: break-word;
}

.scene-copy span { color: #075c7c; }

.v-theme--midnight .auth-scene { color: white; background-color: #111c3e; }
.v-theme--midnight .scene-copy span { color: #78e7d9; }

.scene-copy:lang(ar), .scene-copy:lang(hi) {
  line-height: 1.22;
  letter-spacing: normal;
}

.auth-content {
  display: grid;
  place-items: center;
  min-width: 0;
  padding: clamp(24px, 4.2vw, 52px) clamp(20px, 4.5vw, 60px);
}

.auth-content-inner { width: min(100%, 410px); }

.auth-heading { margin-block-end: 23px; }

.auth-icon {
  display: grid;
  place-items: center;
  width: 49px;
  height: 49px;
  margin-block-end: 14px;
  border-radius: 15px;
  background: rgb(var(--v-theme-chat-selected));
  color: var(--auth-accent);
}

h1 {
  font-size: clamp(1.8rem, 3vw, 2.5rem);
  font-weight: 950;
  letter-spacing: -.032em;
  line-height: 1.13;
  overflow-wrap: break-word;
}

h1:lang(ar), h1:lang(hi) {
  letter-spacing: normal;
  line-height: 1.2;
}

.auth-content :deep(.auth-form) {
  display: grid;
  gap: 12px;
}

.auth-content :deep(.auth-form .v-field) {
  border-radius: 13px;
  background-color: var(--auth-tint);
}

.auth-content :deep(.auth-form .v-field__outline) {
  --v-field-border-opacity: .38;
}

.auth-content :deep(.auth-form input),
.auth-content :deep(.auth-form .v-field__input) {
  min-width: 0;
  font-size: 1rem;
}

.auth-content :deep(.auth-submit),
.auth-google {
  min-height: 48px;
  height: auto;
  padding-block: 10px;
  border-radius: 13px;
  font: 850 .97rem/1.2 Nunito, system-ui, sans-serif;
  text-transform: none;
  letter-spacing: 0;
}

.auth-content :deep(.auth-submit .v-btn__content),
.auth-google :deep(.v-btn__content) {
  white-space: normal;
}

.auth-content :deep(.auth-submit) {
  margin-block-start: 3px;
  box-shadow: 0 3px 0 color-mix(in srgb, var(--auth-accent) 68%, var(--auth-ink));
}

.auth-content :deep(.auth-error) {
  padding: 9px 12px;
  border-radius: 10px;
  border: 1px solid currentColor;
  color: rgb(var(--v-theme-error));
  font-size: .875rem;
  overflow-wrap: anywhere;
}

.auth-divider {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-block: 17px;
  color: var(--auth-muted);
  font-size: .85rem;
}

.auth-divider::before, .auth-divider::after {
  content: '';
  flex: 1;
  border-block-start: 1px solid var(--auth-line);
}

.auth-google { border-color: var(--auth-line); }

.auth-google :deep(.v-icon) { color: var(--auth-accent); }

.auth-switch {
  margin-block-start: 18px;
  color: var(--auth-muted);
  font-size: .91rem;
  text-align: center;
}

.auth-switch a {
  display: inline-block;
  margin-inline-start: 4px;
  color: var(--auth-accent);
  font-weight: 900;
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
}

@media (max-width: 740px) {
  .auth-card {
    width: min(100%, 505px);
    grid-template-columns: minmax(0, 1fr);
    border-radius: 23px;
  }

  .auth-scene { display: none; background-image: none; }

  .auth-content { padding: clamp(20px, 6vw, 34px); }
}
</style>
