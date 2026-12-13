<template>
  <auth-screen :busy="isSubmitting" @google="userStore.googleAuthenticate()">
    <form class="auth-form" novalidate @submit="submit">
      <v-text-field
        v-model="username.value.value"
        name="username"
        :label="$t('usernameOrEmail')"
        :aria-label="$t('usernameOrEmail')"
        :error-messages="username.errorMessage.value ? $t(username.errorMessage.value) : undefined"
        autocomplete="username"
        autocapitalize="none"
        :spellcheck="false"
        prepend-inner-icon="mdi-account-outline"
        variant="outlined"
        density="comfortable"
        hide-details="auto"
      />

      <auth-password-field
        v-model="password.value.value"
        :error-key="password.errorMessage.value"
        autocomplete="current-password"
      />

      <p v-if="loginError" class="auth-error" role="alert">
        {{ language === 'en' && backendError ? backendError : $t(loginError) }}
      </p>

      <v-btn
        class="auth-submit" type="submit" color="primary" block
        :loading="isSubmitting" :disabled="isSubmitting"
      >
        {{ $t('login') }}
      </v-btn>
    </form>
  </auth-screen>
</template>

<script setup>
import { ref } from 'vue'
import { useField, useForm } from 'vee-validate'
import { useRouter } from 'vue-router'
import { event } from 'vue-gtag'
import { language } from '@/locales'
import { useUserStore } from '@/store/userStore'
import AuthScreen from '@/components/auth/AuthScreen.vue'
import AuthPasswordField from '@/components/auth/AuthPasswordField.vue'

const userStore = useUserStore()
const router = useRouter()
const loginError = ref(null)
const backendError = ref(null)

const { handleSubmit, isSubmitting } = useForm({
  validationSchema: {
    username(value) {
      if (!value) return 'required'
      if (value.length < 2) return 'minTwo'
      if (/\s/.test(value)) return 'noSpaces'
      return true
    },
    password(value) {
      return value?.length >= 6 || 'minPassword'
    },
  },
})

const username = useField('username')
const password = useField('password')

const submit = handleSubmit(async (userData) => {
  loginError.value = null
  backendError.value = null
  try {
    await userStore.login(userData)
  } catch (error) {
    const detail = error.response?.data?.detail
    backendError.value = typeof detail === 'string' ? detail : null
    loginError.value = error.message === 'Network Error' ? 'networkError' : 'loginError'
    return
  }

  event('user-logged-in', {
    event_category: 'analytics',
    event_label: 'User Logged In',
    value: 1,
  })
  await router.push({ name: 'Chat' })
})
</script>
