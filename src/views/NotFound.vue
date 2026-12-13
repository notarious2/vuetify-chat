<template>
  <v-container class="text-center py-12">
    <h1 class="mb-3">{{ $t('pageNotFound') }}</h1>
    <p class="mb-6">{{ $t('pageNotFoundDescription') }}</p>
    <v-btn :to="{ name: 'Home' }" color="primary">{{ $t('goHome') }}</v-btn>
  </v-container>
</template>
