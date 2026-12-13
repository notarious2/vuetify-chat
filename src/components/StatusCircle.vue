<template>
  <span
    v-if="friendStatus === 'online' || friendStatus === 'inactive'"
    class="status-dot"
    :class="friendStatus"
    role="img"
    :aria-label="$t(friendStatus)"
  />
</template>

<script setup>
defineProps({ friendStatus: { type: String, required: true } })
</script>

<style scoped>
.status-dot {
  inline-size: 13px;
  block-size: 13px;
  border: 2px solid var(--chat-surface);
  border-radius: 50%;
  background: rgb(var(--v-theme-chat-online));
}

.inactive {
  background: #e9a83c;
}
</style>
