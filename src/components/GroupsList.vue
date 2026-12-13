<template>
  <div aria-hidden="true" />
</template>

<script setup>
import { onMounted } from 'vue';
import { event } from "vue-gtag";

const groupsSelectedGA = async () => {
  event("groups-selected", {
    event_category: "analytics",
    event_label: "Groups Selected",
    value: 1,
  });
}

onMounted( async () => {
    await groupsSelectedGA();
})

</script>