<template>
  <v-main :class="{ 'chat-layout': $route.name === 'Chat' }">
    <router-view />
  </v-main>
</template>

<script setup>
defineOptions({ name: 'DefaultView' })
</script>

<style scoped>
.chat-layout {
  transition: none;
}
</style>
