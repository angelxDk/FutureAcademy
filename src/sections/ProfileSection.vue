<template>
  <section class="grid gap-6">
    <BillingPanel />
    <div class="glass-card p-6">
      <h2 class="text-xl font-bold text-primary mb-1">Perfil</h2>
      <p class="text-sm text-medium-emphasis mb-6">Suas informações pessoais</p>
      <v-row>
        <v-col cols="12" lg="7">
          <v-form @submit.prevent="saveProfile">
            <v-row>
              <v-col cols="12" md="6">
                <v-text-field v-model.trim="profileForm.name" label="Nome" variant="outlined" density="comfortable" bg-color="transparent" color="primary" required />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field v-model.trim="profileForm.email" label="E-mail de contato (opcional)" type="email" variant="outlined" density="comfortable" bg-color="transparent" color="primary" maxlength="254" :error-messages="emailError" />
              </v-col>
              <v-col cols="12" md="6">
                <v-text-field v-model.trim="profileForm.course" label="Curso (opcional)" variant="outlined" density="comfortable" bg-color="transparent" color="primary" maxlength="120" />
              </v-col>
              <v-col cols="12" md="6">
                <div class="photo-upload-wrapper">
                  <label for="profile-photo-input" class="text-xs text-medium-emphasis font-semibold uppercase tracking-wider mb-2 block">Foto de perfil</label>
                  <input id="profile-photo-input" ref="photoInput" class="photo-input" type="file" accept="image/*" :disabled="savingProfile" @change="onPhotoChange" />
                  <v-btn v-if="profileForm.photo" size="small" variant="text" class="mt-1 px-0" :disabled="savingProfile" @click="removePhoto">Remover foto</v-btn>
                </div>
              </v-col>
              <v-col cols="12">
                <v-btn type="submit" color="primary" variant="flat" height="44" class="font-semibold" :loading="savingProfile" :disabled="savingProfile">Salvar perfil</v-btn>
                <p v-if="profileError" role="alert" class="text-sm text-error mt-2">{{ profileError }}</p>
              </v-col>
            </v-row>
          </v-form>
        </v-col>

        <v-col cols="12" lg="5" class="d-flex flex-column align-center justify-center ga-3">
          <v-avatar size="120" class="mb-1">
            <v-img :src="profileForm.photo || DEFAULT_AVATAR" alt="Foto de perfil" cover />
          </v-avatar>
          <div class="text-center">
            <h3 class="text-base font-bold text-high-emphasis">{{ profileForm.name || 'Seu nome' }}</h3>
            <p class="text-sm text-medium-emphasis mb-1">{{ profileForm.course || 'Seu curso' }}</p>
            <small class="text-medium-emphasis">{{ profileForm.email || 'seu-email@exemplo.com' }}</small>
          </div>
        </v-col>
      </v-row>
    </div>
    <div class="glass-card p-6">
      <h2 class="text-xl font-bold mb-1">Minha chave de IA</h2>
      <p class="text-sm text-medium-emphasis mb-4">Use sua própria IA no tutor de estudo.</p>
      <OwnAiSettings />
    </div>
    <div class="glass-card p-6">
      <h2 class="text-xl font-bold mb-3">Conta e segurança</h2>
      <p class="mb-3">E-mail de acesso: {{ auth.currentUser?.email }}. O e-mail do perfil é apenas uma informação de contato.</p>
      <p v-if="!auth.currentUser?.emailVerified" class="mb-3">Seu e-mail ainda não foi verificado.</p>
      <div class="d-flex flex-wrap ga-3">
        <v-btn v-if="!auth.currentUser?.emailVerified" @click="authStore.verifyEmail()">Enviar verificação</v-btn>
        <v-btn @click="authStore.resetPassword(auth.currentUser?.email || '')">Redefinir senha</v-btn>
        <v-btn @click="exportAllData">Exportar todos os meus dados pessoais</v-btn>
        <v-btn @click="backupInput?.click()">Restaurar backup</v-btn>
        <input ref="backupInput" type="file" accept="application/json,.json" hidden @change="readBackup" />
        <v-btn color="error" variant="outlined" @click="deleteDialog = true">Excluir minha conta</v-btn>
      </div>
      <p class="mt-3"><router-link to="/privacidade">Privacidade</router-link> · <router-link to="/termos">Termos de uso</router-link></p>
    </div>
    <v-dialog v-model="restoreDialog" max-width="520"><v-card title="Restaurar cópia de segurança?" text="O backup substituirá seu fichário pessoal atual. Uma cópia do estado atual será baixada antes da restauração."><v-card-actions><v-btn @click="restoreDialog = false">Cancelar</v-btn><v-btn color="primary" @click="restoreBackup">Exportar atual e restaurar</v-btn></v-card-actions></v-card></v-dialog>
    <v-dialog v-model="deleteDialog" max-width="520">
      <v-card title="Excluir sua conta definitivamente">
        <v-card-text><p>Seus dados pessoais, mensagens compartilhadas e comunidades que você administra serão excluídos. Esta ação não pode ser desfeita. Exporte seus dados antes de continuar.</p><v-text-field v-model="deleteConfirmation" label="Digite EXCLUIR para confirmar" class="mt-4" /><p role="alert">{{ accountError }}</p></v-card-text>
        <v-card-actions><v-btn :disabled="deleting" @click="deleteDialog = false">Cancelar</v-btn><v-btn color="error" :loading="deleting" :disabled="deleteConfirmation !== 'EXCLUIR' || deleting" @click="removeAccount">Excluir definitivamente</v-btn></v-card-actions>
      </v-card>
    </v-dialog>
  </section>
</template>

<script setup>
import BillingPanel from '../components/BillingPanel.vue';
import OwnAiSettings from '../components/OwnAiSettings.vue';
import { forgetAllOwnAiKeys } from '../services/ownAi';
import { ref, watch, computed } from 'vue';
import { auth, signOut } from '../auth';
import { apiFetch } from '../services/api';
import { useAuthStore } from '../stores/useAuthStore';
import { useSyncStore } from '../stores/useSyncStore';
import { validateBackup } from '../utils/backup';
import { useUserStore } from '../stores/useUserStore';
import { useAppStore } from '../stores/useAppStore';
import { DEFAULT_AVATAR } from '../utils/constants';
import { useDebouncedPersist } from '../composables/useDebouncedPersist';

const authStore = useAuthStore(), sync = useSyncStore();
const deleteDialog = ref(false), deleteConfirmation = ref(''), deleting = ref(false), accountError = ref('');
const backupInput = ref(null), restoreDialog = ref(false), backup = ref(null);
async function readBackup(event) {
  const file = event.target.files?.[0]; if (!file) return;
  try { if (file.size > 20 * 1024 * 1024) throw new Error('O backup deve ter até 20 MB.'); backup.value = validateBackup(JSON.parse(await file.text())); restoreDialog.value = true; }
  catch (error) { appStore.showToast(error.message); }
  event.target.value = '';
}
async function restoreBackup() {
  sync.exportBackup(); sync.hydrateStores(backup.value); sync.persistState(); restoreDialog.value = false;
  appStore.showToast('Backup restaurado neste dispositivo. Acompanhe o estado da sincronização.');
}
async function exportAllData() {
  try { const response = await apiFetch('/api/account'); const data = await response.json(); if (!response.ok) throw new Error(data.error); sync.exportBackup({ sharedAccountData: data }); }
  catch (error) { appStore.showToast(`Não foi possível exportar os dados compartilhados: ${error.message}. Use Exportar cópia na barra de sincronização para baixar somente o fichário local.`); }
}
async function removeAccount() {
  deleting.value = true; accountError.value = '';
  try {
    await sync.flushPersist();
    const response = await apiFetch('/api/account', { method: 'DELETE' });
    const data = await response.json(); if (!response.ok) throw new Error(data.error);
    const uid = auth.currentUser.uid;
    localStorage.removeItem(`fa_state_${uid}`); forgetAllOwnAiKeys();
    await signOut(auth); sync.resetToDefault();
    window.location.replace('/entrar?conta=excluida');
  } catch (error) { accountError.value = error.message; }
  finally { deleting.value = false; }
}
const userStore = useUserStore();
const appStore = useAppStore();
const persist = useDebouncedPersist(500);

const profileForm = ref({ name: '', email: '', course: '', photo: '' });
const profileDirty = ref(false), savingProfile = ref(false), profileError = ref('');
const photoInput = ref(null);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emailError = computed(() => profileForm.value.email && !EMAIL_PATTERN.test(profileForm.value.email) ? 'Digite um e-mail válido ou deixe em branco.' : '');

function fillForm(profile) {
  profileForm.value = {
    name: profile?.name || '',
    email: profile?.email || '',
    course: profile?.course || '',
    photo: profile?.photo || ''
  };
}
// The profile can arrive after this page opens (cache first, then the cloud).
// Keep the form in step with it until the person starts typing.
watch(() => userStore.profile, (profile) => { if (!profileDirty.value) fillForm(profile); }, { immediate: true, deep: true });
watch(() => [profileForm.value.name, profileForm.value.email, profileForm.value.course], (now) => {
  if (now.some((value, index) => value !== (userStore.profile?.[['name', 'email', 'course'][index]] || ''))) profileDirty.value = true;
});

// Save a profile change and only confirm it once the cloud has it.
async function commitProfile(patch, successMessage) {
  profileError.value = '';
  if (!sync._isHydrated) { profileError.value = 'Seus dados ainda estão carregando. Tente de novo em alguns segundos.'; return false; }
  savingProfile.value = true;
  try {
    userStore.updateProfile(patch);
    persist();
    const synced = await sync.flushPersist();
    if (synced || !sync.pending) { appStore.showToast(successMessage); return true; }
    if (sync.status === 'conflict') profileError.value = 'Salvo neste aparelho, mas outro dispositivo alterou seus dados. Use a barra de sincronização para resolver.';
    else if (sync.status === 'offline' || navigator.onLine === false) profileError.value = 'Salvo neste aparelho. Vai para a nuvem quando a internet voltar.';
    else profileError.value = `Salvo neste aparelho, mas não foi possível enviar para a nuvem: ${sync.error || 'tente de novo mais tarde.'}`;
    return false;
  } finally { savingProfile.value = false; }
}

const saveProfile = async () => {
  profileError.value = '';
  if (!profileForm.value.name) { profileError.value = 'Informe seu nome.'; return; }
  if (emailError.value) { profileError.value = emailError.value; return; }
  profileDirty.value = false;
  await commitProfile({ name: profileForm.value.name, email: profileForm.value.email, course: profileForm.value.course }, 'Perfil atualizado.');
};

const removePhoto = () => {
  profileForm.value.photo = '';
  if (photoInput.value) photoInput.value.value = '';
  void commitProfile({ photo: '' }, 'Foto removida.');
};

const onPhotoChange = (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) { appStore.showToast('Escolha uma imagem de até 5 MB.'); event.target.value = ''; return; }

  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => {
    const MAX = 200;
    const scale = Math.min(1, MAX / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    const compressed = canvas.toDataURL('image/jpeg', 0.82);
    profileForm.value.photo = compressed;
    void commitProfile({ photo: compressed }, 'Foto de perfil atualizada.');
  };
  img.onerror = () => { URL.revokeObjectURL(url); event.target.value = ''; appStore.showToast('Não foi possível abrir essa imagem. Tente um arquivo JPG ou PNG.'); };
  img.src = url;
};
</script>

<style scoped>
.photo-input {
  display: block;
  width: 100%;
  font-size: 0.875rem;
  color: var(--app-muted);
  padding: 6px 0;
}
</style>
