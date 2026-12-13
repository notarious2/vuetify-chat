<template>
  <v-app :theme="authTheme">
    <default-bar v-if="$route.name !== 'Home'" />

    <default-view />
  </v-app>
</template>

<script setup>
  import { computed } from 'vue'
  import { useRoute } from 'vue-router'
  import { night } from '@/utils/landingTheme'
  import DefaultBar from './AppBar.vue'
  import DefaultView from './View.vue'

  defineOptions({ name: 'DefaultLayout' })

  const route = useRoute()
  const authTheme = computed(() => {
    if (route.name === 'Login' || route.name === 'Register') {
      return night.value ? 'midnight' : 'teal'
    }
    return undefined
  })
</script>
