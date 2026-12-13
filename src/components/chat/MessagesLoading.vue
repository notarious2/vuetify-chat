<template>
  <div class="message-loading" role="status">
    <v-progress-circular indeterminate color="primary" size="33" width="3" />
    <span>{{ $t('loadingMessages') }}</span>
  </div>
</template>

<style scoped>
.message-loading {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 14px;
  color: var(--chat-muted);
}
</style>
