<template>
  <v-app :theme="userStore.settings.theme" :class="['app-root', `theme-${userStore.settings.theme}`, { 'app-root--focused': workspace.focusMode && authUser && !route.meta.public, 'app-root--desk': workspace.deskMode && authUser && !route.meta.public && route.name !== 'login' }]" style="background: var(--app-bg) !important;">
    <canvas v-show="showAnimatedBackground" id="bg-canvas-3d" class="three-bg" aria-hidden="true"></canvas>
    <PwaStatus />

    <v-main style="position: relative; z-index: 10;">
      <v-container fluid class="py-6" :class="{ 'auth-container': (!authUser || route.name === 'login') && !authLoading }">
        <router-view v-if="route.meta.public" />

        <div v-else-if="authLoading" class="d-flex flex-column align-center justify-center" style="min-height: 70vh; gap: 16px" role="status" aria-live="polite">
          <v-progress-circular indeterminate size="48" color="primary" />
          <p class="text-medium-emphasis">Carregando Future Academy...</p>
        </div>

        <PublicInfoSection v-else-if="!authUser && route.name === 'dashboard'" />

        <AuthPortal v-else-if="!authUser || route.name === 'login'" :signed-in="!!authUser" :busy="authStore.authBusy" :feedback="authStore.authFeedback" :feedback-type="authStore.authFeedbackType" :can-resend-confirmation="authStore.authCanResendConfirmation" :confirmation-email="authStore.authConfirmationEmail" :recovery-requested="authStore.authRecoveryRequested" @google="loginWithGoogle" @facebook="loginWithFacebook" @submit="loginWithEmail" @reset-password="authStore.resetPassword" @resend-confirmation="authStore.resendConfirmation" @clear-feedback="authStore.clearAuthFeedback" />

        <template v-else>
          <header class="app-header mb-6">
            <div class="app-header__left">
              <div class="app-logo-wrap">
                <span class="app-header__mark" role="img" aria-label="Future Academy">F</span>
              </div>
              <div class="app-header__titles">
                <h1 class="app-header__title">Future Academy</h1>
                <p class="app-header__subtitle">seu espaço de aprendizado</p>
              </div>
            </div>

            <form class="app-search" role="search" @submit.prevent="runGlobalSearch">
              <v-icon icon="mdi-magnify" size="18" aria-hidden="true" />
              <input ref="globalSearchInput" v-model="globalSearch" type="search" placeholder="Buscar no caderno…" aria-label="Buscar no caderno" />
              <kbd aria-hidden="true">⌘K</kbd>
            </form>

            <div class="app-header__right">
              <button type="button" class="header-icon-btn" :class="{ 'header-icon-btn--on': settings.notificationsEnabled }" :aria-label="notificationsEnabledLabel" :title="notificationsEnabledLabel" @click="enableNotifications">
                <v-icon :icon="settings.notificationsEnabled ? 'mdi-bell-ring-outline' : 'mdi-bell-outline'" size="20" />
              </button>
              <button class="theme-toggle" :class="{ 'theme-toggle--light': settings.theme === 'light' }" @click="toggleTheme" :title="settings.theme === 'dark' ? 'Mudar para claro' : 'Mudar para escuro'">
                <span class="theme-toggle__icon" :key="settings.theme">
                  <!-- Sol (tema light / classic) -->
                  <svg v-if="settings.theme !== 'dark'" class="theme-icon theme-icon--sun" viewBox="0 0 24 24" width="22" height="22" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g class="sun-rays-group">
                      <line x1="12" y1="2"    x2="12" y2="5.5"  stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                      <line x1="12" y1="18.5" x2="12" y2="22"   stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                      <line x1="2"  y1="12"   x2="5.5" y2="12"  stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                      <line x1="18.5" y1="12" x2="22" y2="12"   stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                      <line x1="4.93" y1="4.93"   x2="7.05"  y2="7.05"  stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                      <line x1="16.95" y1="16.95" x2="19.07" y2="19.07" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                      <line x1="19.07" y1="4.93"  x2="16.95" y2="7.05"  stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                      <line x1="7.05"  y1="16.95" x2="4.93"  y2="19.07" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                    </g>
                    <circle cx="12" cy="12" r="4.5" fill="currentColor"/>
                  </svg>
                  <!-- Lua (tema dark) -->
                  <svg v-else class="theme-icon theme-icon--moon" viewBox="0 0 24 24" width="20" height="20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" fill="currentColor"/>
                    <circle cx="17.5" cy="5"   r="0.9" fill="currentColor" opacity="0.55"/>
                    <circle cx="20"   cy="9.5" r="0.6" fill="currentColor" opacity="0.38"/>
                    <circle cx="15"   cy="2.5" r="0.5" fill="currentColor" opacity="0.3"/>
                  </svg>
                </span>
              </button>
              <v-menu location="bottom end">
                <template #activator="{ props }">
                  <button v-bind="props" type="button" class="user-profile-chip" aria-label="Abrir menu da conta">
                    <v-avatar size="32" class="user-avatar-img"><v-img :src="profile.photo || authUser.photo" :alt="authUser.name" cover /></v-avatar>
                    <span class="user-profile-name">{{ (profile.name || authUser.name).split(' ')[0] }}</span>
                    <v-icon icon="mdi-chevron-down" size="16" />
                  </button>
                </template>
                <v-list density="comfortable" rounded="lg" min-width="190" aria-label="Menu da conta">
                  <v-list-item :to="{ name: 'profile' }" prepend-icon="mdi-account-edit-outline" title="Editar perfil" />
                  <v-list-item to="/ajuda" prepend-icon="mdi-lifebuoy" title="Ajuda e suporte" />
                </v-list>
              </v-menu>
              <button type="button" class="header-icon-btn header-icon-btn--logout" aria-label="Sair" title="Sair" @click="showLogoutDialog = true">
                <v-icon icon="mdi-logout" size="19" />
              </button>
            </div>
          </header>

          <div class="academy-shell" :class="{ 'academy-shell--compact': workspace.compactSidebar }">
            <AcademySidebar />
            <div class="academy-main" ref="sectionContent">
              <div v-if="authStore.dataLoading" class="glass-card p-8 text-center"><v-progress-circular indeterminate color="primary" /><p class="mt-3">Abrindo seu fichário...</p></div>
              <StudyWorkspace v-else />
              <section v-show="!workspace.focusMode && (!workspace.deskMode || workspace.active === 'focus-music')" class="focus-player-region" aria-label="Música de foco">
                <v-card v-show="focusPlayer.visible" rounded="lg" elevation="0" class="spotify-dock" :class="{ 'spotify-dock--collapsed': focusPlayer.collapsed }">
                  <div class="spotify-dock__header">
                    <div class="spotify-dock__title">
                      <v-icon icon="mdi-spotify" size="24" color="primary" />
                      <div class="spotify-dock__copy">
                        <span>Música de foco</span>
                        <strong>{{ activeFocusPlaylist?.name || 'Spotify Player' }}</strong>
                      </div>
                    </div>
                    <div class="spotify-dock__actions">
                      <v-btn size="small" variant="text" color="primary" :aria-label="focusPlayer.collapsed ? 'Expandir player' : 'Recolher player'" :icon="focusPlayer.collapsed ? 'mdi-chevron-down' : 'mdi-chevron-up'" @click="toggleFocusPlayerCollapse" />
                      <v-btn size="small" variant="text" color="primary" icon="mdi-close" aria-label="Ocultar player" @click="closeFocusPlayer" />
                    </div>
                  </div>
                  <div v-show="!focusPlayer.collapsed" class="spotify-dock__body">
                    <iframe :src="currentEmbedUrl" width="100%" height="152" title="Player do Spotify" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" />
                  </div>
                </v-card>
                <v-btn v-if="!focusPlayer.visible" class="spotify-dock-reopen" color="primary" variant="tonal" prepend-icon="mdi-spotify" @click="openFocusPlayer">Reabrir música de foco</v-btn>
              </section>
            </div>
          </div>
        </template>
      </v-container>
    </v-main>

    <v-snackbar v-model="toast.visible" location="bottom right" color="primary">
      {{ toast.message }}
    </v-snackbar>

    <v-dialog v-model="showLogoutDialog" max-width="360" persistent>
      <div class="logout-glass-card">
        <div class="logout-glass-card__shine" aria-hidden="true"></div>

        <div class="logout-glass-card__icon-wrap">
          <div class="logout-glass-card__icon-ring">
            <v-icon icon="mdi-logout-variant" size="28" color="error" />
          </div>
        </div>

        <h2 class="logout-glass-card__title">Sair da conta</h2>
        <p class="logout-glass-card__body">Tem certeza que deseja encerrar sua sessão?</p>

        <div class="logout-glass-card__actions">
          <button class="logout-btn logout-btn--cancel" @click="showLogoutDialog = false">Cancelar</button>
          <button class="logout-btn logout-btn--confirm" @click="showLogoutDialog = false; logout()">
            <v-icon icon="mdi-logout-variant" size="16" class="mr-1" />
            Sair
          </button>
        </div>
      </div>
    </v-dialog>
  </v-app>
</template>

<script setup>
import PwaStatus from './components/PwaStatus.vue';
import { 
  nextTick, ref, computed, watch, onMounted, onBeforeUnmount 
} from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from './stores/useAuthStore';
import { useAppStore } from './stores/useAppStore';
import { useUserStore } from './stores/useUserStore';
import { useTheme } from 'vuetify';

import { useSyncStore } from './stores/useSyncStore';
import { useWorkspaceStore } from './stores/useWorkspaceStore';
import AcademySidebar from './components/AcademySidebar.vue';
import AuthPortal from './components/AuthPortal.vue';
import StudyWorkspace from './components/StudyWorkspace.vue';
import PublicInfoSection from './sections/PublicInfoSection.vue';
import { use3DScene } from './composables/use3DScene';

// -- GSAP Local Loading --
let _gsap = null;
async function loadGsap() {
  if (!_gsap) _gsap = (await import('gsap')).gsap;
  return _gsap;
}

// -- Stores --
const syncStore = useSyncStore();
const workspace = useWorkspaceStore();
const router = useRouter();
const globalSearch = ref('');
const globalSearchInput = ref(null);
const runGlobalSearch = () => {
  const q = globalSearch.value.trim();
  router.push({ name: 'records', query: q ? { q } : {} });
};
const focusGlobalSearch = (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && globalSearchInput.value) { event.preventDefault(); globalSearchInput.value.focus(); }
};
const route = useRoute();
const authStore = useAuthStore();
const appStore = useAppStore();
const userStore = useUserStore();
const vuetifyTheme = useTheme();

const { authUser, authLoading } = storeToRefs(authStore);
const { toast, focusPlayer, focusPlaylists, activePlaylistIndex } = storeToRefs(appStore);
const { settings, profile } = storeToRefs(userStore);

// -- Local UI State --
const showLogoutDialog = ref(false);

const sectionContent = ref(null);

// -- Components --
// Vue Router handled dynamically through 'router-view' components.

// -- 3D Scene --
const { init3DScene, destroy3DScene, pauseCanvas, resumeCanvas, update3DTheme } = use3DScene(appStore);
const prefersReducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const showAnimatedBackground = computed(() => !!authStore.authUser && !route.meta.public && route.name !== 'login' && !prefersReducedMotion);

// -- Theme & Config --
const syncTheme = (themeName) => {
  const normalized = themeName === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', normalized);
  vuetifyTheme.change(normalized);
  update3DTheme();
};

const toggleTheme = async () => {
  userStore.settings.theme = userStore.settings.theme === 'dark' ? 'light' : 'dark';
  syncTheme(userStore.settings.theme);
  
  // Persist locally for next load natively
  syncStore.persistState();
  appStore.showToast(`Tema alterado para ${userStore.settings.theme}.`);
};

const notificationsEnabledLabel = computed(() => 
  userStore.settings.notificationsEnabled ? 'Notificações ativadas' : 'Ativar notificações'
);

const enableNotifications = async () => {
  if (!('Notification' in window)) {
    appStore.showToast('Navegador não suporta.');
    return;
  }
  
  
  if (Notification.permission === 'granted') {
    userStore.settings.notificationsEnabled = true;
    appStore.showToast('Notificações já permitidas.');
    syncStore.persistState();
    return;
  }
  
  Notification.requestPermission().then((permission) => {
    userStore.settings.notificationsEnabled = permission === 'granted';
    if (permission === 'granted') appStore.showToast('Notificações ativadas.');
    syncStore.persistState();
  });
};

// -- Auth Methods --
const afterLogin = () => { if (authStore.authUser && route.name === 'login') router.replace('/'); };
const loginWithGoogle = async () => { await authStore.loginWithGoogle(); afterLogin(); };
const loginWithFacebook = async () => { await authStore.loginWithFacebook(); afterLogin(); };
const loginWithEmail = async ({ mode, name, email, password, confirm }) => {
  authStore.authEmail = email;
  authStore.authPassword = password;
  await authStore.loginWithEmail(mode, name, confirm);
  afterLogin();
};
const logout = () => {
  authStore.logout();
};

// -- App Functionality --
const animateSectionIn = async () => {
  await nextTick();
  if (!sectionContent.value) return;
  const gsap = await loadGsap();
  gsap.fromTo(
    sectionContent.value,
    { autoAlpha: 0, y: 12 },
    { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' }
  );
};

const openFocusPlayer = () => {
  appStore.focusPlayer.visible = true;
  appStore.focusPlayer.collapsed = false;
};
const closeFocusPlayer = () => appStore.focusPlayer.visible = false;
const toggleFocusPlayerCollapse = () => appStore.focusPlayer.collapsed = !appStore.focusPlayer.collapsed;

const currentEmbedUrl = computed(() => {
  if (!focusPlaylists.value.length) return '';
  const pl = focusPlaylists.value[activePlaylistIndex.value];
  return pl ? pl.embedUrl : focusPlaylists.value[0].embedUrl;
});

const activeFocusPlaylist = computed(() => {
  if (!focusPlaylists.value.length) return null;
  return focusPlaylists.value[activePlaylistIndex.value] || focusPlaylists.value[0];
});

// Enter the desk with compact music controls; the iframe stays mounted and playing.
watch(() => workspace.deskMode, active => { if (active) appStore.focusPlayer.collapsed = true; });


// -- Lifecycle --
let _canvasFocusIn = null;
let _canvasFocusOut = null;

onMounted(() => {
  authStore.initAuth();
  animateSectionIn();
  
  watch(() => userStore.settings.theme, (newVal) => {
    syncTheme(newVal);
  }, { immediate: true });
  
  // The animated background runs on every signed-in workspace page (not on public pages or the entrance).
  watch(showAnimatedBackground, active => {
    if (active) init3DScene();
    else destroy3DScene();
  }, { immediate: true });

  // Pausar canvas 3D enquanto o usuário digita (libera GPU/compositor)
  _canvasFocusIn = (e) => { if (e.target.matches('input, textarea, [contenteditable]')) pauseCanvas(); };
  _canvasFocusOut = () => resumeCanvas();
  document.addEventListener('focusin', _canvasFocusIn);
  window.addEventListener('keydown', focusGlobalSearch);
  document.addEventListener('focusout', _canvasFocusOut);
});

onBeforeUnmount(() => {
  authStore.cleanup();
  destroy3DScene();
  window.removeEventListener('keydown', focusGlobalSearch);
  if (_canvasFocusIn) document.removeEventListener('focusin', _canvasFocusIn);
  if (_canvasFocusOut) document.removeEventListener('focusout', _canvasFocusOut);
});
</script>

<style scoped>
.three-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  opacity: 0.12;
}

:global(html[data-theme='light'] .three-bg) { opacity:0.48; }

/* ── Header ─────────────────────────────── */
.app-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 6px 4px 18px;
  border-bottom: 1px solid rgb(var(--gold-500) / 0.2);
}

.app-header > .academy-navigation--header { flex: 0 1 auto; margin-inline: auto; }

.app-header__left {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.app-header__logo {
  height: 52px;
  width: auto;
  display: block;
}

/* ── Logo wrapper (layout) ────────────── */
.app-logo-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.app-logo-wrap--login {
  margin: 0 auto 1rem;
}

.app-header__titles {
  min-width: 0;
}

.app-header__title {
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1.2;
  color: var(--app-text);
  margin: 0;
  white-space: nowrap;
}

.app-header__subtitle {
  font-size: 0.75rem;
  color: var(--app-muted);
  margin: 2px 0 0;
  white-space: nowrap;
}

.app-header__right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

@media (max-width: 600px) {
  .app-header__logo { height: 40px; }
  .app-header__title { font-size: 1rem; }
  .app-header__subtitle { display: none; }
}

/* ── Theme toggle (sun / moon) ────────── */
.theme-toggle {
  position: relative;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1.5px solid rgb(var(--gold-500) / 0.35);
  background: rgb(var(--dark-800) / 0.5);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  transition: border-color 0.3s ease, background 0.3s ease, box-shadow 0.3s ease;
}

.theme-toggle:hover {
  border-color: rgb(var(--gold-500) / 0.6);
  box-shadow: 0 0 12px rgb(var(--gold-500) / 0.2);
}

.theme-toggle--light {
  background: rgba(255, 248, 238, 0.7);
}

.theme-toggle__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  perspective: 400px;
  animation: theme-icon-3d 0.55s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

@keyframes theme-icon-3d {
  0%   { opacity: 0; transform: perspective(400px) rotateY(-160deg) scale(0.3); }
  65%  { transform: perspective(400px) rotateY(12deg) scale(1.08); }
  100% { opacity: 1; transform: perspective(400px) rotateY(0deg) scale(1); }
}

/* Sol */
.theme-icon--sun {
  color: rgb(var(--gold-400, 251 191 36));
  filter: drop-shadow(0 0 5px rgba(251, 191, 36, 0.55)) drop-shadow(0 0 2px rgba(251, 191, 36, 0.35));
}

.theme-icon--sun .sun-rays-group {
  transform-box: fill-box;
  transform-origin: center;
  animation: sun-rays-spin 9s linear infinite;
}

@keyframes sun-rays-spin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}

/* Lua */
.theme-icon--moon {
  color: #eed59a;
  filter: drop-shadow(0 0 6px rgba(238, 213, 154, 0.45)) drop-shadow(0 0 2px rgba(238, 213, 154, 0.25));
}

/* Perfil do usuário */
.user-profile-chip:focus-visible { outline:2px solid rgb(var(--gold-500)); outline-offset:4px; }
.user-profile-chip {
  cursor:pointer;
  font:inherit;
  color:var(--app-text);
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgb(var(--dark-700) / 0.55);
  border: 1px solid rgb(var(--gold-500) / 0.22);
  border-radius: 999px;
  padding: 3px 12px 3px 4px;
  cursor: default;
  transition: border-color 0.2s ease;
}

.user-profile-chip:hover {
  border-color: rgb(var(--gold-500) / 0.45);
}

.user-profile-name {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--app-text);
  white-space: nowrap;
}

.nav-item {
  transition: background-color 0.2s ease;
}

.nav-item:hover {
  background-color: rgba(116, 73, 44, 0.08);
}

:global(html[data-theme='dark'] .nav-item:hover) {
  background-color: rgba(99, 102, 241, 0.18);
}

.focus-player-region {
  margin-top: 28px;
  padding-top: 24px;
  border-top: 1px solid var(--surface-border);
  min-width: 0;
}

.spotify-dock {
  width: 100%;
  overflow: hidden;
  border: 1px solid var(--surface-border);
  background: var(--surface);
  transition: background 0.2s ease, border-color 0.2s ease;
}

.spotify-dock__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 18px;
  background: var(--surface);
}

.spotify-dock__title {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.spotify-dock__copy {
  display: grid;
  gap: 3px;
  min-width: 0;
}

.spotify-dock__copy > span {
  font-size: 12px;
  color: var(--app-muted);
}

.spotify-dock__copy strong {
  font-size: 14px;
  font-weight: 650;
  color: var(--app-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.spotify-dock__actions {
  display: flex;
  gap: 4px;
  flex-shrink: 0;
}

.spotify-dock__body {
  padding: 0 16px 16px;
  background: var(--surface);
}

.spotify-dock__body iframe {
  display: block;
  border-radius: 10px;
}

.spotify-dock-reopen {
  max-width: 100%;
}

@media (max-width: 720px) {
  .focus-player-region { margin-top: 22px; padding-top: 20px; }
  .spotify-dock__header { padding: 14px 12px; gap: 10px; }
  .spotify-dock__title { gap: 9px; }
  .spotify-dock__copy strong { font-size: 13px; }
  .spotify-dock__body { padding: 0 10px 10px; }
}

/* ── Logout — Liquid Glass Modal ────────── */
.logout-glass-card {
  position: relative;
  overflow: hidden;
  border-radius: 24px;
  padding: 36px 32px 28px;
  text-align: center;

  background: rgb(var(--dark-800) / 0.55);
  backdrop-filter: blur(28px) saturate(160%);
  -webkit-backdrop-filter: blur(28px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow:
    0 24px 64px rgba(0, 0, 0, 0.55),
    0 0 0 1px rgba(255, 255, 255, 0.04) inset,
    0 1px 0 rgba(255, 255, 255, 0.12) inset;
}

/* luz reflexiva no topo */
.logout-glass-card__shine {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.08) 0%,
    rgba(255, 255, 255, 0.02) 40%,
    transparent 70%
  );
  pointer-events: none;
}

.logout-glass-card__icon-wrap {
  display: flex;
  justify-content: center;
  margin-bottom: 18px;
}

.logout-glass-card__icon-ring {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(var(--v-theme-error, 239 68 68), 0.12);
  border: 1.5px solid rgba(var(--v-theme-error, 239 68 68), 0.3);
  box-shadow: 0 0 20px rgba(239, 68, 68, 0.18);
}

.logout-glass-card__title {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--app-text);
  margin: 0 0 8px;
  letter-spacing: -0.01em;
}

.logout-glass-card__body {
  font-size: 0.875rem;
  color: var(--app-muted);
  margin: 0 0 28px;
  line-height: 1.5;
}

.logout-glass-card__actions {
  display: flex;
  gap: 10px;
  justify-content: center;
}

.logout-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 42px;
  padding: 0 22px;
  border-radius: 12px;
  font-size: 0.875rem;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
  border: none;
  outline: none;
}

.logout-btn:active { transform: scale(0.96); }

.logout-btn--cancel {
  background: rgba(255, 255, 255, 0.07);
  color: var(--app-muted);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.logout-btn--cancel:hover {
  background: rgba(255, 255, 255, 0.12);
  color: var(--app-text);
}

.logout-btn--confirm {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: #fff;
  box-shadow: 0 4px 14px rgba(239, 68, 68, 0.35);
}

.logout-btn--confirm:hover {
  box-shadow: 0 6px 20px rgba(239, 68, 68, 0.5);
  transform: translateY(-1px);
}
</style>
