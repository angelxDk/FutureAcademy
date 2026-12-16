import { configureMonitoring } from './services/monitoring';
import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import 'vuetify/styles';
import { createVuetify } from 'vuetify';
// components e directives não são importados aqui — vite-plugin-vuetify faz tree-shaking automático
import { aliases, mdi } from 'vuetify/iconsets/mdi';
import { router } from './router';
import './main.css';
import './workspace.css';
import './sketchbook.css';

const vuetify = createVuetify({
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          background: '#FBF8F2',
          surface: '#FFFFFF',
          'on-background': '#1F1D1A',
          'on-surface': '#1F1D1A',
          'on-primary': '#FBF8F2',
          primary: '#1F1D1A',
          secondary: '#4F6FF0',
          accent: '#E8649A',
          info: '#4F6FF0',
          success: '#2F9A7B',
          warning: '#B7791F',
          error: '#C8503C'
        }
      },
      dark: {
        dark: true,
        colors: {
          background: '#171614',
          surface: '#211F1C',
          'on-background': '#F1ECE2',
          'on-surface': '#F1ECE2',
          'on-primary': '#171614',
          'on-secondary': '#171614',
          primary: '#F1ECE2',
          secondary: '#8FA6FF',
          accent: '#F59AC0',
          info: '#8FA6FF',
          success: '#7FD9C0',
          warning: '#F0C476',
          error: '#F09A8A'
        }
      }
    }
  },
  icons: {
    defaultSet: 'mdi',
    aliases,
    sets: {
      mdi
    }
  }
});

const pinia = createPinia();

const app = createApp(App).use(vuetify).use(pinia).use(router);
configureMonitoring(app);
app.mount('#app');
