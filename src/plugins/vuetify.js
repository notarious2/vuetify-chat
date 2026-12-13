/**
 * plugins/vuetify.js
 *
 * Framework documentation: https://vuetifyjs.com`
 */

// Styles
import "@mdi/font/css/materialdesignicons.css";
import "vuetify/styles";

// Composables
import { createVuetify } from "vuetify";
import { language, vuetifyMessages } from "@/locales";

// https://vuetifyjs.com/en/introduction/why-vuetify/#feature-guides
export default createVuetify({
  locale: { locale: language.value, messages: vuetifyMessages },
  theme: {
    defaultTheme: 'teal',
    themes: {
      teal: {
        dark: false,
        colors: {
          background: '#e9f7f6',
          surface: '#ffffff',
          'on-surface': '#142d48',
          primary: '#087773',
          'on-primary': '#ffffff',
          secondary: '#ffbf36',
          'chat-muted': '#50677a',
          'chat-line': '#d6e7ea',
          'chat-tint': '#eff9fa',
          'chat-selected': '#d5f4ef',
          'chat-outgoing': '#bceee5',
          'chat-orbit': '#cbeef5',
          'chat-online': '#087e69',
        },
      },
      midnight: {
        dark: true,
        colors: {
          background: '#101930',
          surface: '#18243d',
          'on-surface': '#edf5ff',
          primary: '#6de1d2',
          'on-primary': '#10253b',
          secondary: '#ffcb44',
          'chat-muted': '#aebed2',
          'chat-line': '#344660',
          'chat-tint': '#141f36',
          'chat-selected': '#223f50',
          'chat-outgoing': '#244e55',
          'chat-orbit': '#213655',
          'chat-online': '#71e4bf',
        },
      },
    },
  },
});
