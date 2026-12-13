<template>
  <div id="chatList" class="conversation-list">
    <conversation-row
      v-for="directChat in directChats"
      :key="directChat.chat_guid"
      :name="directChat.friend.first_name || directChat.friend.username"
      :source="directChat.friend.user_image"
      :username="directChat.friend.username"
      :status="friendStatuses[directChat.friend.guid]"
      :time="formatTimeFromDateString(directChat.updated_at)"
      :unread="directChat.new_messages_count"
      :selected="currentChatGUID === directChat.chat_guid"
      @click="selectChat(directChat)"
    />
    <p v-if="!directChats.length" class="empty-list">{{ $t('noChats') }}</p>
  </div>
</template>

<script setup>
import { storeToRefs } from 'pinia'
import { event } from 'vue-gtag'
import ConversationRow from '@/components/chat/ConversationRow.vue'
import { formatTimeFromDateString } from '@/utils/dateUtils'
import { useChatStore } from '@/store/chatStore'
import { useUserStore } from '@/store/userStore'

const chatStore = useChatStore()
const { currentChatGUID, directChats } = storeToRefs(chatStore)
const { friendStatuses } = storeToRefs(useUserStore())

async function selectChat(directChat) {
  await chatStore.loadChat(directChat)
  event('chats-selected', {
    event_category: 'analytics',
    event_label: 'Chats Selected',
    value: 1,
  })
}
</script>

<style scoped>
.conversation-list {
  display: grid;
  gap: 3px;
}

.empty-list {
  margin: 18px 8px;
  color: var(--chat-muted);
  font-size: .88rem;
  text-align: center;
  text-wrap: balance;
}
</style>
