<template>
  <v-card class="rounded-0" color="panel" height="60px" :class="compactView ? 'rounded-te-0' : 'rounded-te-lg'">

    <v-card-title style="
              display: flex;
              justify-content: space-between;
              align-items: center;
            ">

      <div class="d-flex align-center">
        <button type="button" class="me-3 back-button" :aria-label="$t('back')" @click="goBack">
          <img :src="ArrowBackImageURL" alt="" :class="currentTheme === 'teal' ? 'filter-teal' : 'filter-midnight'" />
        </button>
        <img v-if="currentFriendImage && !currentFriendImageError" :src="currentFriendImage" class="profile-image"
          :alt="$t('profilePicture')" style="cursor: pointer;" @error="handleImageError()"
          @click="showPhoto = true" />
        <img v-else-if="currentFriendImageError" :src="notAvailablePhotoURL" alt=""
          class="profile-image">
        <img v-else :src="defaultPhotoURL" alt="" class="profile-image">
        <StatusCircle :friendStatus="friendStatuses[currentFriendGUID]" />
        <bdi class="ms-1">{{ currentFriendFirstName }}</bdi>
      </div>

      <v-menu :close-on-content-click="false">
        <template v-slot:activator="{ props }">
          <v-icon v-bind="props" size="large" color="primary" :aria-label="$t('chatOptions')">mdi-dots-vertical
          </v-icon>
        </template>
        <v-list bg-color="submenu">
          <v-list-item append-icon="mdi-delete" :title="$t('deleteChat')" @click="deleteChat(currentChatGUID)">
          </v-list-item>
        </v-list>
      </v-menu>
    </v-card-title>
    <v-dialog width="50%" v-model="showPhoto">
      <img :src="currentFriendImage" :class="compactView ? 'image-enlarged-small' : 'image-enlarged-large'"
        :alt="$t('profilePicture')">
    </v-dialog>
  </v-card>
</template>


<script setup>
import { storeToRefs } from "pinia";
import { useChatStore } from "@/store/chatStore";
import { useUserStore } from "@/store/userStore";
import { useMainStore } from "@/store/mainStore";
import { useWebsocketStore } from "@/store/websocketStore";

import { ref } from "vue";

import StatusCircle from "@/components/StatusCircle.vue";

const chatStore = useChatStore();
const userStore = useUserStore();
const mainStore = useMainStore();
const websocketStore = useWebsocketStore();


const { compactView } = storeToRefs(mainStore);
const { friendStatuses, currentTheme } = storeToRefs(userStore);
const { currentFriendUserName, currentFriendFirstName, currentFriendImageError, currentFriendGUID, currentFriendImage, chatSelected, currentChatGUID } = storeToRefs(chatStore);

const ArrowBackImageURL = new URL("@/assets/arrow_back.svg", import.meta.url).href;
const defaultPhotoURL = new URL("@/assets/photo-default.png", import.meta.url).href;
const notAvailablePhotoURL = new URL("@/assets/photo-not-available.png", import.meta.url).href;

const showPhoto = ref(false)

const goBack = () => {
  chatSelected.value = false;
  currentChatGUID.value = null;
  currentFriendImage.value = "";
  currentFriendUserName.value = "";
  currentFriendFirstName.value = "";
  currentFriendGUID.value = "";
}

const handleImageError = () => {
  currentFriendImageError.value = true;
};

const deleteChat = async (chatGUID) => {
  const chatDeleted = await chatStore.deleteDirectChat(chatGUID)
  if (chatDeleted) {
    goBack();
    await websocketStore.sendChatDeleted(chatGUID)
  }
};


</script>

<style scoped>
.back-button img {
  display: block;
  height: 30px;
}

.back-button:dir(rtl) img {
  transform: scaleX(-1);
}

.filter-teal {
  filter: invert(35%) sepia(21%) saturate(3419%) hue-rotate(145deg) brightness(95%) contrast(102%);
}

.filter-midnight {
  filter: brightness(0) saturate(100%) invert(85%) sepia(73%) saturate(41%) hue-rotate(352deg) brightness(113%) contrast(93%);
}

.image-enlarged-large {
  border-radius: 50%;
  width: 500px;
  height: 500px;
  object-fit: cover;
}

.image-enlarged-small {
  border-radius: 50%;
  width: 300px;
  height: 300px;
  object-fit: cover;
  position: absolute;
  bottom: 0;
  left: -25%;
}
</style>