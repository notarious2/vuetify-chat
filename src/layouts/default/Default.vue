<template>
  <v-app>
    <default-bar v-if="$route.name !== 'Home'" />

    <default-view />
  </v-app>
</template>

<script setup>
  import DefaultBar from './AppBar.vue'
  import DefaultView from './View.vue'

  defineOptions({ name: 'DefaultLayout' })
</script>
