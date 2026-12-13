<template>
  <div ref="messageBubble" class="bubble bubble-bottom-left">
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

<style scoped>
.bubble {
  position: relative;
  line-height: 24px;
  width: 300px;
  background: #f5f5f5;
  border-radius: 25px;
  text-align: center;
  color: #000;
}

.bubble-bottom-left:before {
  content: "";
  width: 0px;
  height: 0px;
  position: absolute;
  border-left: 24px solid #f5f5f5;
  /* Controls the left side of the triangle */
  border-right: 12px solid transparent;
  /* Controls the right side of the triangle (transparent) */
  border-top: 12px solid #f5f5f5;
  /* Controls the top side of the triangle */
  border-bottom: 20px solid transparent;
  /* Controls the bottom side of the triangle (transparent) */
  left: 10px;
  /* Position from the left edge of the bubble */
  bottom: -10px;
  /* Position from the bottom edge of the bubble */
  transform: rotate(10deg);
}
.bubble-bottom-left:dir(rtl)::before {
  left: auto;
  right: 10px;
  transform: scaleX(-1) rotate(10deg);
}
</style>
