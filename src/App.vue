<template>
  <router-view />
</template>

<script setup>
import { watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useLocale } from 'vuetify'
import { language, translate } from '@/locales'

const route = useRoute()
const { current } = useLocale()
const pageTitles = { Home: 'homeTitle', Login: 'loginHeading', Register: 'registerHeading', GoogleCallback: 'authenticating', NotFound: 'pageNotFound' }

watchEffect(() => {
  current.value = language.value
  document.documentElement.lang = language.value
  document.documentElement.dir = language.value === 'ar' ? 'rtl' : 'ltr'
})

watchEffect(() => {
  const key = pageTitles[route.name]
  if (key) document.title = route.name === 'Home' ? translate(key) : `${translate(key)} · Ponder Pal`
})
</script>

<style>
@font-face {
  font-family: Nunito;
  src: url('@/assets/home/nunito-latin-wght-normal.woff2') format('woff2');
  font-weight: 200 1000;
  font-display: swap;
}

@font-face {
  font-family: Courgette;
  src: url('@/assets/fonts/Courgette-Regular.ttf');
}

@font-face {
  font-family: Sriracha;
  src: url('@/assets/fonts/Sriracha-Regular.ttf');
}
</style>
