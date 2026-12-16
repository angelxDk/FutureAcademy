<template>
  <div class="academy-entrance">
      <div class="entrance-aura" aria-hidden="true" />
      <div class="entrance-topline"><a class="entrance-wordmark" href="/" aria-label="Future Academy, início"><span class="entrance-mark" aria-hidden="true">F</span><span>Future Academy<small>seu fichário acadêmico</small></span></a><router-link v-if="signedIn" class="entrance-return" to="/">Voltar ao meu fichário <span aria-hidden="true">↗</span></router-link></div>
      <div class="entrance-layout">
        <section class="entrance-story" aria-label="Apresentação da Future Academy">
          <p class="story-note">bem-vindo de volta ✎</p>
          <h2>Estudo com propósito <span class="story-scribble">para o seu futuro</span>.</h2>
          <p class="presentation-description">Organize sua rotina, reúna seus materiais e encontre espaço para aprender no seu ritmo.</p>
          <div class="story-page" aria-hidden="true">
            <div class="story-page__top"><span class="story-dots"><i /><i /><i /></span><span>Hoje</span></div>
            <p><s>revisar lista 3</s> ✓</p>
            <p>ler capítulo 4 de Física</p>
            <p><mark>trabalho de Sociologia → sexta</mark></p>
            <p>foco 50 min 🎧</p>
          </div>
          <div class="presentation-tools"><span><v-icon icon="mdi-calendar-month-outline" />Plano de estudos</span><span><v-icon icon="mdi-notebook-outline" />Caderno</span><span><v-icon icon="mdi-auto-fix" />IA de estudo</span></div>
        </section>
        <section class="entrance-form-area" aria-labelledby="entrance-form-title">
          <div class="entrance-form-wrap">
            <span class="entrance-kicker">✦ Seu espaço de estudo</span>
            <h1 id="entrance-form-title" class="entrance-title">{{ mode === 'login' ? 'Seu ambiente de aprendizado.' : 'Comece seu próximo capítulo.' }}</h1>
            <p class="entrance-form-description">{{ mode === 'login' ? 'Acesse seu fichário e continue de onde parou.' : 'Crie sua conta para organizar aulas, anotações e trabalhos.' }}</p>
            <div v-if="feedback" class="entrance-feedback" :class="`entrance-feedback--${feedbackType}`" :role="feedbackType === 'error' ? 'alert' : 'status'" aria-live="polite">
              <p>{{ feedback }}</p>
              <button v-if="canResendConfirmation && email.trim().toLowerCase() === confirmationEmail.toLowerCase()" type="button" :disabled="busy" @click="emit('resend-confirmation', email)">Reenviar confirmação de e-mail</button>
              <router-link v-if="recoveryRequested" to="/redefinir-senha">Inserir código e criar nova senha</router-link>
            </div>
            <div v-if="providers.google || providers.facebook" class="entrance-social"><v-btn v-if="providers.google" class="entrance-google" variant="outlined" block height="48" :disabled="busy" @click="$emit('google')"><v-icon icon="mdi-google" size="18" class="mr-3" />Continuar com Google</v-btn><v-btn v-if="providers.facebook" class="entrance-google entrance-facebook" variant="outlined" block height="48" :disabled="busy" @click="$emit('facebook')"><v-icon icon="mdi-facebook" size="18" class="mr-3" />Continuar com Facebook</v-btn></div>
            <div v-if="providers.google || providers.facebook" class="entrance-divider"><span />ou use seu e-mail<span /></div>
            <v-form ref="formRef" @submit.prevent="submit" class="entrance-form" :disabled="busy">
              <v-text-field v-if="mode === 'register'" v-model.trim="name" label="Seu nome" autocomplete="name" :rules="[v => !!String(v || '').trim() || 'Como podemos chamar você?']" variant="outlined" density="comfortable" color="primary" hide-details="auto" />
              <v-text-field v-model.trim="email" label="E-mail" prepend-inner-icon="mdi-email-outline" type="email" autocomplete="email" :rules="emailRules" variant="outlined" density="comfortable" color="primary" hide-details="auto" placeholder="voce@exemplo.com" />
              <v-text-field v-model="password" label="Senha" prepend-inner-icon="mdi-lock-outline" :type="showPassword ? 'text' : 'password'" :autocomplete="mode === 'register' ? 'new-password' : 'current-password'" :rules="passwordRules" :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'" @click:append-inner="showPassword = !showPassword" variant="outlined" density="comfortable" color="primary" hide-details="auto" />
              <v-text-field v-if="mode === 'register'" v-model="confirm" label="Confirme sua senha" :type="showPassword ? 'text' : 'password'" autocomplete="new-password" :rules="[v => v === password || 'As senhas precisam ser iguais.']" variant="outlined" density="comfortable" color="primary" hide-details="auto" />
              <p v-if="mode === 'register'" class="entrance-switch">Ao criar sua conta, você concorda com os <router-link to="/termos">Termos de uso</router-link>. Veja como seus dados são tratados na <router-link to="/privacidade">Política de privacidade</router-link>.</p>
              <v-btn type="submit" class="entrance-submit" block height="50" variant="flat" :loading="busy" :disabled="busy" append-icon="mdi-arrow-right">{{ mode === 'login' ? 'Entrar' : 'Criar conta' }}</v-btn>
            </v-form>
            <v-btn v-if="mode === 'login'" variant="text" size="small" :disabled="busy" @click="emit('reset-password', email)">Esqueci minha senha</v-btn>
            <p v-if="mode === 'login'" class="entrance-recovery-help">Se sua senha anterior não funcionar, use <strong>Esqueci minha senha</strong> para recuperar o acesso.</p>
            <p class="entrance-switch"><router-link to="/conhecer">Conheça o fichário</router-link> · <router-link to="/privacidade">Privacidade</router-link> · <router-link to="/termos">Termos</router-link></p>
            <p class="entrance-switch">{{ mode === 'login' ? 'Ainda não tem conta?' : 'Já tem uma conta?' }} <button type="button" :disabled="busy" @click="toggleMode">{{ mode === 'login' ? 'Criar uma conta' : 'Entrar na minha conta' }}</button></p>

          </div>
        </section>
      </div>
      <footer class="entrance-footer">Future Academy · Seu fichário acadêmico · <router-link to="/ajuda">Ajuda e suporte</router-link></footer>
  </div>
</template>
<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue';
import { availableSocialProviders } from '../services/supabase';
defineProps({
  signedIn: { type: Boolean, default: false }, busy: { type: Boolean, default: false },
  feedback: { type: String, default: '' }, feedbackType: { type: String, default: 'info' },
  canResendConfirmation: { type: Boolean, default: false }, confirmationEmail: { type: String, default: '' },
  recoveryRequested: { type: Boolean, default: false }
});
const emit = defineEmits(['google', 'facebook', 'submit', 'reset-password', 'resend-confirmation', 'clear-feedback']);
const providers = ref({ google: false, facebook: false });
let active = true;
onMounted(async () => { const available = await availableSocialProviders(); if (active) providers.value = available; });
onUnmounted(() => { active = false; });
const mode = ref('login'), name = ref(''), email = ref(''), password = ref(''), confirm = ref(''), showPassword = ref(false), formRef = ref(null);
const emailRules = [v => !!String(v || '').trim() || 'Informe seu e-mail.', v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || '') || 'Confira o endereço de e-mail.'];
const passwordRules = computed(() => [v => !!v || 'Informe sua senha.', v => mode.value !== 'register' || String(v || '').length >= 10 || 'Use pelo menos 10 caracteres.']);
async function submit() { const validation = await formRef.value?.validate(); if (!validation?.valid) return; emit('submit', { mode: mode.value, name: name.value, email: email.value, password: password.value, confirm: confirm.value }); }
function toggleMode() { mode.value = mode.value === 'login' ? 'register' : 'login'; confirm.value = ''; formRef.value?.resetValidation(); emit('clear-feedback'); }
</script>
<style scoped>
.academy-entrance { position:relative; min-height:100dvh; padding:26px 5% 32px; color:var(--app-text); overflow-x:clip; }
.entrance-aura { position:absolute; top:-120px; left:-100px; width:640px; height:520px; filter:blur(70px); opacity:var(--aura-opacity,.55); pointer-events:none;
  background:radial-gradient(circle at 30% 40%,#ffd59e,transparent 55%),radial-gradient(circle at 70% 30%,#f7a8c8,transparent 50%),radial-gradient(circle at 55% 75%,#a9b8ff,transparent 55%); }
.academy-entrance > :not(.entrance-aura) { position:relative; }
.entrance-topline { max-width:1180px; margin:0 auto 28px; display:flex; align-items:center; justify-content:space-between; gap:20px; }
.entrance-wordmark { display:flex; align-items:center; gap:10px; color:inherit; text-decoration:none; font-weight:800; font-size:18px; letter-spacing:-.3px; }
.entrance-wordmark small { display:block; font-family:var(--font-hand); font-weight:500; font-size:17px; color:var(--app-muted); letter-spacing:0; line-height:1; }
.entrance-mark { width:38px; height:38px; border-radius:12px; display:grid; place-items:center; color:#fff; font-family:var(--font-hand); font-size:26px; font-weight:700; background:conic-gradient(from 200deg,#ffcf8a,#f59ac0,#9fb0ff,#7fd9c0,#ffcf8a); }
.entrance-return { font-size:14px; font-weight:700; color:var(--app-text); text-decoration:none; border:1.5px solid var(--ink); border-radius:999px; padding:8px 16px; background:var(--surface); }
.entrance-layout { max-width:1180px; margin:0 auto; display:grid; grid-template-columns:minmax(0,1fr) minmax(380px,460px); gap:56px; align-items:center; }
.story-note { margin:0 0 8px; font-family:var(--font-hand); font-size:26px; color:var(--marker-pink); transform:rotate(-3deg); display:inline-block; }
.entrance-story h2 { font-family:var(--font-serif); font-weight:400; font-size:clamp(40px,4.4vw,62px); line-height:1.05; letter-spacing:-1.2px; margin:0; }
.story-scribble { font-style:italic; padding-bottom:6px; background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 14' preserveAspectRatio='none'%3E%3Cpath d='M2 9 C 40 2, 80 13, 120 6 S 180 4, 198 8' fill='none' stroke='%234f6ff0' stroke-width='4' stroke-linecap='round'/%3E%3C/svg%3E") bottom / 100% 12px no-repeat; }
.presentation-description { max-width:460px; font-size:17px; line-height:1.65; margin:20px 0 28px; color:var(--app-muted); }
.story-page { position:relative; max-width:440px; padding:18px 20px 22px; background:var(--notebook-paper); border:1.5px solid var(--ink); border-radius:20px; box-shadow:6px 6px 0 var(--ink); transform:rotate(-1deg); }
.story-page::before { content:''; position:absolute; left:0; right:0; top:54px; bottom:0; background:repeating-linear-gradient(transparent 0 31px,var(--notebook-rule) 31px 32px); }
.story-page__top { position:relative; display:flex; justify-content:space-between; font-size:13px; font-weight:700; color:var(--app-muted); margin-bottom:12px; }
.story-dots i { display:inline-block; width:10px; height:10px; margin-right:5px; border-radius:50%; border:1.5px solid var(--ink); background:#ffb38a; }
.story-dots i:nth-child(2) { background:#ffe08a; } .story-dots i:nth-child(3) { background:#9fe0c4; }
.story-page p { position:relative; margin:0; font-family:var(--font-hand); font-size:24px; line-height:32px; color:var(--handwriting); }
.story-page s { text-decoration-color:var(--marker-pink); text-decoration-thickness:3px; }
.story-page mark { color:inherit; background:linear-gradient(transparent 55%,#ffe58a 55% 90%,transparent 90%); }
.presentation-tools { display:flex; flex-wrap:wrap; gap:10px; margin-top:30px; }
.presentation-tools > span { display:flex; align-items:center; gap:8px; padding:8px 14px; border:1px solid var(--surface-border); border-radius:999px; background:var(--surface); font-size:13px; font-weight:600; }
.presentation-tools .v-icon { font-size:18px; color:var(--marker-blue); }
.entrance-form-area { padding:36px 34px; background:var(--surface); border:1.5px solid var(--ink); border-radius:26px; box-shadow:8px 8px 0 var(--ink); }
.entrance-form-wrap { width:100%; }
.entrance-kicker { display:inline-flex; align-items:center; gap:8px; padding:6px 13px; margin-bottom:18px; border:1px solid var(--surface-border); border-radius:999px; font-size:13px; font-weight:600; color:var(--app-muted); background:var(--app-bg); }
.entrance-form-area h1 { font-size:clamp(30px,2.6vw,38px); line-height:1.1; }
.entrance-form-description { margin:12px 0 26px; font-size:15px; line-height:1.6; color:var(--app-muted); }
.entrance-feedback { margin:0 0 22px; padding:14px 16px; border:1.5px solid var(--marker-blue); border-radius:14px; background:rgb(79 111 240 / .08); font-size:14px; line-height:1.6; overflow-wrap:anywhere; }
.entrance-feedback--error { border-color:#c8503c; background:rgb(200 80 60 / .08); }
.entrance-feedback--success { border-color:var(--marker-mint); background:rgb(63 174 142 / .1); }
.entrance-feedback p { margin:0; }
.entrance-feedback button,.entrance-feedback a { display:block; margin-top:10px; color:inherit; font-weight:700; text-decoration:underline; text-underline-offset:3px; }
.entrance-feedback button:disabled { opacity:.5; }
.entrance-recovery-help { color:var(--app-muted); font-size:13px; line-height:1.6; margin:8px 0 0; }
.entrance-social { display:grid; gap:10px; }
.entrance-google { border:1.5px solid var(--ink) !important; background:var(--surface) !important; color:var(--app-text) !important; font-size:14px !important; }
.entrance-google:hover { background:var(--app-bg) !important; }
.entrance-divider { display:flex; align-items:center; gap:14px; margin:22px 0; font-family:var(--font-hand); font-size:20px; color:var(--app-muted); }
.entrance-divider span { height:0; flex:1; border-top:1.5px dashed var(--surface-border); }
.entrance-form { display:grid; gap:16px; }
.entrance-form :deep(.v-field) { background:var(--app-bg); }
.entrance-form :deep(.v-label),.entrance-form :deep(.v-field__input) { font-size:15px; }
.entrance-form :deep(.v-messages) { font-size:12px; line-height:1.5; }
.entrance-submit { margin-top:6px; background:var(--ink) !important; color:var(--paper) !important; font-size:16px !important; transition:transform .15s ease; }
.entrance-submit:hover { transform:translateY(-2px) rotate(-.4deg); }
.entrance-submit :deep(.v-btn__append) { margin-left:auto; }
.entrance-submit :deep(.v-btn__content) { flex:1; }
.entrance-switch { text-align:center; margin:20px 0 0; font-size:14px; color:var(--app-muted); line-height:1.7; }
.entrance-switch a { color:inherit; }
.entrance-switch button { margin-left:6px; color:var(--marker-blue); cursor:pointer; font-weight:700; }
.entrance-switch button:hover { text-decoration:underline; }
.entrance-switch button:disabled { opacity:.4; cursor:default; }
.entrance-switch button:focus-visible,.entrance-return:focus-visible,.entrance-wordmark:focus-visible { outline:2px solid var(--marker-blue); outline-offset:5px; border-radius:6px; }
.entrance-footer { display:none; }
@media(max-width:960px) {
  .entrance-layout { grid-template-columns:1fr; gap:32px; max-width:520px; }
  .entrance-story { order:2; }
  .story-page,.presentation-tools { display:none; }
  .entrance-story h2 { font-size:34px; }
  .presentation-description { margin-bottom:0; }
}
@media(max-width:520px) {
  .academy-entrance { padding:20px 16px 28px; }
  .entrance-form-area { padding:26px 20px; box-shadow:5px 5px 0 var(--ink); }
  .entrance-wordmark small { display:none; }
}
</style>
