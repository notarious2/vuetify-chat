<template>
  <header class="thread-header">
    <button v-if="compactView" class="back-button" type="button" :aria-label="$t('back')" @click="goBack">
      <v-icon icon="mdi-arrow-left" size="24" />
    </button>

    <button
      v-if="chat.currentFriendImage && !avatarFailed"
      type="button"
      class="avatar-button"
      :aria-label="$t('profilePicture')"
      @click="showPhoto = true"
    >
      <chat-avatar :name="chat.currentFriendFirstName" :source="chat.currentFriendImage" :status="status" @image-error="avatarFailed = true" />
    </button>
    <chat-avatar v-else :name="chat.currentFriendFirstName" :status="status" />

    <div class="thread-person">
      <h2><bdi>{{ chat.currentFriendFirstName }}</bdi></h2>
      <p class="presence" :class="{ online: status === 'online' }">{{ $t(status) }}</p>
    </div>

    <v-menu>
      <template #activator="{ props }">
        <v-btn v-bind="props" class="thread-menu" icon="mdi-dots-vertical" variant="text" :aria-label="$t('chatOptions')" />
      </template>
      <v-list rounded="xl">
        <v-list-item
          v-if="chat.currentChatGUID !== 'unassigned'"
          prepend-icon="mdi-delete-outline"
          :title="$t('deleteChat')"
          @click="deleteChat(chat.currentChatGUID)"
        />
        <v-list-item prepend-icon="mdi-close" :title="$t('close')" @click="goBack" />
      </v-list>
    </v-menu>

    <v-dialog v-model="showPhoto" max-width="520" :aria-label="$t('profilePicture')">
      <img class="profile-preview" :src="chat.currentFriendImage" :alt="$t('profilePicture')">
    </v-dialog>
  </header>
</template>

<script setup>
import { translate } from '@/locales'
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import ChatAvatar from '@/components/chat/ChatAvatar.vue'
import { useChatStore } from '@/store/chatStore'
import { useUserStore } from '@/store/userStore'
import { useMainStore } from '@/store/mainStore'
import { useWebsocketStore } from '@/store/websocketStore'

const chat = useChatStore()
const user = useUserStore()
const websocket = useWebsocketStore()
const { compactView } = storeToRefs(useMainStore())
const status = computed(() => user.friendStatuses[chat.currentFriendGUID] ?? 'offline')

const showPhoto = ref(false)
const avatarFailed = ref(false)
watch(() => chat.currentFriendImage, () => {
  avatarFailed.value = false
  showPhoto.value = false
})

function goBack() {
  chat.$patch({
    chatSelected: false,
    currentChatGUID: null,
    currentFriendImage: '',
    currentFriendUserName: '',
    currentFriendFirstName: '',
    currentFriendGUID: '',
  })
}

async function deleteChat(chatGUID) {
  // deleting removes the chat and every message for both participants, and cannot be undone
  if (!window.confirm(translate('deleteChatConfirm'))) {
    return
  }
  if (await chat.deleteDirectChat(chatGUID)) {
    goBack()
    await websocket.sendChatDeleted(chatGUID)
  }
}
</script>

<style scoped>
.thread-header {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: none;
  padding: 12px clamp(12px, 3vw, 24px);
  background: var(--chat-surface);
  border-block-end: 1px solid var(--chat-line);
}

.thread-person { min-width: 0; flex: 1; }

h2 {
  font-size: 1.18rem;
  line-height: 1.25;
  font-weight: 900;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.presence {
  color: var(--chat-muted);
  font-size: .8rem;
  line-height: 1.4;
}

.presence.online { color: rgb(var(--v-theme-chat-online)); }

.avatar-button {
  display: inline-flex;
  border-radius: 50%;
}

.back-button {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--chat-tint);
  color: var(--chat-accent);
}

.back-button:dir(rtl) .v-icon { transform: scaleX(-1); }

.thread-menu { color: var(--chat-muted); }

.profile-preview {
  display: block;
  max-width: 100%;
  max-height: 78dvh;
  margin: auto;
  border-radius: 20px;
  object-fit: contain;
}

@media (max-width: 400px) {
  .thread-header { gap: 8px; }
}
</style>
