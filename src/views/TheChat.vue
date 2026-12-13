<template>
  <section class="chat-workspace" :class="{ 'is-compact': compactView }">
    <div class="chat-shell">
      <aside v-if="!compactView || !threadVisible" class="chat-sidebar" :aria-label="$t(workspaceTitle)">
        <header class="sidebar-header">
          <h1>{{ $t(workspaceTitle) }}</h1>
          <MenuPanel />
        </header>

        <div class="sidebar-content">
          <ContactsList v-if="isSearch" />
          <template v-else-if="isChat">
            <v-progress-linear v-if="loadingChats" indeterminate :aria-label="$t('loadingChats')" />
            <div v-else-if="chatListFailed" class="chat-list-error" role="alert">
              <p>{{ $t('couldNotLoadChats') }}</p>
              <v-btn variant="tonal" size="small" @click="loadChats">{{ $t('retry') }}</v-btn>
            </div>
            <ChatsList v-else />
          </template>
          <template v-else-if="isGroup">
            <GroupsList />
            <ChatEmptyState v-if="compactView" mode="groups" />
          </template>
        </div>
      </aside>

      <div v-if="!compactView || threadVisible" class="chat-pane">
        <SelectedChatWindow v-if="threadVisible" />
        <ChatEmptyState v-else :mode="isSearch ? 'contacts' : isGroup ? 'groups' : 'chats'" />
      </div>
    </div>

    <v-alert
      v-if="systemMessage.key"
      :key="systemMessage.key"
      :color="alertColor"
      :icon="alertIcon"
      class="chat-alert"
      closable
      @click:close="systemMessage = {}"
    >
      {{ $t(systemMessage.key, systemMessage.params) }}
    </v-alert>
  </section>
</template>

<script setup>
import {
  onMounted,
  onUnmounted,
  ref,
  computed,
  watchEffect,
} from "vue";
import { storeToRefs } from "pinia";
import { useTheme } from 'vuetify'
import { translate } from '@/locales'

const alertColor = computed(() => {
  switch (systemMessage.value.type) {
    case 'error':
      return 'pink-accent-2';
    case 'success':
      return 'green-accent-1';
    case 'info':
      return 'orange-lighten-4'
    default:
      return 'indigo-lighten-2';
  }
});
const workspaceTitle = computed(() => isSearch.value ? 'contacts' : isGroup.value ? 'groupChats' : 'directChats');
const threadVisible = computed(() => isChat.value && chatSelected.value);

const alertIcon = computed(() => {
  switch (systemMessage.value.type) {
    case 'success':
      return 'mdi-power-plug';
    case 'error':
      return 'mdi-power-plug-off';
    case 'info':
      return 'mdi-information-variant';
    default:
      return ''; // handle other cases as needed
  }
});
const theme = useTheme();

import ContactsList from "@/components/ContactsList.vue";
import GroupsList from "@/components/GroupsList.vue";

import ChatEmptyState from "@/components/chat/ChatEmptyState.vue";
import ChatsList from "@/components/ChatsList.vue";
import MenuPanel from "@/components/MenuPanel.vue";



import SelectedChatWindow from "@/components/chat/SelectedChatWindow.vue"

import { useChatStore } from "@/store/chatStore";
import { useMessageStore } from "@/store/messageStore";
import { useMainStore } from "@/store/mainStore";
import { useWebsocketStore } from "@/store/websocketStore";
import { useUserStore } from "@/store/userStore";

const chatStore = useChatStore();
const messageStore = useMessageStore();
const mainStore = useMainStore();
const websocketStore = useWebsocketStore();
const userStore = useUserStore();

const { chatSelected, currentFriendFirstName } = storeToRefs(chatStore);
const { systemMessage } = storeToRefs(messageStore);
const { isSearch, isChat, isGroup, compactView } = storeToRefs(mainStore);
const { currentUser, currentTheme } = storeToRefs(userStore);



watchEffect(() => {
  let title;
  if (isSearch.value) title = translate('contacts');
  else if (isGroup.value) title = translate('groupChats');
  else if (chatSelected.value && currentFriendFirstName.value) {
    title = translate('chatWith', { name: currentFriendFirstName.value });
  } else title = translate('directChats');
  document.title = `${title} · Ponder Pal`;
});

function handleWindowChange() {
  compactView.value = window.innerWidth < 760;
}

handleWindowChange();

const loadingChats = ref(true);
const chatListFailed = ref(false);

async function loadChats() {
  loadingChats.value = true;
  chatListFailed.value = false;
  try {
    await chatStore.getDirectChats(currentUser.value.userGUID);
  } catch {
    chatListFailed.value = true;
  } finally {
    loadingChats.value = false;
  }
}

onMounted(() => {
  window.addEventListener("resize", handleWindowChange);
  userStore.setEmptyFriendStatuses();
  loadChats();
  if (!websocketStore.socketExists) {
    websocketStore.connectWebsocket();
  }
});

watchEffect(() => {
  theme.global.name.value = currentTheme.value === 'midnight' ? 'midnight' : 'teal';
});

onUnmounted(() => {
  // must remove event listener(s)
  window.removeEventListener("resize", handleWindowChange);
});
</script>


<style scoped>
.chat-workspace {
  --chat-ink: rgb(var(--v-theme-on-surface));
  --chat-muted: rgb(var(--v-theme-chat-muted));
  --chat-line: rgb(var(--v-theme-chat-line));
  --chat-bg: rgb(var(--v-theme-background));
  --chat-surface: rgb(var(--v-theme-surface));
  --chat-tint: rgb(var(--v-theme-chat-tint));
  --chat-selected: rgb(var(--v-theme-chat-selected));
  --chat-accent: rgb(var(--v-theme-primary));
  --chat-on-accent: rgb(var(--v-theme-on-primary));
  --chat-orbit: rgb(var(--v-theme-chat-orbit));

  position: relative;
  box-sizing: border-box;
  height: calc(100vh - var(--v-layout-top, 0px));
  height: calc(100dvh - var(--v-layout-top, 0px));
  min-height: 280px;
  padding: clamp(14px, 3vw, 36px);
  background: radial-gradient(ellipse at 82% 0%, var(--chat-orbit), transparent 58%), var(--chat-bg);
  color: var(--chat-ink);
  font: 600 1rem/1.45 Nunito, system-ui, sans-serif;
}

.chat-shell {
  max-width: 1256px;
  height: 100%;
  margin-inline: auto;
  display: grid;
  grid-template-columns: minmax(248px, 30%) minmax(0, 1fr);
  overflow: hidden;
  border: 1px solid var(--chat-line);
  border-radius: 28px;
  background: var(--chat-surface);
  box-shadow: 0 20px 56px #0e41621c;
}

.chat-sidebar {
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  border-inline-end: 1px solid var(--chat-line);
}

.sidebar-header {
  flex: none;
  display: grid;
  gap: 16px;
  padding: 22px 20px 14px;
}

.sidebar-header h1 {
  font-size: clamp(1.5rem, 2vw, 1.9rem);
  line-height: 1.2;
  font-weight: 900;
  letter-spacing: -.025em;
}

.sidebar-content {
  overflow: auto;
  min-height: 0;
  flex: 1;
  padding: 0 12px 12px;
  scrollbar-width: thin;
  scrollbar-color: var(--chat-line) transparent;
}

.chat-pane {
  display: flex;
  min-width: 0;
  min-height: 0;
  background: var(--chat-tint);
}

.chat-list-error {
  display: grid;
  justify-items: start;
  gap: 8px;
  padding: 12px;
}

.chat-alert {
  position: absolute;
  z-index: 3;
  inset-inline-end: clamp(10px, 4vw, 50px);
  inset-block-end: clamp(85px, 14vh, 135px);
  max-width: min(440px, 90%);
  border-radius: 18px;
  box-shadow: 0 8px 24px #0e263d2b;
}

.is-compact {
  padding: 0;
}

.is-compact .chat-shell {
  grid-template-columns: minmax(0, 1fr);
  border: 0;
  border-radius: 0;
}

.is-compact .chat-sidebar {
  border: 0;
}
</style>
