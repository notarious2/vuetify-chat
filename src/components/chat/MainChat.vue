<template>
  <div class="message-area" :aria-busy="loadingMessages">
    <messages-loading v-if="loadingMessages" />
    <div v-show="!loadingMessages" id="container" ref="chatWindow" class="message-scroll">
      <div
        v-for="(message, index) in currentChatMessages"
        :key="message.message_guid || message.client_message_id"
        class="message-row"
      >
        <div v-if="showDateBreak(index)" class="date-divider">
          <span>{{ formatDate(message.created_at) }}</span>
        </div>

        <div v-if="earliestUnreadMessageIndex === index" class="unread-divider">
          <span>{{ $t('unreadMessages') }}</span>
        </div>

        <speaker-bubble v-if="message.user_guid === currentUser.userGUID" class="message-bubble outgoing">
          <p dir="auto">{{ message.content }}</p>
          <span class="message-meta">
            {{ formatTimestamp(message.created_at) }}
            <button
              v-if="message.failed" type="button" class="retry-message"
              :disabled="inputLocked" :aria-label="$t('retryMessage')" :title="$t('retryMessage')"
              @click="websocketStore.retryMessage(message)"
            >
              <v-icon icon="mdi-alert-circle-outline" size="16" aria-hidden="true" />
            </button>
            <v-icon
              v-else :icon="message.is_sending ? 'mdi-check' : 'mdi-check-all'" size="16"
              :class="{ 'is-read': message.is_read }"
              role="img" aria-hidden="false" :aria-label="$t(message.is_read ? 'read' : 'sent')"
            />
          </span>
        </speaker-bubble>

        <partner-bubble
          v-else :id="message.message_guid" :index="index" class="message-bubble incoming partner-msg"
        >
          <p dir="auto">{{ message.content }}</p>
          <span class="message-meta">{{ formatTimestamp(message.created_at) }}</span>
        </partner-bubble>
      </div>

      <v-btn v-if="moreMessagesToLoad" class="load-more" variant="tonal" size="small" rounded="pill"
        :loading="loadingOlder" :disabled="loadingOlder" @click="loadMoreMessages">
        {{ $t('loadMore') }}
      </v-btn>
    </div>

    <div v-if="!loadingMessages && !currentChatMessages.length" class="thread-empty">
      <v-icon icon="mdi-message-text-outline" size="32" />
      <p>{{ $t('noMessages') }}</p>
    </div>

    <v-btn
      v-if="!loadingMessages && !isBottom"
      icon="mdi-chevron-down"
      class="jump-to-latest"
      color="surface"
      :aria-label="$t('scrollBottom')"
      @click="chatStore.scrollToBottom('smooth')"
    >
      <v-icon icon="mdi-chevron-down" />
      <span v-if="chatStore.getUnreadMessagesforChat(currentChatGUID)" class="jump-count">
        {{ chatStore.getUnreadMessagesforChat(currentChatGUID) }}
      </span>
    </v-btn>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from "vue";

import PartnerBubble from "@/components/chat/PartnerBubble.vue";
import SpeakerBubble from "@/components/chat/SpeakerBubble.vue";

import { storeToRefs } from "pinia";

import { useUserStore } from "@/store/userStore";
import { useChatStore } from "@/store/chatStore";
import { useMessageStore } from "@/store/messageStore";
import { useObserverStore } from "@/store/observerStore";
import { useWebsocketStore } from "@/store/websocketStore";

import MessagesLoading from "@/components/chat/MessagesLoading.vue";


const userStore = useUserStore();
const chatStore = useChatStore();
const messageStore = useMessageStore();
const observerStore = useObserverStore();
const websocketStore = useWebsocketStore();


const { currentUser } = storeToRefs(userStore);
const { currentChatGUID, isBottom, inputLocked } = storeToRefs(chatStore);
const { currentChatMessages, moreMessagesToLoad, earliestUnreadMessageIndex, loadingMessages } = storeToRefs(messageStore);

import {
  formatTimestamp,
  formatDate,
} from "@/utils/dateUtils";


const chatWindow = ref(null);

const showDateBreak = (index) => {
  const messages = currentChatMessages.value;
  if (index === messages.length - 1) {
    // Always show a date break for the first message
    return true;
  }
  // Compare the date of the current message with the previous message
  const currentDate = new Date(
    currentChatMessages.value[index].created_at
  ).toDateString();
  const nextDate = new Date(
    currentChatMessages.value[index + 1].created_at
  ).toDateString();

  return currentDate !== nextDate;
};


const loadingChatGUIDs = reactive(new Set());
const loadingOlder = computed(() => loadingChatGUIDs.has(currentChatGUID.value));

const loadMoreMessages = async () => {
  const chatGUID = currentChatGUID.value;
  const cursor = currentChatMessages.value.at(-1)?.message_guid;
  if (!cursor || loadingChatGUIDs.has(chatGUID)) return;

  loadingChatGUIDs.add(chatGUID);
  try {
    const response = await messageStore.getHistoricalMessages(chatGUID, cursor);
    if (currentChatGUID.value !== chatGUID) return;

    const history = chatWindow.value;
    const anchor = history?.querySelector(".message-row:last-of-type");
    const anchorTop = anchor?.getBoundingClientRect().top;
    const seen = new Set(currentChatMessages.value.map(message => message.message_guid));
    for (const message of response.messages) {
      if (seen.has(message.message_guid)) continue;
      currentChatMessages.value.push(message);
      seen.add(message.message_guid);
    }
    moreMessagesToLoad.value = response.has_more_messages;
    messageStore.setIndexOfEarliestUnreadMessage();

    await nextTick();
    if (currentChatGUID.value === chatGUID && anchor?.isConnected) {
      history.scrollTop += anchor.getBoundingClientRect().top - anchorTop;
    }
  } catch {
    if (currentChatGUID.value === chatGUID) {
      messageStore.displaySystemMessage("error", "couldNotLoad", 3000);
    }
  } finally {
    loadingChatGUIDs.delete(chatGUID);
  }
};


onMounted(() => {
  // remove old scroll listener and observer
  chatStore.removeWindowScrollHandler();
  observerStore.disconnectObserver();

  chatStore.setChatWindow(chatWindow.value);


  // add new scroll listener and observer
  chatStore.addWindowScrollHandler();
  observerStore.initializeObserver();


});

onBeforeUnmount(() => {
  if (chatStore.chatWindow === chatWindow.value) {
    chatStore.removeWindowScrollHandler();
    observerStore.disconnectObserver();
    chatStore.setChatWindow(null);
  }
});

</script>



<style scoped>
.retry-message {
  display: inline-grid;
  place-items: center;
  min-inline-size: 24px;
  min-block-size: 24px;
  color: inherit;
}

.retry-message:focus-visible {
  outline: 2px solid currentColor;
  border-radius: 4px;
}

.message-area {
  position: relative;
  flex: 1;
  min-height: 0;
  background: radial-gradient(ellipse at 100% 0%, var(--chat-orbit), transparent 64%), var(--chat-tint);
}

.message-scroll {
  height: 100%;
  display: flex;
  flex-direction: column-reverse;
  gap: 6px;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 16px clamp(12px, 3.4vw, 28px);
  scrollbar-width: thin;
  scrollbar-color: var(--chat-line) transparent;
}

.message-row { flex: none; }

.message-bubble {
  inline-size: fit-content;
  max-inline-size: min(78%, 41rem);
  padding: 9px 13px 6px;
  border: 1px solid var(--chat-line);
  border-radius: 18px;
  color: var(--chat-ink);
  box-shadow: 0 2px 6px #10283b0b;
  scroll-margin-block: 45px;
}

.message-bubble p {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  unicode-bidi: plaintext;
}

.incoming {
  border-end-start-radius: 5px;
  background: var(--chat-surface);
}

.outgoing {
  margin-inline-start: auto;
  border-end-end-radius: 5px;
  background: rgb(var(--v-theme-chat-outgoing));
}

.message-meta {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 4px;
  color: var(--chat-muted);
  margin-block-start: 3px;
  font-size: .72rem;
}

.is-read { color: var(--chat-accent); }

.date-divider, .unread-divider {
  display: flex;
  justify-content: center;
  margin-block: 9px 16px;
  color: var(--chat-muted);
  font-size: .74rem;
  font-weight: 800;
}

.date-divider span, .unread-divider span {
  padding: 4px 11px;
  border-radius: 999px;
  background: var(--chat-surface);
  border: 1px solid var(--chat-line);
  text-align: center;
}

.unread-divider { color: var(--chat-accent); }

.load-more {
  align-self: center;
  flex: none;
  margin: 5px;
  text-transform: none;
  color: var(--chat-accent);
}

.thread-empty {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 9px;
  color: var(--chat-muted);
  text-align: center;
  padding: 14px;
  pointer-events: none;
}

.jump-to-latest {
  position: absolute;
  inset-inline-end: 20px;
  inset-block-end: 16px;
  color: var(--chat-accent);
}

.jump-count {
  position: absolute;
  inset-block-start: -16px;
  background: var(--chat-accent);
  color: var(--chat-on-accent);
  border-radius: 999px;
  line-height: 1.1;
  min-width: 16px;
  padding: 2px 4px;
  font-size: .67rem;
}
</style>
