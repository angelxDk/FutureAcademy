<template>
  <div class="grid gap-3 own-ai">
    <v-select v-model="ai.ownProvider" :items="OWN_AI_PROVIDERS" item-title="title" item-value="value" label="Provedor da sua IA" variant="outlined" hide-details :disabled="ai.busy" @update:model-value="changeProvider" />
    <v-text-field v-model="ai.ownKey" :type="showKey ? 'text' : 'password'" :placeholder="provider.keyHint" label="Sua chave de API" variant="outlined" hide-details autocomplete="off" spellcheck="false" :disabled="ai.busy" :append-inner-icon="showKey ? 'mdi-eye-off-outline' : 'mdi-eye-outline'" @click:append-inner="showKey = !showKey" @change="ai.saveOwnAi()" />
    <v-combobox v-model="ai.ownModel" :items="models" label="Modelo" variant="outlined" hide-details :disabled="ai.busy" :no-data-text="'Clique em Buscar modelos ou digite o nome'" @update:model-value="ai.saveOwnAi()" />
    <v-checkbox v-model="ai.ownRemember" label="Lembrar a chave neste dispositivo" density="compact" hide-details @update:model-value="ai.saveOwnAi()" />
    <div class="flex flex-wrap gap-2">
      <v-btn variant="tonal" color="primary" :loading="loadingModels" :disabled="!ai.ownKey.trim()" @click="fetchModels">Buscar modelos</v-btn>
      <v-btn v-if="ai.ownKey" variant="text" @click="forget">Apagar chave</v-btn>
      <v-btn variant="text" :href="provider.keysUrl" target="_blank" rel="noopener noreferrer" append-icon="mdi-open-in-new">Criar uma chave</v-btn>
    </div>
    <p v-if="modelsError" class="text-sm text-error" role="alert">{{ modelsError }}</p>
    <p v-else-if="modelsNote" class="text-xs text-medium-emphasis" role="status">{{ modelsNote }}</p>
    <p class="text-xs text-medium-emphasis">Sua pergunta e o material escolhido vão direto deste navegador para o provedor que você escolheu, e o uso é cobrado na sua conta dele. A chave não é enviada ao Future Academy nem entra na sincronização ou nos backups. Sem "Lembrar", ela some ao fechar ou sair. Use apenas em um dispositivo seu.</p>
  </div>
</template>
<script setup>
import { computed, onMounted, ref } from 'vue';
import { useAssistantStore } from '../stores/useAssistantStore';
import { OWN_AI_PROVIDERS, providerInfo, listOwnAiModels } from '../services/ownAi';
const ai = useAssistantStore();
const showKey = ref(false), loadingModels = ref(false), modelsError = ref(''), modelsNote = ref(''), models = ref([]);
const provider = computed(() => providerInfo(ai.ownProvider));
onMounted(() => ai.loadOwnAi());
function changeProvider() { ai.ownModel = provider.value.model; ai.ownKey = ''; models.value = []; modelsError.value = ''; modelsNote.value = ''; ai.saveOwnAi(); }
async function fetchModels() {
  loadingModels.value = true; modelsError.value = ''; modelsNote.value = '';
  try {
    models.value = await listOwnAiModels({ provider: ai.ownProvider, apiKey: ai.ownKey });
    if (models.value.length && !models.value.includes(ai.ownModel)) ai.ownModel = models.value[0];
    modelsNote.value = models.value.length ? `Chave aceita. ${models.value.length} modelos disponíveis.` : 'Chave aceita, mas o provedor não listou modelos. Digite o nome do modelo.';
    ai.saveOwnAi();
  } catch (error) { modelsError.value = error.message || 'Não foi possível buscar os modelos.'; }
  finally { loadingModels.value = false; }
}
function forget() { ai.forgetOwnKey(); models.value = []; modelsNote.value = 'Chave apagada deste dispositivo.'; }
</script>
