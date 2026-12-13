<template>
  <div class="preview">
    <header>
      <span class="avatar" aria-hidden="true">🌱</span>
      <div>
        <h2>Sprout · Demo bot</h2>
        <span class="status" role="status">{{ typing ? 'Typing…' : 'Online' }}</span>
      </div>
      <button type="button" aria-label="Close demo" @click="$emit('close')">
        <v-icon icon="mdi-close" />
      </button>
    </header>
    <p class="notice">Chat demo · Messages stay on this device.</p>
    <div ref="thread" class="thread" role="log" aria-label="Demo messages">
      <p v-for="(message, index) in messages" :key="index" :class="{ mine: message.mine }">
        {{ message.text }}
        <v-icon
          v-if="message.mine"
          :icon="typing && index === messages.length - 1 ? 'mdi-check' : 'mdi-check-all'"
          size="17"
          role="img"
          :aria-label="typing && index === messages.length - 1 ? 'Sent' : 'Read'"
        />
      </p>
    </div>
    <form @submit.prevent="send">
      <input v-model="draft" aria-label="Demo message" placeholder="Type a message…" maxlength="500" autocomplete="off">
      <button type="submit" :disabled="!draft.trim() || typing" aria-label="Send message">
        <v-icon icon="mdi-send" size="20" />
      </button>
    </form>
  </div>
</template>

<script setup>
import { nextTick, onUnmounted, ref } from 'vue'

defineEmits(['close'])

const greeting = { text: 'Hey! 👋 I’m heading to the lake. Want to come along?' }
const replies = [
  'I have snacks for two, just in case. 🍓',
  'The water is so clear today! I can see little fish. 🐟',
  'Wish you could see this view! ☀️',
]
const messages = ref([greeting])
const draft = ref('')
const typing = ref(false)
const thread = ref(null)
let timer

function append(message) {
  messages.value.push(message)
  nextTick(() => {
    if (thread.value) thread.value.scrollTop = thread.value.scrollHeight
  })
}

function send() {
  const text = draft.value.trim()
  if (!text || typing.value) return

  const turn = (messages.value.length - 1) / 2
  append({ text, mine: true })
  draft.value = ''
  typing.value = true
  timer = setTimeout(() => {
    typing.value = false
    append({ text: replies[turn % replies.length] })
  }, 1200)
}

onUnmounted(() => clearTimeout(timer))
</script>

<style scoped>
.preview {
  display: flex;
  flex-direction: column;
  max-height: 85dvh;
  border-radius: 26px;
  background: white;
  color: #102855;
  font: 650 1rem/1.4 Nunito, sans-serif;
  overflow: hidden;
}

header, form {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
}

h2 {
  font-size: 1.2rem;
  line-height: 1.2;
}

.avatar, button {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
}

.avatar {
  background: #fff0ba;
  font-size: 1.45rem;
}

.status {
  color: #08775a;
  font-size: .875rem;
}

header button {
  margin-left: auto;
}

.notice {
  text-align: center;
  padding: 10px;
  color: #3c5478;
  font-size: .85rem;
}

.thread, .notice, input {
  background: #edf6ff;
}

.thread {
  height: 290px;
  padding: 8px 16px 16px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.thread p {
  width: fit-content;
  max-width: 85%;
  margin-top: 10px;
  padding: 10px 14px;
  border-radius: 18px 18px 18px 4px;
  background: white;
  overflow-wrap: anywhere;
}

.thread .mine {
  margin-left: auto;
  border-radius: 18px 18px 4px;
}

.thread .mine, form button {
  color: white;
  background: #175fea;
}

form button:disabled {
  opacity: .5;
}

input {
  flex: 1;
  min-width: 0;
  border-radius: 24px;
  padding: 12px 16px;
}
</style>
