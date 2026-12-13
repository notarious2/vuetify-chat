<template>
  <v-app-bar v-if="!threadOnly" flat id="app-bar" color="surface" height="66" class="app-bar">
    <div class="bar-content">
      <router-link class="brand-link" :to="{ name: 'Home' }">
        <brand-mark />
        <span>Ponder Pal</span>
      </router-link>

      <nav class="account-controls" :aria-label="$t('account')">
        <language-picker />

        <template v-if="user.isLoggedIn">
          <v-btn
            :icon="isNight ? 'mdi-white-balance-sunny' : 'mdi-weather-night'"
            variant="text"
            class="theme-toggle"
            :aria-label="$t(isNight ? 'switchDay' : 'switchNight')"
            :title="$t(isNight ? 'switchDay' : 'switchNight')"
            :loading="changingTheme"
            @click="toggleTheme"
          />
          <v-menu>
            <template #activator="{ props }">
              <button class="account-button" type="button" v-bind="props" :aria-label="$t('accountMenu')">
                <img :src="avatar" alt="" @error="avatarFailed = true">
                <v-icon icon="mdi-chevron-down" size="16" aria-hidden="true" />
              </button>
            </template>
            <v-list rounded="xl" min-width="184">
              <v-list-item v-if="user.currentUser.username">
                <v-list-item-title dir="auto">{{ user.currentUser.username }}</v-list-item-title>
              </v-list-item>
              <v-list-item prepend-icon="mdi-logout" :title="$t('logout')" @click="logout" />
            </v-list>
          </v-menu>
        </template>

        <template v-else>
          <router-link class="account-link" :to="{ name: 'Login' }">{{ $t('login') }}</router-link>
          <router-link class="account-link register-link" :to="{ name: 'Register' }">{{ $t('register') }}</router-link>
        </template>
      </nav>
    </div>
  </v-app-bar>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTheme } from 'vuetify'
import BrandMark from '@/components/BrandMark.vue'
import LanguagePicker from '@/components/LanguagePicker.vue'
import defaultAvatar from '@/assets/photo-default.png'
import { useUserStore } from '@/store/userStore'
import { useMainStore } from '@/store/mainStore'
import { useChatStore } from '@/store/chatStore'
import { useMessageStore } from '@/store/messageStore'

const user = useUserStore()
const main = useMainStore()
const chat = useChatStore()
const messages = useMessageStore()
const route = useRoute()
const router = useRouter()
const theme = useTheme()

const threadOnly = computed(() => route.name === 'Chat' && main.compactView && main.isChat && chat.chatSelected)
const isNight = computed(() => theme.global.name.value === 'midnight')
const changingTheme = ref(false)
const avatarFailed = ref(false)
const avatar = computed(() => user.currentUser.userImage && !avatarFailed.value ? user.currentUser.userImage : defaultAvatar)

watch(() => user.currentUser.userImage, () => { avatarFailed.value = false })

async function toggleTheme() {
  const next = isNight.value ? 'teal' : 'midnight'
  changingTheme.value = true
  try {
    await user.setUserTheme(next)
    if (user.isLoggedIn) theme.global.name.value = next
  } catch {
    messages.displaySystemMessage('error', 'networkError', 3000)
  } finally {
    changingTheme.value = false
  }
}

async function logout() {
  await router.push({ name: 'Home' })
  await user.logout()
  theme.global.name.value = 'teal'
}
</script>

<style scoped>
.app-bar {
  border-block-end: 1px solid rgb(var(--v-theme-chat-line));
  font-family: Nunito, system-ui, sans-serif;
}

.bar-content {
  width: min(100%, 1320px);
  margin-inline: auto;
  padding-inline: clamp(12px, 3vw, 32px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px 16px;
}

.brand-link {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: inherit;
  font-size: clamp(1.1rem, 2.5vw, 1.55rem);
  font-weight: 900;
  letter-spacing: -.045em;
  line-height: 1.1;
  text-decoration: none;
  white-space: nowrap;
}

.brand-link svg {
  width: clamp(30px, 5vw, 38px);
  height: auto;
  --brand-color: #087773;
}

.account-controls {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: clamp(2px, 1vw, 10px);
}

.theme-toggle {
  color: rgb(var(--v-theme-primary));
}

.account-button {
  min-height: 44px;
  display: flex;
  align-items: center;
  padding-inline: 5px;
  gap: 4px;
  border-radius: 999px;
}

.account-button:hover {
  background: rgb(var(--v-theme-chat-tint));
}

.account-button img {
  width: 34px;
  height: 34px;
  border: 1px solid rgb(var(--v-theme-chat-line));
  border-radius: 50%;
  object-fit: cover;
}

.account-link {
  border-radius: 999px;
  color: inherit;
  font-size: .86rem;
  font-weight: 800;
  line-height: 1.2;
  padding: 8px;
  text-align: center;
  text-decoration: none;
}

.register-link {
  background: rgb(var(--v-theme-chat-selected));
}

.account-link:hover {
  text-decoration: underline;
}

@media (max-width: 400px) {
  .bar-content { gap: 4px; }
  .brand-link { gap: 4px; }
}
</style>
