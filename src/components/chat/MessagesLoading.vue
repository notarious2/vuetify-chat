<template>
    <!-- leave 90px to hold send message button -->
    <v-card class="d-flex flex-column justify-center " style="min-height: calc(100%-90px);">
        <v-card-title class="text-center" style="white-space: initial; font-family: Courgette">
            {{ $t('loadingMessages') }}
        </v-card-title>
        <v-progress-circular indeterminate color="primary" size="50" width="5  " class="mx-auto mt-3"></v-progress-circular>
    </v-card>
</template>

