<template>
  <section class="thread">
    <ChatBoxHeader />
    <MainChat />

    <footer class="thread-footer">
      <div v-if="friendTyping" class="typing" role="status">
        {{ $t('friendTyping', { name: '\u2068' + currentFriendFirstName + '\u2069' }) }}
        <ThreeDots aria-hidden="true" />
      </div>

      <div v-if="!compactView" v-show="showEmoji" class="emoji-popup">
        <EmojiPicker
          :key="language"
          :theme="currentTheme === 'midnight' ? 'dark' : 'light'"
          :static-texts="{ placeholder: $t('searchEmoji'), skinTone: $t('skinTone') }"
          :group-names="emojiGroups"
          @select="onSelectEmoji"
        />
      </div>

      <form class="composer" @submit.prevent="sendMessage">
        <input ref="attachmentInput" type="file" hidden @change="handleFileUpload">
        <button
          type="button" class="tool-button" :aria-label="$t('attachFile')" :title="$t('attachFile')"
          @click="attachmentInput.click()"
        >
          <v-icon icon="mdi-paperclip" size="22" />
        </button>
        <button
          v-if="!compactView" type="button" class="tool-button"
          :aria-label="$t('emoji')" :title="$t('emoji')" :aria-pressed="showEmoji" @click="toggleEmoji"
        >
          <v-icon icon="mdi-emoticon-happy-outline" size="22" />
        </button>

        <textarea
          ref="textInput"
          v-model="messageToSend"
          rows="1"
          :dir="messageToSend ? 'auto' : undefined"
          :aria-label="$t('typeMessage')"
          :placeholder="$t('typeMessage')"
          :readonly="inputLocked || loadingMessages"
          :aria-invalid="messageTooLong || undefined"
          :aria-describedby="messageTooLong ? 'composer-length-error' : undefined"
          @keydown.enter.exact="onEnter"
          @input="websocketStore.handleUserTyping"
        />

        <button
          type="submit" class="send-button"
          :disabled="inputLocked || loadingMessages || !messageToSend.trim() || messageTooLong"
          :aria-label="$t('sendMessage')"
        >
          <v-icon icon="mdi-send" size="22" />
        </button>
      </form>
      <p v-if="messageTooLong" id="composer-length-error" class="composer-error" role="status">
        {{ $t('messageTooLong') }}
      </p>
    </footer>

    <v-dialog
      v-model="showAttachmentPreview" max-width="520" :aria-label="$t('attachmentPreview')"
      @after-leave="clearPreview"
    >
      <v-card class="attachment-preview" rounded="xl">
        <v-card-title>{{ $t('attachmentPreview') }}</v-card-title>
        <v-img v-if="isPreviewImage" :src="previewImageUrl" :alt="previewFileName" max-height="45dvh" />
        <v-icon v-else icon="mdi-file-outline" size="48" class="mx-auto my-4" />
        <v-card-text>
          <p dir="auto">{{ previewFileName }}</p>
          <p>{{ $t('megabytes', { size: previewFileSize }) }}</p>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn color="primary" @click="showAttachmentPreview = false">{{ $t('close') }}</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup>
import { computed, ref, nextTick, defineAsyncComponent, onBeforeUnmount } from "vue";
import { storeToRefs } from "pinia";
import { language, translate } from "@/locales";



import EmojiPicker from 'vue3-emoji-picker'
import 'vue3-emoji-picker/css'

const emojiGroups = computed(() => ({
  recent: translate('emojiRecent'),
  smileys_people: translate('emojiPeople'),
  animals_nature: translate('emojiNature'),
  food_drink: translate('emojiFood'),
  activities: translate('emojiActivities'),
  travel_places: translate('emojiPlaces'),
  objects: translate('emojiObjects'),
  symbols: translate('emojiSymbols'),
  flags: translate('emojiFlags'),
}));

const ThreeDots = defineAsyncComponent(() => import("@/components/chat/ThreeDots.vue"))

import MainChat from "@/components/chat/MainChat.vue";
import ChatBoxHeader from "@/components/chat/ChatBoxHeader.vue";

import { useChatStore } from "@/store/chatStore";
import { useWebsocketStore } from "@/store/websocketStore";
import { useMainStore } from "@/store/mainStore";
import { useMessageStore } from "@/store/messageStore";
import { useUserStore } from "@/store/userStore";


const chatStore = useChatStore();
const websocketStore = useWebsocketStore();
const mainStore = useMainStore();
const messageStore = useMessageStore();
const userStore = useUserStore();


const { currentChatGUID, inputLocked, friendTyping, currentFriendFirstName, currentFriendGUID } = storeToRefs(chatStore);
const { compactView } = storeToRefs(mainStore);
const { currentUser, currentTheme } = storeToRefs(userStore);
const { loadingMessages } = storeToRefs(messageStore);


// Chat box setup, Messages and Chat Functions
// A direct chat keeps its draft when it moves from a temporary chat to its saved GUID.
const messageToSend = computed({
  get: () => chatStore.draftsByFriend[currentFriendGUID.value] ?? "",
  set: (content) => {
    if (content) {
      chatStore.draftsByFriend[currentFriendGUID.value] = content;
    } else {
      delete chatStore.draftsByFriend[currentFriendGUID.value];
    }
  },
});
const messageTooLong = computed(() => Array.from(messageToSend.value).length > 5000);
const textInput = ref(null);
const attachmentInput = ref(null);

const showAttachmentPreview = ref(false);
const previewFileName = ref("");
const previewFileSize = ref(null);
const previewImageUrl = ref("");
const isPreviewImage = ref(false);

const showEmoji = ref(false);

const toggleEmoji = () => {
  if (!showEmoji.value) {
    textInput.value.focus()
  }
  showEmoji.value = !showEmoji.value
}


function clearPreview() {
  if (previewImageUrl.value) URL.revokeObjectURL(previewImageUrl.value);
  previewImageUrl.value = "";
  isPreviewImage.value = false;
}

onBeforeUnmount(clearPreview);

function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  clearPreview();
  isPreviewImage.value = file.type.startsWith("image/");
  if (isPreviewImage.value) previewImageUrl.value = URL.createObjectURL(file);
  previewFileName.value = file.name;
  previewFileSize.value = new Intl.NumberFormat(language.value, { maximumFractionDigits: 2 }).format(file.size / 1000000);
  showAttachmentPreview.value = true;
  event.target.value = "";
}

const onSelectEmoji = (emoji) => {
  const cursorPosition = textInput.value.selectionStart;
  // Split the existing message into two parts
  const start = messageToSend.value.slice(0, cursorPosition);
  const end = messageToSend.value.slice(cursorPosition);

  // Insert the selected emoji in between
  messageToSend.value = start + emoji.i + end;

  // must wait for the DOM update
  nextTick(() => {
    // Update the cursor position to be at the end of the inserted emoji
    textInput.value.selectionStart = cursorPosition + emoji.i.length;
    textInput.value.selectionEnd = cursorPosition + emoji.i.length;
    // Place focus at the updated cursor position
    textInput.value.focus();
  })
}
const onEnter = (event) => {
  // ENTER that confirms an IME composition (e.g. Chinese, Japanese input) must not send
  if (event.isComposing) {
    return;
  }
  event.preventDefault();
  sendMessage();
}

const sendMessage = async () => {
  const friendGUID = currentFriendGUID.value;
  const content = messageToSend.value;
  if (inputLocked.value || loadingMessages.value || messageTooLong.value || content.trim() === "") {
    return;
  }
  // make input not editable before the server confirms the message
  inputLocked.value = true;
  let clientMessageId;
  try {
    clientMessageId = await websocketStore.sendMessage(content);
  } finally {
    if (!clientMessageId) inputLocked.value = false;
  }
  if (!clientMessageId) return;
  chatStore.lockInputUntilConfirmed(clientMessageId);
  // close emoji if open
  showEmoji.value = false;
  // append message without confirmation from websocket; the confirmation is matched by client_message_id
  messageStore.addPendingMessage({
    client_message_id: clientMessageId,
    user_guid: currentUser.value.userGUID,
    chat_guid: currentChatGUID.value,
    content: content,
    created_at: new Date().toISOString(),
    is_read: false,
    is_sending: true,
  });
  if (chatStore.draftsByFriend[friendGUID] === content) {
    delete chatStore.draftsByFriend[friendGUID];
  }
  // scroll to bottom when own new message is appended (after DOM update)
  nextTick(() => {
    chatStore.scrollToBottom("smooth");
  });
}

</script>


<style scoped>
.thread {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  width: 100%;
}

.composer-error {
  padding-inline: 12px;
  margin-block: 4px 0;
  color: rgb(var(--v-theme-error));
  font-size: .875rem;
}

.thread-footer {
  position: relative;
  flex: none;
  padding: 12px clamp(10px, 3vw, 22px) calc(12px + env(safe-area-inset-bottom, 0px));
  border-block-start: 1px solid var(--chat-line);
  background: var(--chat-surface);
}

.composer {
  display: flex;
  align-items: flex-end;
  gap: clamp(4px, 1vw, 10px);
}

.composer textarea {
  flex: 1;
  min-width: 0;
  field-sizing: content;
  min-height: 46px;
  max-height: 9rem;
  padding: 10px 12px;
  background: var(--chat-tint);
  border: 1px solid var(--chat-line);
  border-radius: 15px;
  color: var(--chat-ink);
  font: inherit;
  font-size: 1rem;
  resize: none;
  overflow-y: auto;
}

textarea::placeholder { color: var(--chat-muted); opacity: 1; }

.tool-button, .send-button {
  flex: none;
  display: grid;
  place-items: center;
  inline-size: 44px;
  block-size: 46px;
  border-radius: 14px;
}

.tool-button { color: var(--chat-muted); }

.tool-button:hover, .tool-button[aria-pressed="true"] {
  background: var(--chat-selected);
  color: var(--chat-accent);
}

.send-button {
  background: var(--chat-accent);
  color: var(--chat-on-accent);
  box-shadow: 0 3px 0 color-mix(in srgb, var(--chat-accent) 68%, var(--chat-ink));
}

.send-button:dir(rtl) .v-icon { transform: scaleX(-1); }

.send-button:disabled {
  background: var(--chat-selected);
  color: var(--chat-muted);
  box-shadow: none;
}

.typing {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-block-end: 6px;
  color: var(--chat-muted);
  font-size: .78rem;
}

.emoji-popup {
  position: absolute;
  bottom: calc(100% + 8px);
  inset-inline-start: 16px;
  z-index: 2;
}

.attachment-preview {
  font-family: Nunito, system-ui, sans-serif;
}
</style>
