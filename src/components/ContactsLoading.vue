<template>
    <div class="bg-items">
      <v-text-field variant="solo" class="mx-3 py-2 search-input" rounded prepend-inner-icon="mdi-magnify" clearable
        :aria-label="$t('searchContacts')" :placeholder="$t('searchContacts')" hide-details></v-text-field>
    </div>
  </template>