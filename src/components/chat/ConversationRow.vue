<template>
  <button type="button" class="conversation" :class="{ selected }" :aria-current="selected ? 'true' : undefined">
    <chat-avatar :name="name" :source="source" :status="status" />
    <span class="person">
      <span class="name" dir="auto">{{ name }}</span>
      <span v-if="username" class="username" dir="auto">@{{ username }}</span>
    </span>
    <span v-if="time || unread" class="details">
      <span v-if="time" dir="auto">{{ time }}</span>
      <span v-if="unread" class="unread">{{ unread }}</span>
    </span>
  </button>
</template>

<script setup>
import ChatAvatar from '@/components/chat/ChatAvatar.vue'

defineProps({
  name: { type: String, required: true },
  source: { type: String, default: '' },
  status: { type: String, default: '' },
  username: { type: String, default: '' },
  time: { type: String, default: '' },
  unread: { type: Number, default: 0 },
  selected: Boolean,
})
</script>

<style scoped>
.conversation {
  inline-size: 100%;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  min-height: 72px;
  border: 1px solid transparent;
  border-radius: 16px;
  padding: 8px;
  text-align: start;
  color: var(--chat-ink);
}

.conversation:hover { background: var(--chat-tint); }

.conversation.selected {
  background: var(--chat-selected);
  border-color: var(--chat-line);
}

.person, .details {
  display: grid;
  gap: 3px;
  min-width: 0;
}

.details { justify-items: end; }

.name, .username {
  display: block;
  text-overflow: ellipsis;
  overflow: hidden;
  white-space: nowrap;
}

.name { font-weight: 850; }

.username, .details {
  color: var(--chat-muted);
  font-size: .78rem;
}

.unread {
  min-width: 21px;
  padding: 1px 5px;
  background: var(--chat-accent);
  color: var(--chat-on-accent);
  border-radius: 999px;
  text-align: center;
  font-weight: 850;
}
</style>
