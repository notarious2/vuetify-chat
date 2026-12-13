import { defineStore } from "pinia";
import axios from "@/api/axios";
import { useUserStore } from "@/store/userStore";
import { useWebsocketStore } from "@/store/websocketStore";
import { useChatStore } from "@/store/chatStore";

let systemMessageTimer = null;

export const useMessageStore = defineStore("messages", {
  state: () => {
    return {
      currentChatMessages: [],
      pendingMessages: {},
      lastReadMessage: {},
      systemMessage: {},
      moreMessagesToLoad: false,
      earliestUnreadMessageIndex: false,
      loadingMessages: false,
    };
  },
  actions: {
    /**
     * Loads the last messages of a chat. Returns false (and changes nothing) if another chat
     * was selected while the request was in flight.
     */
    async getLastMessages(chatGUID) {
      try {
        const response = await axios.get(`/chat/${chatGUID}/messages/`, {
          withCredentials: true,
        });
        if (useChatStore().currentChatGUID !== chatGUID) {
          return false;
        }
        let messagesInfo = response.data;
        for (const message of messagesInfo.messages) {
          if (message.user_guid === useUserStore().currentUser.userGUID && message.client_message_id) {
            this.confirmPendingMessage(message);
          }
        }
        const pending = Object.values(this.pendingMessages).filter(message => message.chat_guid === chatGUID);
        this.currentChatMessages = [...pending.reverse(), ...messagesInfo.messages];
        this.moreMessagesToLoad = messagesInfo.has_more_messages;

        if (messagesInfo.last_read_message) {
          this.setLastReadMessage(messagesInfo.last_read_message);
        } else {
          this.clearLastReadMessage();
        }
        return true;
      } catch (error) {
        console.error("Error during Get Messages", error);
        throw error;
      }
    },
    async getHistoricalMessages(chatGUID, lastMessageGUID) {
      try {
        const response = await axios.get(
          `/chat/${chatGUID}/messages/old/${lastMessageGUID}/`
        );
        return response.data;
      } catch (error) {
        console.error("Error fetching old messages:", error);
        throw error;
      }
    },

    setLastReadMessage(lastReadMessageData) {
      this.lastReadMessage.guid = lastReadMessageData.guid;
      this.lastReadMessage.created_at = new Date(
        lastReadMessageData.created_at
      );
    },
    /**
     * Displays a system message in the store with an optional timeout to automatically clear it.
     *
     * @param {string} type - The type of the system message (e.g., 'error', 'success', 'info').
     * @param {string} key - The translation key for the system message.
     * @param {number} [timeout] - Optional. The time, in milliseconds, after which the system message will be automatically cleared.
     */
    displaySystemMessage(type, key, timeout, params) {
      // Set the systemMessage property in the store to the provided type and message.
      this.systemMessage = {
        type: type,
        key,
        params,
      };

      // a newer message replaces the older one, including its timer (which would clear the newer message)
      clearTimeout(systemMessageTimer);
      systemMessageTimer = null;
      // If a timeout is provided, schedule a callback to clear the system message after the specified time.
      if (timeout) {
        systemMessageTimer = setTimeout(() => {
          this.systemMessage = {};
        }, timeout);
      }
    },

    addPendingMessage(message) {
      this.pendingMessages[message.client_message_id] = message;
      if (useChatStore().currentChatGUID === message.chat_guid) {
        this.currentChatMessages.unshift(message);
      }
    },

    confirmPendingMessage(message) {
      const pending = this.pendingMessages[message.client_message_id];
      if (!pending || pending.chat_guid !== message.chat_guid) return false;
      Object.assign(pending, message, { is_sending: false, failed: false });
      delete this.pendingMessages[message.client_message_id];
      return true;
    },

    markMessageFailed(clientMessageId) {
      const message = this.pendingMessages[clientMessageId];
      if (message) {
        message.is_sending = false;
        message.failed = true;
      }
    },

    clearLastReadMessage() {
      this.lastReadMessage = {};
    },

    clearMoreMessagesToLoad() {
      this.moreMessagesToLoad = false;
    },

    clearCurrentChatMessages() {
      this.currentChatMessages = [];
    },

    setIndexOfEarliestUnreadMessage() {
      const userStore = useUserStore();
      for (let i = this.currentChatMessages.length - 1; i >= 0; i--) {
        if (
          !this.currentChatMessages[i].is_read &&
          this.currentChatMessages[i].user_guid !==
            userStore.currentUser.userGUID
        ) {
          // Update the state with the index of the first/earliest unread message
          this.earliestUnreadMessageIndex = i;
          // Break the loop as soon as the index is found
          return;
        }
      }
      // If no unread messages are found, set the state to false
      this.earliestUnreadMessageIndex = false;
    },

    messagesThrough(lastReadMessageGUID, lastReadMessageDate) {
      const index = this.currentChatMessages.findIndex(message => message.message_guid === lastReadMessageGUID);
      if (index !== -1) {
        return this.currentChatMessages.slice(index);
      }

      // If the pointer is outside the loaded page, do not infer ordering for tied timestamps.
      const timestamp = Date.parse(lastReadMessageDate);
      return this.currentChatMessages.filter(message => Date.parse(message.created_at) < timestamp);
    },

    updateMessagesReadStatus(lastReadMessageGUID, lastReadMessageDate) {
      const userGUID = useUserStore().currentUser.userGUID;
      for (const message of this.messagesThrough(lastReadMessageGUID, lastReadMessageDate)) {
        if (message.message_guid && message.user_guid === userGUID) {
          message.is_read = true;
        }
      }
    },

    /**
     * Marks a message as read and updates the last read message information.
     * Assumes the message is not read and is from another user
     * @param {Object} message - The message to mark as read.
     */
    markMessageAsRead(message) {
      const websocketStore = useWebsocketStore();
      // lastReadMessage is the current user's own read pointer (from the server or from this session)
      const isCurrentMessageNewer =
        Object.keys(this.lastReadMessage).length === 0 ||
        new Date(message.created_at) >= this.lastReadMessage.created_at;

      if (!isCurrentMessageNewer) {
        // the read pointer is already past this message (e.g. read in another tab): it is read
        message.is_read = true;
        return true;
      }

      // Send a WebSocket message indicating that the message has been read
      if (!websocketStore.sendMessageRead(message)) return false;

      // Update the last read message information
      this.lastReadMessage = {
        guid: message.message_guid,
        created_at: new Date(message.created_at),
      };

      message.is_read = true;

      // mark all earlier messages as read
      this.markMessagesAsReadAfter(message.message_guid);
      return true;
    },

    markMessagesAsReadAfter(targetMessageGuid) {
      const userStore = useUserStore();
      const index = this.currentChatMessages.findIndex(
        (message) => message.message_guid === targetMessageGuid
      );
      // mark all previous friend messages as read
      if (index !== -1) {
        this.currentChatMessages.slice(index + 1).forEach((message) => {
          if (message.user_guid !== userStore.currentUser.userGUID) {
            message.is_read = true;
          }
        });
      }
    },

    /**
     * Applies a read pointer reported by the server (e.g. from another tab):
     * marks the friend's messages up to it as read and advances the local watermark.
     */
    markFriendMessagesReadUntil(lastReadMessageGUID, lastReadMessageCreatedAt) {
      const userStore = useUserStore();
      const lastReadDate = new Date(lastReadMessageCreatedAt);
      if (isNaN(lastReadDate)) {
        return;
      }
      for (const message of this.messagesThrough(lastReadMessageGUID, lastReadMessageCreatedAt)) {
        if (message.user_guid !== userStore.currentUser.userGUID) {
          message.is_read = true;
        }
      }
      if (
        Object.keys(this.lastReadMessage).length === 0 ||
        lastReadDate > this.lastReadMessage.created_at
      ) {
        this.lastReadMessage = {
          guid: lastReadMessageGUID,
          created_at: lastReadDate,
        };
      }
      this.setIndexOfEarliestUnreadMessage();
    },

    calculateNewMessagesCountForChat() {
      // Use reduce to count unread messages for the specified user
      // ignore read status of own messages
      const userStore = useUserStore();

      return this.currentChatMessages.reduce((count, message) => {
        if (
          message.user_guid !== userStore.currentUser.userGUID &&
          !message.is_read
        ) {
          return count + 1;
        } else {
          return count;
        }
      }, 0);
    },
  },
  getters: {
    getEarliestUnreadMessageIndex: (state) => state.earliestUnreadMessageIndex,
  },
});
