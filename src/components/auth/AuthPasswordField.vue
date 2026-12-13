<template>
  <v-text-field
    :model-value="modelValue"
    name="password"
    :label="$t('password')"
    :aria-label="$t('password')"
    :error-messages="errorKey ? $t(errorKey) : undefined"
    :autocomplete="autocomplete"
    :type="visible ? 'text' : 'password'"
    prepend-inner-icon="mdi-lock-outline"
    variant="outlined"
    density="comfortable"
    hide-details="auto"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <template #append-inner>
      <v-btn
        type="button"
        variant="text"
        size="small"
        :icon="visible ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
        :aria-label="$t(visible ? 'hidePassword' : 'showPassword')"
        @click="visible = !visible"
      />
    </template>
  </v-text-field>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  modelValue: String,
  errorKey: String,
  autocomplete: { type: String, required: true },
})

defineEmits(['update:modelValue'])

const visible = ref(false)
</script>
