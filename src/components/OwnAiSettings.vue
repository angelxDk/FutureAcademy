<template>
  <div class="own-ai">
    <div v-if="connected && !editing" class="own-ai__connected">
      <v-icon icon="mdi-check-circle" color="success" size="20" />
      <span><strong>{{ provider.short }}</strong> conectado<span class="own-ai__muted"> · {{ ai.ownModel }}</span></span>
      <v-btn size="small" variant="text" @click="editing = true">Trocar</v-btn>
      <v-btn size="small" variant="text" color="error" @click="forget">Remover</v-btn>
    </div>
    <template v-else>
      <div class="own-ai__providers" role="radiogroup" aria-label="Qual IA você usa?">
        <button v-for="p in OWN_AI_PROVIDERS" :key="p.value" type="button" role="radio" :aria-checked="ai.ownProvider === p.value" class="own-ai__provider" :class="{ 'own-ai__provider--active': ai.ownProvider === p.value }" :disabled="ai.busy" @click="choose(p.value)">{{ p.short }}</button>
      </div>
      <p class="own-ai__note">
        <template v-if="provider.subscription">A assinatura {{ provider.subscription }} não serve aqui. Você precisa de uma <strong>chave de API</strong>, cobrada à parte.</template>
        <template v-else>{{ provider.tip }}</template>
        <a :href="provider.keysUrl" target="_blank" rel="noopener noreferrer">Criar chave →</a>
      </p>
      <form class="own-ai__row" @submit.prevent="connect">
        <v-text-field v-model="ai.ownKey" :type="showKey ? 'text' : 'password'" :placeholder="`Cole a chave aqui (${provider.keyHint})`" aria-label="Sua chave de API" variant="outlined" density="comfortable" hide-details autocomplete="off" spellcheck="false" :disabled="ai.busy || connecting" :append-inner-icon="showKey ? 'mdi-eye-off-outline' : 'mdi-eye-outline'" @click:append-inner="showKey = !showKey" />
        <v-btn type="submit" color="primary" variant="flat" height="48" :loading="connecting" :disabled="!ai.ownKey.trim()">Conectar</v-btn>
      </form>
      <p v-if="error" class="text-sm text-error" role="alert">{{ error }}</p>
      <v-checkbox v-model="ai.ownRemember" label="Lembrar neste aparelho" density="compact" hide-details @update:model-value="ai.saveOwnAi()" />
    </template>
    <details v-if="connected" class="own-ai__advanced"><summary>Modelo</summary><v-combobox v-model="ai.ownModel" :items="models" variant="outlined" density="compact" hide-details :disabled="ai.busy" @update:model-value="ai.saveOwnAi()" /></details>
    <p class="own-ai__muted text-xs">Sua chave fica só neste navegador. O uso é cobrado na sua conta do provedor.</p>
  </div>
</template>
<script setup>
import { computed, onMounted, ref } from 'vue';
import { useAssistantStore } from '../stores/useAssistantStore';
import { OWN_AI_PROVIDERS, providerInfo, listOwnAiModels, pickModel } from '../services/ownAi';
const ai = useAssistantStore();
const showKey = ref(false), connecting = ref(false), editing = ref(false), error = ref(''), models = ref([]);
const provider = computed(() => providerInfo(ai.ownProvider));
const connected = computed(() => !!ai.ownKey.trim() && ai.ownConnected);
onMounted(() => ai.loadOwnAi());
function choose(value) {
  if (ai.ownProvider === value) return;
  ai.ownProvider = value; ai.ownModel = providerInfo(value).model; ai.ownKey = ''; ai.ownConnected = false; models.value = []; error.value = '';
}
async function connect() {
  connecting.value = true; error.value = '';
  try {
    models.value = await listOwnAiModels({ provider: ai.ownProvider, apiKey: ai.ownKey });
    ai.ownModel = pickModel(ai.ownProvider, models.value, ai.ownModel);
    ai.ownConnected = true; editing.value = false; ai.saveOwnAi();
  } catch (e) { error.value = e.message || 'Não foi possível conectar.'; ai.ownConnected = false; }
  finally { connecting.value = false; }
}
function forget() { ai.forgetOwnKey(); models.value = []; editing.value = false; }
</script>
<style scoped>
.own-ai { display:grid; gap:12px; }
.own-ai__providers { display:flex; flex-wrap:wrap; gap:8px; }
.own-ai__provider { padding:8px 14px; border:1px solid var(--surface-border); border-radius:999px; background:var(--surface); color:var(--app-text); font-size:14px; cursor:pointer; }
.own-ai__provider:hover { border-color:rgb(var(--gold-500)); }
.own-ai__provider--active { border-color:rgb(var(--gold-500)); background:rgb(var(--gold-500) / .14); font-weight:600; }
.own-ai__note { margin:0; font-size:13px; line-height:1.6; }
.own-ai__note a { margin-left:6px; font-weight:600; white-space:nowrap; }
.own-ai__row { display:flex; gap:8px; align-items:center; }
.own-ai__row .v-btn { text-transform:none; letter-spacing:0; border-radius:10px; }
.own-ai__connected .v-btn { text-transform:none; letter-spacing:0; }
.own-ai__connected { display:flex; flex-wrap:wrap; align-items:center; gap:8px; font-size:14px; }
.own-ai__muted { color:var(--app-muted); margin:0; }
.own-ai__advanced summary { cursor:pointer; font-size:13px; color:var(--app-muted); margin-bottom:8px; }
</style>
