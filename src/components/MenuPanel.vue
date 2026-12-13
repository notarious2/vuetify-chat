<template>
  <nav class="workspace-tabs" :aria-label="$t('chat')">
    <button
      id="icon-chats" type="button" :aria-pressed="isChat"
      :aria-label="$t('directChats')" @click="toggleChat"
    >
      <span class="tab-icon">
        <v-icon icon="mdi-message-text-outline" size="20" />
        <span v-if="totalUnreadMessagesCount" class="unread-dot" :aria-label="$t('unreadMessages')">
          {{ totalUnreadMessagesCount > 99 ? '99+' : totalUnreadMessagesCount }}
        </span>
      </span>
      <span>{{ $t('chat') }}</span>
    </button>
    <button
      id="icon-search" type="button" :aria-pressed="isSearch"
      :aria-label="$t('contacts')" @click="toggleSearch"
    >
      <v-icon icon="mdi-account-search-outline" size="20" />
      <span>{{ $t('contacts') }}</span>
    </button>
    <button
      id="icon-groups" type="button" :aria-pressed="isGroup"
      :aria-label="$t('groupChats')" @click="toggleGroup"
    >
      <v-icon icon="mdi-account-group-outline" size="20" />
      <span>{{ $t('groupsTab') }}</span>
    </button>
  </nav>
</template>

<script setup>
import { storeToRefs } from 'pinia'
import { useMainStore } from '@/store/mainStore'
import { useChatStore } from '@/store/chatStore'
import { useMessageStore } from '@/store/messageStore'

const main = useMainStore()
const chat = useChatStore()
const messages = useMessageStore()

const { isSearch, isChat, isGroup } = storeToRefs(main)
const { totalUnreadMessagesCount } = storeToRefs(chat)

function toggleSearch() {
  main.$patch({ isSearch: true, isChat: false, isGroup: false })
  chat.removeUnassignedChat()
  messages.clearMoreMessagesToLoad()
  chat.isBottom = true
}

function toggleChat() {
  main.$patch({ isSearch: false, isChat: true, isGroup: false })
}

function toggleGroup() {
  main.$patch({ isSearch: false, isChat: false, isGroup: true })
}
</script>

<style scoped>
.workspace-tabs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  padding: 4px;
  border: 1px solid var(--chat-line);
  border-radius: 15px;
  background: var(--chat-tint);
}

.workspace-tabs button {
  display: grid;
  justify-items: center;
  align-content: center;
  gap: 3px;
  min-height: 52px;
  padding: 4px 2px;
  border-radius: 11px;
  color: var(--chat-muted);
  font-size: .76rem;
  font-weight: 800;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.workspace-tabs button:hover {
  color: var(--chat-ink);
}

.workspace-tabs button[aria-pressed="true"] {
  background: var(--chat-selected);
  color: var(--chat-accent);
}

.tab-icon {
  position: relative;
  display: flex;
}

.unread-dot {
  position: absolute;
  inset-block-start: -4px;
  inset-inline-start: calc(100% - 2px);
  padding: 2px 4px;
  border-radius: 999px;
  background: var(--chat-accent);
  color: var(--chat-on-accent);
  font-size: .65rem;
  line-height: 1;
}
</style>
