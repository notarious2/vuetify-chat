<template>
  <div>
    <ChatBoxHeader />
    <MainChat />
    <div style="position: relative;">
      <!-- combine v-if and v-show to not load component in mobile view -->
      <EmojiPicker v-if="!compactView" v-show="showEmoji" style="position: absolute; bottom: 80%;"
        :key="language" :static-texts="{ placeholder: $t('searchEmoji'), skinTone: $t('skinTone') }"
        :group-names="emojiGroups" @select="onSelectEmoji" />
    </div>

    <v-dialog width="500" v-model="showAttachmentPreview" :close-on-content-click="false">
      <v-card class="rounded-lg">
        <v-icon icon="mdi-close" class="ms-auto me-2 mt-2 mb-n3" color="black" @click="closePreview" />
        <v-card-title>
          {{ $t('attachmentPreview') }}
        </v-card-title>

        <v-img v-if="isPreviewImage" :src="previewImageUrl" height="500" />
        <p v-else class="text-center">
          <v-icon icon="mdi-file-pdf-box my-auto" size="x-large" color="teal"></v-icon>
        </p>
        <v-card-text>
          {{ previewFileName }}
        </v-card-text>
        <v-card-text>
          {{ $t('megabytes', { size: previewFileSize }) }}
        </v-card-text>
        <v-btn color="primary" class="my-5 mx-2">{{ $t('send') }}</v-btn>
      </v-card>

    </v-dialog>
    <!-- SEND BUTTON COMPONENT START -->
    <v-card class="rounded-0 rounded-be-lg">
      <v-row align="center" justify="center" no-gutters>
        <p class="ms-2 me-n2">
          <v-file-input class="file-input text-icons font-weight-bold" :aria-label="$t('attachFile')" @update:model-value="handleFileUpload" />
        </p>

        <v-icon v-if="!compactView" class="ms-2 me-2" size="x-large" color="icons" :class="{ activeEmoji: showEmoji }"
          :aria-label="$t('emoji')" :title="$t('emoji')" @click="toggleEmoji">mdi-emoticon-happy-outline</v-icon>
        <!-- ENTER sends the message, SHIFT+ENTER adds a new line -->
        <v-textarea ref="textInput" @keydown.enter.exact="onEnter" hide-details :label="$t('typeMessage')" dir="auto" rows="1"
          v-model="messageToSend" auto-grow variant="solo" @input="websocketStore.handleUserTyping"
          :readonly="inputLocked || loadingMessages"></v-textarea>

        <v-btn @click="sendMessage" :aria-label="$t('sendMessage')" icon="mdi-send" variant="plain"
          :color="messageToSend === '' ? 'blue-grey-lighten-2' : 'send'" size="x-large" class="ms-0"
          style="font-size: 30px; transform: rotate(-5deg);">
        </v-btn>
      </v-row>

      <v-row v-show="friendTyping" class="mb-1 mt-0 ms-5 text-teal-darken-3">
        <strong>{{ $t('friendTyping', { name: '\u2068' + currentFriendFirstName + '\u2069' }) }}</strong>
        <ThreeDots class="ml-n3" />
      </v-row>
      <v-row v-show="!friendTyping" class="mb-1 mt-0 ms-5" style="user-select: none;">&nbsp;</v-row>
    </v-card>
    <!-- SEND BUTTON COMPONENT END -->
  </div>
</template>

<script setup>
import { computed, ref, nextTick, defineAsyncComponent } from "vue";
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


const { currentChatGUID, inputLocked, friendTyping, currentFriendFirstName } = storeToRefs(chatStore);
const { compactView } = storeToRefs(mainStore);
const { currentUser } = storeToRefs(userStore);
const { currentChatMessages, loadingMessages } = storeToRefs(messageStore);


// Chat box setup, Messages and Chat Functions
const messageToSend = ref("");
const textInput = ref(null);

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


const closePreview = () => {
  isPreviewImage.value = false;
  showAttachmentPreview.value = false;
}

const createPreviewData = (file) => {
  file = file[0]
  console.log("FILE", file);
  if (file.type === "image/jpeg") {

    const reader = new FileReader();

    reader.onload = e => {
      previewImageUrl.value = e.target.result;
    };
    isPreviewImage.value = true;
    reader.readAsDataURL(file);
  }
  previewFileSize.value = file.size / 1000000
  previewFileName.value = file.name

}


const handleFileUpload = (file) => {
  if (!file) {
    return;
  }
  createPreviewData(file);
  console.log("File Uploaded", file);
  showAttachmentPreview.value = true;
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
  const content = messageToSend.value;
  if (inputLocked.value || loadingMessages.value || content.trim() === "") {
    return;
  }
  // make input not editable before the server confirms the message
  inputLocked.value = true;
  const clientMessageId = await websocketStore.sendMessage(content);
  if (!clientMessageId) {
    inputLocked.value = false;
    return;
  }
  chatStore.lockInputUntilConfirmed(clientMessageId);
  // close emoji if open
  showEmoji.value = false;
  // append message without confirmation from websocket; the confirmation is matched by client_message_id
  currentChatMessages.value.unshift({
    client_message_id: clientMessageId,
    user_guid: currentUser.value.userGUID,
    chat_guid: currentChatGUID.value,
    content: content,
    created_at: new Date().toISOString(),
    is_read: false,
    is_sending: true,
  });
  // Clear the input field
  messageToSend.value = "";
  // scroll to bottom when own new message is appended (after DOM update)
  nextTick(() => {
    chatStore.scrollToBottom("smooth");
  });
}

</script>

<style scoped>
.activeEmoji {
  color: teal !important;
}

.file-input:deep().v-input__control,
.file-input:deep().v-input__details {
  display: none;
}
</style>
