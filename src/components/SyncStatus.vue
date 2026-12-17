<template>
  <aside class="sync-status" :class="[`sync-status--${sync.status}`, { 'sync-status--note': needsAttention }]" role="status" aria-live="polite">
    <template v-if="needsAttention">
      <button v-if="!sync.error" type="button" class="sync-status__close" aria-label="Fechar aviso" @click="dismissed = sync.status">×</button>
      <p class="sync-status__title">{{ notes[sync.status].title }}</p>
      <p class="sync-status__message">{{ notes[sync.status].body }}</p>
      <div class="sync-status__actions">
        <v-btn v-if="sync.status === 'conflict'" size="small" variant="flat" class="sync-status__primary" @click="confirmCloud = true">Revisar conflito</v-btn>
        <v-btn v-else size="small" variant="flat" class="sync-status__primary" @click="sync.flushPersist()">Tentar sincronizar</v-btn>
        <button type="button" class="sync-status__link" @click="sync.exportBackup()">Exportar cópia</button>
      </div>
      <details v-if="sync.error" class="sync-status__details">
        <summary>Detalhes</summary>
        <p>{{ sync.error }}</p>
      </details>
    </template>
    <template v-else>
      <span class="sync-status__dot" aria-hidden="true" /><span class="sync-status__message">{{ labels[sync.status] || 'Preparando sincronização' }}</span>
    </template>
    <v-dialog v-model="confirmCloud" max-width="500">
      <v-card title="Carregar a versão da nuvem?" text="As alterações locais serão substituídas. Exporte sua cópia primeiro para preservar os dois conteúdos.">
        <v-card-actions><v-btn @click="sync.exportBackup()">Exportar cópia local</v-btn><v-btn @click="confirmCloud = false">Cancelar</v-btn><v-btn color="primary" @click="loadCloud">Carregar nuvem</v-btn></v-card-actions>
      </v-card>
    </v-dialog>
  </aside>
</template>
<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useSyncStore } from '../stores/useSyncStore';
const sync = useSyncStore(), confirmCloud = ref(false), dismissed = ref('');
const notes = {
  error: { title: 'a sincronização travou', body: 'Suas alterações estão salvas neste dispositivo. Tente de novo ou exporte uma cópia.' },
  offline: { title: 'você está offline', body: 'Tudo que você escrever fica guardado aqui e sobe quando a internet voltar.' },
  conflict: { title: 'alterado em outro dispositivo', body: 'Sua versão local está guardada. Compare antes de continuar.' }
};
const needsAttention = computed(() => ['error', 'offline', 'conflict'].includes(sync.status) && dismissed.value !== sync.status);
const labels = { idle: 'Sincronização em espera', loading: 'Buscando seus dados…', pending: 'Alterações salvas neste dispositivo · aguardando nuvem', saving: 'Sincronizando…', synced: 'Dados sincronizados', offline: 'Offline · alterações neste dispositivo', error: 'A sincronização precisa de atenção', conflict: 'Há alterações em outro dispositivo' };
async function loadCloud() { await sync.loadCloudVersion(); confirmCloud.value = false; }
const reconnect = () => sync.flushPersist();
const offline = () => { sync.status = 'offline'; };
const preventLoss = event => { if (sync.pending) { event.preventDefault(); event.returnValue = ''; } };
onMounted(() => { window.addEventListener('online', reconnect); window.addEventListener('offline', offline); window.addEventListener('beforeunload', preventLoss); });
onUnmounted(() => { window.removeEventListener('online', reconnect); window.removeEventListener('offline', offline); window.removeEventListener('beforeunload', preventLoss); });
</script>
<style scoped>
.sync-status { display:flex; align-items:center; flex-wrap:wrap; gap:4px 9px; padding:2px 2px; font-size:13px; line-height:1.5; color:var(--app-muted); }
.sync-status__dot { width:7px; height:7px; flex:none; border-radius:50%; background:currentColor; }
.sync-status--synced .sync-status__dot { background:var(--marker-mint, #3fae8e); }
.sync-status--pending .sync-status__dot,.sync-status--saving .sync-status__dot { background:var(--marker-blue, #4f6ff0); }
/* Post-it amarelo para o que precisa de atenção */
.sync-status--note { position:relative; display:block; padding:22px 20px 18px; background:#ffe99a; color:#3a3121; border-radius:4px 4px 10px 4px; box-shadow:0 10px 22px #00000014; transform:rotate(-1.2deg); }
.sync-status--note::before { content:''; position:absolute; top:-9px; left:50%; width:78px; height:20px; transform:translateX(-50%) rotate(2deg); background:#ffffffa8; border:1px solid #00000010; }
.sync-status__close { position:absolute; top:8px; right:10px; width:26px; height:26px; border-radius:50%; font-size:20px; line-height:1; color:#3a3121a8; cursor:pointer; }
.sync-status__close:hover { background:#00000010; }
.sync-status__title { margin:0 28px 6px 0; font-family:var(--font-hand); font-size:25px; font-weight:700; line-height:1.05; color:#2b2416; }
.sync-status--note .sync-status__message { display:block; margin:0 0 14px; font-size:13.5px; line-height:1.5; color:#3a3121; }
.sync-status__actions { display:flex; flex-direction:column; align-items:flex-start; gap:10px; }
.sync-status__primary { background:#1f1d1a !important; color:#fffdf8 !important; border-radius:9px !important; text-transform:none; letter-spacing:0; font-weight:700; }
.sync-status__link { font-size:13.5px; font-weight:600; color:#3a3121; text-decoration:underline; text-underline-offset:3px; cursor:pointer; }
.sync-status__details { margin-top:10px; font-size:12px; color:#3a3121; }
.sync-status__details summary { cursor:pointer; }
.sync-status__details p { margin:4px 0 0; overflow-wrap:anywhere; }
.sync-status__close:focus-visible,.sync-status__link:focus-visible,.sync-status__details summary:focus-visible { outline:2px solid #1f1d1a; outline-offset:2px; }
</style>
