<template>
  <div class="contacts-loading" role="status" :aria-label="$t('contacts')">
    <v-progress-linear indeterminate rounded color="primary" />
  </div>
</template>

<style scoped>
.contacts-loading {
  padding: 16px 8px;
}
</style>
