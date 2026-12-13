import { defineStore } from "pinia";
import { useMessageStore } from "@/store/messageStore";
import { useChatStore } from "@/store/chatStore";

// friend message bubbles waiting for a read receipt (kept outside reactive state: DOM nodes)
const pendingElements = new Set();
let visibilityListenerAdded = false;

export const useObserverStore = defineStore("observer", {
  state: () => {
    return {
      observer: null,
    };
  },
  actions: {
    initializeObserver() {
      const chatStore = useChatStore();

      this.observer = new IntersectionObserver(this.onElementObserved, {
        root: chatStore.chatWindow,
        threshold: 1.0,
      });
      // bubbles that mounted before this observer existed must be observed too
      pendingElements.forEach((element) => this.observer.observe(element));

      if (!visibilityListenerAdded) {
        // messages are only marked read while the tab is visible:
        // when the user comes back, re-check the bubbles that are on screen
        document.addEventListener("visibilitychange", () => {
          if (!document.hidden) {
            this.reobserveElements();
          }
        });
        visibilityListenerAdded = true;
      }
    },

    observeElement(element) {
      pendingElements.add(element);
      if (this.observer) {
        this.observer.observe(element);
      }
    },

    unobserveElement(element) {
      pendingElements.delete(element);
      if (this.observer) {
        this.observer.unobserve(element);
      }
    },

    reobserveElements() {
      if (!this.observer) {
        return;
      }
      // observing again makes the observer report the current intersection state of each element
      pendingElements.forEach((element) => {
        this.observer.unobserve(element);
        this.observer.observe(element);
      });
    },

    disconnectObserver() {
      if (this.observer) {
        this.observer.disconnect();
      }
    },

    onElementObserved(entries) {
      const messageStore = useMessageStore();
      const chatStore = useChatStore();

      // a hidden (background) tab must not mark messages as read; they stay pending until it is visible
      if (document.hidden) {
        return;
      }

      for (const entry of entries) {
        if (!entry.isIntersecting) {
          continue;
        }

        const message = messageStore.currentChatMessages.find(item => item.message_guid === entry.target.id);
        if (!message || message.is_read) {
          this.unobserveElement(entry.target);
          continue;
        }

        if (messageStore.markMessageAsRead(message)) {
          this.unobserveElement(entry.target);

          // find chat and recalculate new messages count
          const foundChatIndex = chatStore.directChats.findIndex(
            (chat) => chat.chat_guid === message.chat_guid
          );

          if (foundChatIndex !== -1) {
            // re-calculate new messages count for observed chat
            chatStore.directChats[foundChatIndex].new_messages_count = messageStore.calculateNewMessagesCountForChat();
            // re-calculate total unread messages count
            chatStore.calculateTotalUnreadMessagesCount();
          }

        // update 'unread messages' tab with some delay
        setTimeout(() => {
          messageStore.setIndexOfEarliestUnreadMessage();
        }, 2000);


        }
      }
    },
  },
});
