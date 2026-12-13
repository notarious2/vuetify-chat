<template>
  <v-icon
    v-if="friendStatus === 'online'"
    size="x-small"
    class="mt-5 ms-n3 mb-n2 me-1"
    color="success" role="img" aria-hidden="false" :aria-label="$t('online')"
    >mdi-checkbox-blank-circle</v-icon
  >
  <v-icon
    v-else-if="friendStatus === 'inactive'"
    size="x-small"
    class="mt-5 ms-n3 mb-n2 me-1"
    color="orange-lighten-2" role="img" aria-hidden="false" :aria-label="$t('inactive')"
    >mdi-checkbox-blank-circle</v-icon
  >
  <v-icon v-else size="x-small" class="mt-5 ms-n3 mb-n2 me-1" color="teal-darken-1"
    ></v-icon
  >
</template>

<script setup>

defineProps(["friendStatus"]);

</script>