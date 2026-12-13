<template>
  <contacts-loading v-if="loading" />
  <div v-else id="contactList" class="contact-list">
    <v-text-field
      v-model="searchContact"
      class="contact-search"
      :aria-label="$t('searchContacts')"
      :placeholder="$t('searchContacts')"
      prepend-inner-icon="mdi-magnify"
      variant="outlined"
      density="compact"
      rounded="lg"
      clearable
      hide-details
    />
    <conversation-row
      v-for="user in filteredUsers"
      :key="user.guid"
      :name="user.first_name || user.username"
      :source="user.user_image"
      :username="user.username"
      :status="friendStatuses[user.guid]"
      @click="userSelected(user.guid)"
    />
    <p v-if="!filteredUsers.length" class="empty-list">{{ $t('noContacts') }}</p>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useMainStore } from "@/store/mainStore";
import { useChatStore } from "@/store/chatStore";
import { useMessageStore } from "@/store/messageStore";
import { storeToRefs } from "pinia";
import { useUserStore } from "@/store/userStore";
import { event } from "vue-gtag";

import ContactsLoading from "@/components/ContactsLoading.vue";
import ConversationRow from "@/components/chat/ConversationRow.vue";

const userStore = useUserStore();
const chatStore = useChatStore();
const messageStore = useMessageStore();
const mainStore = useMainStore();

const { currentChatMessages } = storeToRefs(messageStore);
const { users, friendStatuses } = storeToRefs(userStore);
const { isSearch, isChat } = storeToRefs(mainStore);

const {
  directChats,
  chatSelected,
  currentChatGUID,
  currentFriendUserName,
  currentFriendFirstName,
  currentFriendImage,
  currentFriendGUID,
} = storeToRefs(chatStore);

const searchContact = ref("");
const loading = ref(true);

const userSelected = async (userGUID) => {
  isSearch.value = false;
  isChat.value = true;

  let chatFound = false;
  for (const chat of directChats.value) {
    // load existing chat if there is chat with selected user
    if (chat.friend.guid === userGUID) {
      console.log(
        "You already have conversation with this user, loading chat..."
      );
      await chatStore.loadChat(chat);
      chatFound = true;
      break;
    }
  }
  if (!chatFound) {
    const selectedUser = users.value.find((user) => user.guid === userGUID);
    // Create temporary window, which will initiate a chat if a message is sent
    directChats.value.unshift({
      chat_guid: "unassigned",
      friend: {
        first_name: selectedUser.first_name,
        last_name: selectedUser.last_name,
        username: selectedUser.username,
        guid: selectedUser.guid,
        user_image: selectedUser.user_image,
      },
      created_at: null,
      new_messages_count: 0,
      updated_at: null,
    });
    // set image for chat box header in unassigned chat
    currentFriendImage.value = selectedUser.user_image;
    console.log("Created a temporary chat");
    currentChatGUID.value = "unassigned";
    chatSelected.value = true;
    currentChatMessages.value = []; // clear messages history from previous chat
    currentFriendUserName.value = selectedUser.username;
    currentFriendFirstName.value = selectedUser.first_name;
    currentFriendGUID.value = userGUID;
  }
};

const filteredUsers = computed(() => {
  const query = searchContact.value?.trim().toLocaleLowerCase();
  if (!Array.isArray(users.value)) return [];
  if (!query) return users.value;
  return users.value.filter(user =>
    [user.first_name, user.last_name, user.username].some(name => name?.toLocaleLowerCase().includes(query))
  );
});

onMounted(async () => {
  try {
    await userStore.getUsers();
    event("contacts-selected", {
      event_category: "analytics",
      event_label: "Contacts Selected",
      value: 1,
    });
  } catch {
    messageStore.displaySystemMessage("error", "networkError", 3000);
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
.contact-list {
  display: grid;
  gap: 3px;
}

.contact-search {
  margin: 4px 2px 9px;
  background: var(--chat-tint);
  border-radius: 12px;
}

.empty-list {
  margin: 18px 8px;
  color: var(--chat-muted);
  font-size: .88rem;
  text-align: center;
}
</style>
