<template>
  <div style="width: 100%; height: 100vh;">
    <v-card class="d-flex flex-column justify-center bg-teal-lighten-4 px-10 py-10 mx-auto" style="min-height: 100%;">
      <v-card-title class="text-center" style="white-space: initial; font-family: Courgette">
        {{ $t('authenticating') }}
      </v-card-title>
      <v-progress-circular indeterminate color="teal" size="71" width="7" class="mx-auto mt-3"></v-progress-circular>
    </v-card>
  </div>
</template>



<script setup>
import { onMounted } from 'vue';
import { GOOGLE_OAUTH_STATE_KEY, useUserStore } from "@/store/userStore";


const userStore = useUserStore();

// sends the original tab to `path` and closes this pop-up (or navigates here when there is no opener)
const finish = (path) => {
  if (window.opener && !window.opener.closed) {
    window.opener.location.href = path;
    window.close();
  } else {
    window.location.replace(path);
  }
};

const authenticateViaBackend = async () => {
  const params = new URLSearchParams(window.location.hash.substring(1));
  const accessToken = params.get('access_token');
  const expectedState = localStorage.getItem(GOOGLE_OAUTH_STATE_KEY);
  localStorage.removeItem(GOOGLE_OAUTH_STATE_KEY);

  // only answers to a sign-in this browser started are accepted
  if (!accessToken || !expectedState || params.get('state') !== expectedState) {
    finish('/login/');
    return;
  }

  try {
    await userStore.loginWithGoogle(accessToken);
  } catch (error) {
    console.error("Google sign-in failed", error);
    finish('/login/');
    return;
  }
  finish('/chat/');
};

onMounted(async () => {
  await authenticateViaBackend();
})

</script>



