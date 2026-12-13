<template>
  <div class="home" :class="{ night }">
    <div class="landscape" aria-hidden="true">
      <picture>
        <source media="(max-aspect-ratio: 4/5), (max-width: 700px)" :srcset="night ? nightPortrait : dayPortrait">
        <img :src="night ? nightScene : dayScene" alt="" fetchpriority="high">
      </picture>
      <span class="bubble hello">{{ $t('helloBubble') }}</span>
      <span class="bubble reply">{{ $t('replyBubble') }}</span>
    </div>

    <header>
      <router-link class="brand" :to="{ name: 'Home' }">
        <svg width="46" height="42" viewBox="0 0 46 42" fill="none" aria-hidden="true">
          <path fill="#ffbf36" d="M29 12c9 0 16 6 16 14 0 3-1 6-3 8l1 6-7-2a18 18 0 0 1-7 2c-9 0-16-6-16-14s7-14 16-14Z"/>
          <path fill="var(--blue)" d="M19 1C9 1 1 8 1 17c0 4 1 7 4 10l-2 8 9-3c2 1 5 1 7 1 10 0 18-7 18-16S29 1 19 1Z"/>
          <path d="M13 14v2m12-2v2m-10 5q4 4 8 0" stroke="white" stroke-width="2.9" stroke-linecap="round"/>
        </svg>
        Ponder Pal
      </router-link>

      <nav class="account-nav" :aria-label="$t('account')">
        <language-picker />
        <button class="theme" type="button" :aria-label="themeLabel" :title="themeLabel" @click="toggleNight">
          <v-icon :icon="night ? 'mdi-white-balance-sunny' : 'mdi-weather-night'" size="23" />
        </button>
        <button v-if="user.isLoggedIn" class="account-link" type="button" @click="logout">{{ $t('logout') }}</button>
        <router-link v-else class="account-link" :to="{ name: 'Login' }">{{ $t('login') }}</router-link>
        <router-link class="pill signup" :to="destination">
          {{ $t(user.isLoggedIn ? 'openChat' : 'register') }}
        </router-link>
      </nav>
    </header>

    <section class="intro" aria-labelledby="headline">
      <h1 id="headline">
        <svg class="sparkles" viewBox="0 0 70 78" aria-hidden="true">
          <path fill="#ffbd25" d="M21 15Q23 39 42 43Q23 46 21 71Q17 47 0 43Q18 39 21 15Z"/>
          <path fill="white" d="M53 0Q55 14 66 17Q55 19 53 34Q51 19 40 17Q51 14 53 0ZM53 51Q55 61 63 63Q55 65 53 75Q51 65 43 63Q51 61 53 51Z"/>
        </svg>
        {{ $t('homeLead') }}<br>
        {{ headline[0] }}<span>{{ headline[1] }}<svg class="underline" viewBox="0 0 420 24" preserveAspectRatio="none" aria-hidden="true">
          <path fill="currentColor" d="M3 20C81 0 261-9 403 12Q420 16 413 19C284 6 137 10 6 24Q-3 24 3 20Z"/>
        </svg></span>{{ headline[2] }}
        <svg class="plane" viewBox="0 0 185 124" fill="none" aria-hidden="true">
          <path d="M3 111c55 20 108-41 71-50-44-9-3 83 58-7" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="6 8"/>
          <path d="m95 30 86-27-32 71-16-24-18 12 4-20Z" fill="#fff"/>
          <path d="m119 42 62-39-48 47-18 12Z" fill="#96c7ff"/>
          <path d="m115 62 18-12-8-5Z" fill="#387bf4"/>
        </svg>
      </h1>
      <p>{{ $t('homeDescription') }}</p>
      <div class="actions">
        <router-link class="pill primary" :to="destination">
          {{ $t(user.isLoggedIn ? 'backToChat' : 'startChatting') }}
          <v-icon icon="mdi-arrow-right" size="22" class="directional-icon" />
        </router-link>
        <v-dialog v-model="showDemo" max-width="420" :aria-label="$t('demo')">
          <template #activator="{ props }">
            <button v-bind="props" class="pill demo" type="button">
              <v-icon icon="mdi-play-circle-outline" size="23" />
              {{ $t('tryDemo') }}
            </button>
          </template>
          <chat-demo @close="showDemo = false" />
        </v-dialog>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useTheme } from 'vuetify'
import { useUserStore } from '@/store/userStore'
import ChatDemo from '@/components/ChatDemo.vue'
import LanguagePicker from '@/components/LanguagePicker.vue'
import { translate } from '@/locales'
import dayScene from '@/assets/home/day.webp'
import nightScene from '@/assets/home/night.webp'
import dayPortrait from '@/assets/home/day-portrait.webp'
import nightPortrait from '@/assets/home/night-portrait.webp'

defineOptions({ name: 'HomePage' })

const user = useUserStore()
const theme = useTheme()
const destination = computed(() => ({ name: user.isLoggedIn ? 'Chat' : 'Register' }))
const showDemo = ref(false)
const night = ref(localStorage.getItem('ponder-home-night') === 'true')
const themeLabel = computed(() => translate(night.value ? 'switchDay' : 'switchNight'))
const headline = computed(() => translate('homeHighlight').split(/<\/?accent>/))

function toggleNight() {
  night.value = !night.value
  localStorage.setItem('ponder-home-night', String(night.value))
}

async function logout() {
  await user.logout()
  theme.global.name.value = 'teal'
}
</script>

<style scoped>
@font-face {
  font-family: Nunito;
  src: url('@/assets/home/nunito-latin-wght-normal.woff2') format('woff2');
  font-weight: 200 1000;
  font-display: swap;
}

.home {
  --ink: #102855;
  --blue: #175fea;
  --sky: #8bd0ff;
  --accent: var(--blue);
  --paper: white;
  --scene-height: min(100%, 72vw);
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: 100vh;
  min-height: max(100svh, 46vw);
  background: var(--sky);
  color: var(--ink);
  font: 800 1rem/1.4 Nunito, sans-serif;
}

.night {
  --ink: #fff;
  --sky: #030936;
  --accent: #ffcb44;
  --paper: #102855;
}

.landscape {
  position: absolute;
  z-index: -1;
  inset: auto 0 0;
  height: var(--scene-height);
}

.landscape img {
  width: 100%;
  height: 100%;
  -webkit-mask-image: linear-gradient(transparent 8%, black 24%);
  mask-image: linear-gradient(transparent 8%, black 24%);
}

header, nav, .brand, .actions, .pill, .theme {
  display: flex;
  align-items: center;
}

header {
  justify-content: space-between;
  padding: clamp(20px, 3.8vh, 42px) 6%;
}

a {
  color: inherit;
  text-decoration: none;
}

.brand {
  gap: 10px;
  font-weight: 900;
  font-size: 1.75rem;
  letter-spacing: -.035em;
}

nav {
  gap: clamp(18px, 2.1vw, 36px);
}

.theme {
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
}

.theme:hover {
  background: #ffffff40;
}

.account-link:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.pill {
  justify-content: center;
  gap: 10px;
  padding: .55em 1.55em;
  text-align: center;
  border-radius: 100px;
  transition: transform .18s ease, box-shadow .18s ease;
}

.signup {
  background: var(--ink);
  color: var(--paper);
  min-height: 46px;
}

.intro {
  position: relative;
  text-align: center;
  padding: clamp(26px, 6vh, 100px) 16px clamp(168px, 30vh, 26vw);
}

h1 {
  position: relative;
  width: fit-content;
  margin: auto;
  font-size: clamp(3rem, min(7.2vw, 11.5vh), 8rem);
  line-height: 1.02;
  letter-spacing: -.038em;
  font-weight: 900;
}

h1 span {
  color: var(--accent);
  position: relative;
}

.underline, .plane, .sparkles {
  position: absolute;
  pointer-events: none;
}

.underline {
  bottom: -.06em;
  left: 4%;
  width: 93%;
  height: .21em;
  color: #ffbc21;
}

.plane {
  top: -.22em;
  right: -1.35em;
  width: 1.9em;
  color: var(--accent);
}

.sparkles {
  width: .72em;
  top: .28em;
  left: .26em;
}

p {
  max-width: 26em;
  margin: 1.65em auto 1.5em;
  font-size: clamp(1.125rem, 1.5vw, 1.4rem);
  line-height: 1.48;
  text-wrap: balance;
  font-weight: 650;
  letter-spacing: -.015em;
}

.actions {
  justify-content: center;
  gap: 16px;
  font-size: clamp(1.05rem, 1.3vw, 1.25rem);
}

.actions .pill {
  min-height: 3.25em;
}

.primary {
  background: var(--blue);
  color: white;
  box-shadow: 0 5px 0 #1145bf, 0 10px 22px #1c65d637;
}

.demo {
  background: #fffffff2;
  color: #102855;
  box-shadow: 0 4px 0 #abc9e3, 0 8px 22px #12326814;
}

.pill:hover {
  transform: translateY(-3px);
}

.pill:active {
  transform: translateY(2px);
}

:focus-visible {
  outline: 3px solid var(--ink);
  outline-offset: 5px;
}

.bubble {
  position: absolute;
  font-size: clamp(1rem, 1.35vw, 1.5rem);
  padding: .72em 1.2em;
  border-radius: 1.45em;
  box-shadow: 0 6px 18px #14478926;
  white-space: nowrap;
}

.bubble::after {
  content: '';
  position: absolute;
  top: 83%;
  width: 1.4em;
  height: 1em;
  background: inherit;
  clip-path: polygon(10% 0, 100% 0, 0 100%);
}

.hello {
  bottom: 40%;
  left: 18%;
  transform: translateX(-42%) rotate(-5deg);
  background: white;
  color: #102855;
}

.hello::after {
  left: 22%;
}

.reply {
  bottom: 43%;
  right: 20%;
  transform: translateX(40%) rotate(5deg);
  background: var(--blue);
  color: white;
}

.reply::after {
  right: 21%;
  transform: scaleX(-1);
}

@media (max-aspect-ratio: 6/5) {
  .intro {
    padding-top: 9svh;
    padding-bottom: 39vw;
  }

  h1 {
    font-size: 8.4vw;
  }
}

@media (min-width: 701px) and (max-width: 1100px) {
  p {
    max-width: 45vw;
  }

  .actions .pill {
    padding: .45em 1em;
  }

  .bubble {
    font-size: clamp(.8rem, 1.65vw, 1rem);
  }

  .hello {
    left: 11.5%;
  }

  .reply {
    right: 16%;
  }
}

@media (max-aspect-ratio: 4/5), (max-width: 700px) {
  .home {
    --scene-height: min(100%, 144vw);
  }

  .intro {
    padding-bottom: calc(58vw + 74px);
  }

  .hello {
    left: 24%;
    bottom: 38%;
  }

  .reply {
    right: 23%;
    bottom: 40%;
  }
}

@media (max-width: 700px) {
  header {
    padding: 18px 4%;
  }

  .brand {
    font-size: clamp(1rem, 5vw, 1.4rem);
    gap: 5px;
  }

  .brand svg {
    width: 1.65em;
  }

  nav {
    font-size: .88rem;
    gap: 8px;
  }

  .signup {
    min-height: 40px;
    padding: .45em 1em;
  }

  .theme {
    width: 34px;
  }

  .intro {
    padding-top: clamp(28px, 28svh - 130px, 132px);
  }

  h1 {
    font-size: 11.65vw;
  }

  .plane {
    width: 1.45em;
    right: 0;
    top: -.65em;
  }

  .sparkles {
    left: .1em;
  }

  p {
    font-size: 1.05rem;
    max-width: 18em;
  }

  .actions {
    font-size: 1rem;
    gap: 12px;
  }

  .actions .pill {
    gap: 6px;
    padding: .45em 1em;
  }

  .bubble {
    font-size: clamp(.8rem, 3.5vw, 1rem);
  }
}

@media (max-width: 520px) {
  header {
    flex-wrap: wrap;
    gap: 4px 8px;
  }

  .account-nav {
    flex-wrap: wrap;
    justify-content: flex-end;
    margin-inline-start: auto;
  }

  .actions {
    flex-wrap: wrap;
  }

  .bubble {
    max-width: 47%;
    text-align: center;
    white-space: normal;
  }

  .plane, .sparkles {
    display: none;
  }
}

@media (max-width: 370px) {
  nav {
    gap: 6px;
    font-size: .8rem;
  }

  .actions {
    font-size: .9rem;
  }
}

.home:dir(rtl) .directional-icon {
  transform: scaleX(-1);
}

.home:not(:lang(en)) h1 {
  font-size: clamp(2.15rem, min(6.1vw, 9.1vh), 7rem);
  letter-spacing: -.025em;
}

.home:lang(ar) h1,
.home:lang(hi) h1 {
  line-height: 1.2;
  letter-spacing: normal;
}

@media (max-width: 700px) {
  .home:not(:lang(en)) h1 {
    font-size: clamp(2rem, 8.3vw, 4.2rem);
  }
}

@media (prefers-reduced-motion: reduce) {
  .pill {
    transition: none;
  }
}
</style>
