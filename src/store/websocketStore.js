import { defineStore } from "pinia";
import { useChatStore } from "@/store/chatStore";
import { useMessageStore } from "@/store/messageStore";
import { useUserStore } from "@/store/userStore";
import { useObserverStore } from "@/store/observerStore";
import { refreshSession } from "@/api/axios";

// errors the server sends when a new message could not be saved
const SEND_ERRORS = [
  "Could not validate incoming message",
  "Chat has not been added",
  "You have sent too many requests",
  "Could not process the message",
  "Wrong message format",
];
const MAX_RECONNECT_DELAY_MS = 30000;

function createClientMessageId() {
  if (window.crypto && window.crypto.randomUUID) {
    return window.crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export const useWebsocketStore = defineStore("websocket", {
  state: () => {
    return {
      socket: null,
      reconnectAttempts: 0,
      reconnectTimer: null,
      intentionalClose: false,
    };
  },

  actions: {
    async connectWebsocket() {
      const websocketURL = import.meta.env.VITE_WEBSOCKET_URL;
      const messageStore = useMessageStore();

      this.intentionalClose = false;
      clearTimeout(this.reconnectTimer);

      const socket = new WebSocket(websocketURL);
      this.socket = socket;

      socket.addEventListener("open", async () => {
        if (socket !== this.socket) {
          return;
        }
        const isReconnect = this.reconnectAttempts > 0;
        this.reconnectAttempts = 0;
        if (isReconnect) {
          messageStore.displaySystemMessage("success", "reconnected", 2000);
          // messages, read receipts and new chats may have been missed while disconnected
          await this.resynchronize();
        } else {
          messageStore.displaySystemMessage("success", "connected", 1000);
        }
        if (socket === this.socket) useObserverStore().reobserveElements();
      });

      socket.addEventListener("message", (event) => {
        if (socket !== this.socket) {
          return;
        }
        const receivedMessage = JSON.parse(event.data);
        this.handleErrorMessage(receivedMessage);
        this.handleNewMessage(receivedMessage);
        this.handleFriendTyping(receivedMessage);
        this.handleStatusMessage(receivedMessage);
        this.handleMessageRead(receivedMessage);
        this.handleNewChatCreated(receivedMessage);
        this.handleChatDeletedNotification(receivedMessage);
      });

      socket.addEventListener("close", (event) => {
        console.log("WebSocket connection closed.", event);
        // events of a socket that has already been replaced (e.g. logout and login again) are ignored
        if (socket !== this.socket) {
          return;
        }
        this.socket = null;
        const chatStore = useChatStore();
        messageStore.markMessageFailed(chatStore.pendingClientMessageId);
        chatStore.releaseInputLock();
        if (!this.intentionalClose) {
          this.scheduleReconnect();
        }
      });
    },

    scheduleReconnect() {
      const messageStore = useMessageStore();
      const userStore = useUserStore();
      if (!userStore.isLoggedIn) {
        return;
      }
      // exponential backoff: 1 s, 2 s, 4 s ... up to 30 s, for as long as the user is logged in
      const delay = Math.min(MAX_RECONNECT_DELAY_MS, 1000 * 2 ** this.reconnectAttempts);
      this.reconnectAttempts++;
      messageStore.displaySystemMessage("error", "disconnectedRetry");

      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = setTimeout(async () => {
        // the websocket authenticates with the access token cookie, which expires: renew it first
        try {
          await refreshSession();
        } catch {
          // Transient failures can still leave a valid access token. A terminal refresh failure clears the store.
        }
        if (useUserStore().isLoggedIn && !this.intentionalClose) {
          this.connectWebsocket();
        }
      }, delay);
    },

    async resynchronize() {
      const chatStore = useChatStore();
      const messageStore = useMessageStore();
      const userStore = useUserStore();
      try {
        await chatStore.getDirectChats(userStore.currentUser.userGUID);
        const chatGUID = chatStore.currentChatGUID;
        if (!chatGUID || chatGUID === "unassigned") return;
        if (!chatStore.directChatContainsChat(chatGUID)) {
          chatStore.disselectChat(chatGUID);
          messageStore.clearCurrentChatMessages();
          return;
        }
        if (await messageStore.getLastMessages(chatGUID, { preserveHistory: true })) {
          messageStore.setIndexOfEarliestUnreadMessage();
        }
      } catch (error) {
        console.error("Could not resynchronize after reconnecting", error);
        messageStore.displaySystemMessage("error", "couldNotLoadChats", 3000);
      }
    },

    async disconnectWebsocket() {
      this.intentionalClose = true;
      clearTimeout(this.reconnectTimer);
      const socket = this.socket;
      this.socket = null;
      if (socket) {
        socket.close(1000, "User logout");
      }
    },

    /**
     * Sends a new message. Returns the client message id used to match the server's confirmation,
     * or null if the message could not be sent.
     */
    async sendMessage(message) {
      const chatStore = useChatStore();
      const userStore = useUserStore();
      const messageStore = useMessageStore();

      const socket = this.socket;
      if (!socket || socket.readyState !== WebSocket.OPEN) {
        messageStore.displaySystemMessage("error", "notConnected", 3000);
        return null;
      }

      let chatGUID = chatStore.currentChatGUID;
      const friendGUID = chatStore.currentFriendGUID;
      const userGUID = userStore.currentUser.userGUID;
      if (chatGUID === "unassigned") {
        const newChat = await chatStore.createDirectChat(friendGUID);
        if (userStore.currentUser.userGUID !== userGUID || chatStore.currentFriendGUID !== friendGUID) {
          return null;
        }
        if (!newChat) {
          messageStore.displaySystemMessage("error", "couldNotStart", 3000);
          return null;
        }
        if (chatStore.currentChatGUID !== "unassigned" && chatStore.currentChatGUID !== newChat.guid) {
          return null;
        }
        const temporaryChat = chatStore.directChats.find(
          (chat) => chat.chat_guid === "unassigned" && chat.friend.guid === friendGUID
        );
        if (temporaryChat && !chatStore.directChatContainsChat(newChat.guid)) {
          temporaryChat.chat_guid = newChat.guid;
          temporaryChat.created_at = newChat.created_at;
          temporaryChat.updated_at = newChat.updated_at;
        } else {
          chatStore.removeUnassignedChat();
        }
        chatGUID = newChat.guid;
        chatStore.setChatAsActive(chatGUID);
      }

      if (this.socket !== socket || socket.readyState !== WebSocket.OPEN) {
        messageStore.displaySystemMessage("error", "notConnected", 3000);
        return null;
      }

      const clientMessageId = createClientMessageId();
      try {
        socket.send(JSON.stringify({
          type: "new_message",
          user_guid: userGUID,
          chat_guid: chatGUID,
          content: message,
          client_message_id: clientMessageId,
        }));
      } catch {
        messageStore.displaySystemMessage("error", "notConnected", 3000);
        return null;
      }
      return clientMessageId;
    },

    retryMessage(message) {
      const chatStore = useChatStore();
      const userGUID = useUserStore().currentUser.userGUID;
      if (chatStore.inputLocked || !message.failed || chatStore.currentChatGUID !== message.chat_guid ||
          userGUID !== message.user_guid) return;

      const sent = this.sendEvent({
        type: "new_message",
        chat_guid: message.chat_guid,
        content: message.content,
        client_message_id: message.client_message_id,
      });
      if (!sent) {
        useMessageStore().displaySystemMessage("error", "notConnected", 3000);
        return;
      }
      message.failed = false;
      message.is_sending = true;
      chatStore.lockInputUntilConfirmed(message.client_message_id);
    },

    handleErrorMessage(receivedMessage) {
      if (receivedMessage.status !== "error") {
        return;
      }
      console.error("Websocket error:", receivedMessage.message);
      const chatStore = useChatStore();
      if (chatStore.pendingClientMessageId && SEND_ERRORS.includes(receivedMessage.message)) {
        useMessageStore().markMessageFailed(chatStore.pendingClientMessageId);
        chatStore.releaseInputLock();
        useMessageStore().displaySystemMessage("error", "notSent", 3000);
      }
    },

    sendEvent(payload) {
      const socket = this.socket;
      if (!socket || socket.readyState !== WebSocket.OPEN) return false;
      try {
        socket.send(JSON.stringify(payload));
        return true;
      } catch {
        return false;
      }
    },

    sendMessageRead(message) {
      return this.sendEvent({
        type: "message_read",
        chat_guid: message.chat_guid,
        message_guid: message.message_guid,
      });
    },

    sendChatDeleted(chatGUID) {
      return this.sendEvent({ type: "chat_deleted", chat_guid: chatGUID });
    },

    handleNewMessage(receivedMessage) {
      const chatStore = useChatStore();
      const messageStore = useMessageStore();
      const userStore = useUserStore();

      if (receivedMessage.type !== "new") {
        return;
      }
      const isMessageFromCurrentUser =
        receivedMessage.user_guid === userStore.currentUser.userGUID;
      const isCurrentChat = receivedMessage.chat_guid === chatStore.currentChatGUID;

      // own message confirmed by the server: release the input of the tab that sent it
      if (
        isMessageFromCurrentUser &&
        receivedMessage.client_message_id &&
        receivedMessage.client_message_id === chatStore.pendingClientMessageId
      ) {
        chatStore.releaseInputLock();
      }

      // ignore a message that is already displayed
      if (
        isCurrentChat &&
        messageStore.currentChatMessages.some(
          (message) => message.message_guid === receivedMessage.message_guid
        )
      ) {
        return;
      }

      const foundChatIndex = chatStore.directChats.findIndex(
        (directChat) => directChat.chat_guid === receivedMessage.chat_guid
      );
      // check if index is found
      if (foundChatIndex !== -1) {
        const foundChat = chatStore.directChats[foundChatIndex];
        // update updated_at (for chats list on left panel)
        foundChat.updated_at = receivedMessage.created_at;
        // increment new message count for chat and all chats if not own message
        if (!isMessageFromCurrentUser) {
          foundChat.new_messages_count++;
          chatStore.totalUnreadMessagesCount++;
          chatStore.friendTyping = false;
        }

        // Unshift the found chat to the beginning of the array
        // if it is not already on top
        if (foundChatIndex !== 0) {
          // Remove the found chat from its current position
          chatStore.directChats.splice(foundChatIndex, 1);
          chatStore.directChats.unshift(foundChat);
        }
      }

      const pendingWasConfirmed = isMessageFromCurrentUser && messageStore.confirmPendingMessage(receivedMessage);
      if (isCurrentChat && !pendingWasConfirmed) {
        messageStore.currentChatMessages.unshift(receivedMessage);
      }
    },

    handleUserTyping() {
      const chatStore = useChatStore();
      const chatGUID = chatStore.currentChatGUID;
      if (!chatGUID || chatGUID === "unassigned" || chatStore.meTyping) return;

      if (this.sendEvent({ type: "user_typing", chat_guid: chatGUID })) {
        chatStore.meTyping = true;
        chatStore.timeoutMeTyping();
      }
    },

    async handleFriendTyping(receivedMessage) {
      const chatStore = useChatStore();
      const userStore = useUserStore();
      //
      if (
        receivedMessage.type === "user_typing" &&
        receivedMessage.user_guid !== userStore.currentUser.userGUID &&
        receivedMessage.chat_guid === chatStore.currentChatGUID
      ) {
        // avoid setting friendIsTyping to false if new message was received
        chatStore.stopTimeoutFriendTyping();
        chatStore.friendTyping = true;
        chatStore.timeoutFriendTyping();
      }
    },

    handleStatusMessage(receivedMessage) {
      const userStore = useUserStore();

      if (receivedMessage.type === "status") {
        // ignore own messages
        if (userStore.currentUser.userGUID === receivedMessage.user_guid) {
          return;
        }
        userStore.updateFriendStatus(
          receivedMessage.user_guid,
          receivedMessage.status
        );
      }
    },

    handleMessageRead(receivedMessage) {
      if (receivedMessage.type !== "message_read") {
        return;
      }
      const userStore = useUserStore();
      const chatStore = useChatStore();
      const messageStore = useMessageStore();
      const isCurrentChat = receivedMessage.chat_guid === chatStore.currentChatGUID;

      if (receivedMessage.user_guid !== userStore.currentUser.userGUID) {
        // the friend read own messages: show blue ticks, but only in the chat the event belongs to
        if (isCurrentChat) {
          messageStore.updateMessagesReadStatus(
            receivedMessage.last_read_message_guid,
            receivedMessage.last_read_message_created_at
          );
        }
        return;
      }

      // the current user read messages (in this tab or in another tab/device):
      // the server sends the remaining unread count, which keeps badges in sync everywhere
      if (Number.isInteger(receivedMessage.unread_messages_count)) {
        chatStore.setNewMessagesCount(
          receivedMessage.chat_guid,
          receivedMessage.unread_messages_count
        );
      }
      if (isCurrentChat) {
        messageStore.markFriendMessagesReadUntil(
          receivedMessage.last_read_message_guid,
          receivedMessage.last_read_message_created_at
        );
      }
    },

    async handleChatDeletedNotification(receivedMessage) {
      // function is used to notify active websocket users in the chat
      // that the chat has been deleted
      if (receivedMessage.type === "chat_deleted") {
        const chatStore = useChatStore();
        const messageStore = useMessageStore();

        await chatStore.deleteDirectChatByGUID(receivedMessage.chat_guid)
        // re-calculate total unread messages count
        chatStore.calculateTotalUnreadMessagesCount();
        // display Chat was deleted message
        messageStore.displaySystemMessage(
          "info",
          "chatDeleted",
          3000,
          { name: receivedMessage.user_name }
        );
        await chatStore.disselectChat(receivedMessage.chat_guid);
      }

    },

    async handleNewChatCreated(receivedMessage) {
      // function is used to add new direct chat initiated by another user
      // while current user still have not refreshed direct chats
      // it also sends back data to backend to subscribe user to chat and add guid/id to chats

      const chatStore = useChatStore();
      const userStore = useUserStore();
      if (receivedMessage.type === "new_chat_created") {
        delete receivedMessage.type;
        // needed to send data backend [add guid/id pair to chats]
        const chatGUID = receivedMessage.chat_guid;
        const chatID = receivedMessage.chat_id;
        delete receivedMessage.chat_id; // remove to not show in frontend
        this.sendEvent({
          type: "add_user_to_chat",
          chat_id: chatID,
          chat_guid: chatGUID,
        });
        // make friend's status online
        userStore.updateFriendStatus(receivedMessage.friend.guid, "online");
        // add chat
        chatStore.addNewChat(receivedMessage);
      }
    },
  },
  getters: {
    socketExists: (state) => state.socket,
  },
});
