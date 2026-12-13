<template>
  <div ref="messageBubble">
    <slot></slot>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from "vue";
import { useObserverStore } from "@/store/observerStore";

const observerStore = useObserverStore();
const messageBubble = ref(null);

onMounted(() => {
  observerStore.observeElement(messageBubble.value);
});

onBeforeUnmount(() => {
  observerStore.unobserveElement(messageBubble.value);
});
</script>
