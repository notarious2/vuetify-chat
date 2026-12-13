<template>
  <div class="preview">
    <header>
      <span class="avatar" aria-hidden="true">🌱</span>
      <div>
        <h2>{{ $t('demoBot') }}</h2>
        <span class="status" role="status">{{ $t(typing ? 'typing' : 'online') }}</span>
      </div>
      <button type="button" :aria-label="$t('closeDemo')" @click="$emit('close')">
        <v-icon icon="mdi-close" />
      </button>
    </header>
    <p class="notice">{{ $t('demoNotice') }}</p>
    <div ref="thread" class="thread" role="log" :aria-label="$t('demoMessages')">
      <p v-for="(message, index) in messages" :key="index" :class="{ mine: message.mine }">
        <span dir="auto">{{ message.mine ? message.text : $t(message.key) }}</span>
        <v-icon
          v-if="message.mine"
          class="receipt"
          :icon="typing && index === messages.length - 1 ? 'mdi-check' : 'mdi-check-all'"
          size="17"
          role="img" aria-hidden="false"
          :aria-label="$t(typing && index === messages.length - 1 ? 'sent' : 'read')"
        />
      </p>
    </div>
    <form @submit.prevent="send">
      <input :dir="draft ? 'auto' : undefined" v-model="draft" :aria-label="$t('message')" :placeholder="$t('typeMessage')" maxlength="500" autocomplete="off">
      <button type="submit" :disabled="!draft.trim() || typing" :aria-label="$t('sendMessage')">
        <v-icon icon="mdi-send" size="20" />
      </button>
    </form>
  </div>
</template>

<script setup>
import { nextTick, onUnmounted, ref } from 'vue'

defineEmits(['close'])

const greeting = { key: 'demoGreeting' }
const replies = ['demoSnacks', 'demoFish', 'demoView']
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
    append({ key: replies[turn % replies.length] })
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
  margin-inline-start: auto;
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
  border-radius: 18px;
  border-end-start-radius: 4px;
  background: white;
  overflow-wrap: anywhere;
}

.thread .mine {
  margin-inline-start: auto;
  border-end-start-radius: 18px;
  border-end-end-radius: 4px;
}

.thread .mine, form button {
  color: white;
  background: #175fea;
}

.receipt {
  margin-inline-start: 4px;
}

form button:disabled {
  opacity: .5;
}

input {
  flex: 1;
  min-width: 0;
  color: inherit;
  border-radius: 24px;
  padding: 12px 16px;
}
</style>
