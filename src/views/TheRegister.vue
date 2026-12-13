<template>
  <auth-screen registration :busy="isSubmitting" @google="userStore.googleAuthenticate()">
    <form class="auth-form" novalidate @submit="submit">
      <div class="name-fields">
        <v-text-field
          v-model="firstName.value.value"
          name="given-name"
          :label="$t('firstName')"
          :aria-label="$t('firstName')"
          :error-messages="firstName.errorMessage.value ? $t(firstName.errorMessage.value) : undefined"
          autocomplete="given-name"
          variant="outlined"
          density="comfortable"
          hide-details="auto"
          dir="auto"
        />
        <v-text-field
          v-model="lastName.value.value"
          name="family-name"
          :label="$t('lastName')"
          :aria-label="$t('lastName')"
          :error-messages="lastName.errorMessage.value ? $t(lastName.errorMessage.value) : undefined"
          autocomplete="family-name"
          variant="outlined"
          density="comfortable"
          hide-details="auto"
          dir="auto"
        />
      </div>

      <v-text-field
        v-model="username.value.value"
        name="username"
        :label="$t('username')"
        :aria-label="$t('username')"
        :error-messages="username.errorMessage.value ? $t(username.errorMessage.value) : undefined"
        autocomplete="username"
        autocapitalize="none"
        :spellcheck="false"
        prepend-inner-icon="mdi-at"
        variant="outlined"
        density="comfortable"
        hide-details="auto"
      />

      <v-text-field
        v-model="email.value.value"
        name="email"
        type="email"
        :label="$t('email')"
        :aria-label="$t('email')"
        :error-messages="email.errorMessage.value ? $t(email.errorMessage.value) : undefined"
        autocomplete="email"
        autocapitalize="none"
        prepend-inner-icon="mdi-email-outline"
        variant="outlined"
        density="comfortable"
        hide-details="auto"
      />

      <auth-password-field
        v-model="password.value.value"
        :error-key="password.errorMessage.value"
        autocomplete="new-password"
      />

      <v-file-input
        v-model="profileImage.value.value"
        :label="$t('optionalPicture')"
        :aria-label="$t('optionalPicture')"
        :error-messages="profileImage.errorMessage.value ? $t(profileImage.errorMessage.value) : undefined"
        :hint="$t('imageSize')"
        accept="image/jpeg,image/png,image/webp"
        :prepend-icon="null"
        prepend-inner-icon="mdi-camera-outline"
        variant="outlined"
        density="comfortable"
        clearable
        show-size
        hide-details="auto"
      />

      <p v-if="registrationError" class="auth-error" role="alert">
        {{ language === 'en' && backendError ? backendError : $t(registrationError) }}
      </p>

      <v-btn
        class="auth-submit" type="submit" color="primary" block
        :loading="isSubmitting" :disabled="isSubmitting"
      >
        {{ $t('register') }}
      </v-btn>
    </form>
  </auth-screen>
</template>

<script setup>
import { ref } from "vue";
import { language } from "@/locales";
import { useField, useForm } from "vee-validate";
import { useUserStore } from "@/store/userStore";

import { useRouter } from "vue-router";
import AuthScreen from '@/components/auth/AuthScreen.vue';
import AuthPasswordField from '@/components/auth/AuthPasswordField.vue';


const userStore = useUserStore();
const router = useRouter();
const registrationError = ref(null);
const backendError = ref(null);

const supportedImageFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']


// Shared validation function for firstName, lastName, and username
function validateName(value) {
  if (!value) {
    return "required"
  } else if (value?.length < 2) {
    return "minTwo";
  } else {
    return true;
  }
}
const { handleSubmit, isSubmitting } = useForm({
  validationSchema: {
    firstName(value) {
      return validateName(value);
    },
    lastName(value) {
      return validateName(value);
    },
    username(value) {
      if (!value) {
        return "required"
      } else if (value.length < 2) {
        return "minTwo";
      } else if (value.length > 150) {
        return "profileFieldTooLong";
      } else if (/\s/.test(value)) {
        return "noSpaces";
      } else if (!/^[A-Za-z0-9_.-]+$/.test(value)) {
        return "usernameCharacters";
      }
      return true;
    },
    // shorter regex alternative: /[^\s@]+@[^\s@]+\.[^\s@]+/
    email(value) {
      // This pattern preserves the existing RFC-2822 address validation.
      if (/\s/.test(value)) {
        return "noSpaces";
      }
      // eslint-disable-next-line no-control-regex
      if (/(?:[a-z0-9+!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*|"(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21\x23-\x5b\x5d-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])*")@(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?|\[(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?|[a-z0-9-]*[a-z0-9]:(?:[\x01-\x08\x0b\x0c\x0e-\x1f\x21-\x5a\x53-\x7f]|\\[\x01-\x09\x0b\x0c\x0e-\x7f])+)\])/i.test(value)) return true;
      return "validEmail";
    },
    password(value) {
      const length = Array.from(value ?? "").length;
      if (length < 6) return "minPassword";
      if (length > 128) return "passwordTooLong";
      return true;
    },

    profileImage(value) {
      if (value?.[0]?.size > (5 * 1024 * 1024)) {
        return "imageSize";
      }
      if (value?.[0] && !supportedImageFormats.includes(value[0].type)) {
        return "imageFormat";
      }
      return true;
    },
  },
});
const firstName = useField("firstName");
const lastName = useField("lastName");
const username = useField("username");
const email = useField("email");
const password = useField("password");
const profileImage = useField("profileImage");

const submit = handleSubmit(async (data) => {
  registrationError.value = null;
  backendError.value = null;
  const userData = {
    first_name: data.firstName,
    last_name: data.lastName,
    username: data.username,
    email: data.email,
    password: data.password,
    uploaded_image: data.profileImage?.[0]
  };

  try {
    await userStore.register(userData);
  } catch (error) {
    const detail = error.response?.data?.detail;
    if (Array.isArray(detail)) {
      backendError.value = detail.map((item) => item?.msg).filter(Boolean).join(", ");
    } else {
      backendError.value = typeof detail === "string" ? detail : null;
    }
    if (!error.response) {
      registrationError.value = "networkError";
    } else {
      registrationError.value = "registrationError";
    }
    return;
  }
  await router.push({ name: 'Login' });
});
</script>

<style scoped>
.name-fields {
  display: grid;
  align-items: start;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 390px) {
  .name-fields { grid-template-columns: minmax(0, 1fr); }
}
</style>
