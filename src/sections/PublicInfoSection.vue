<template>
  <main class="public-info">
    <div class="aura" aria-hidden="true" />
    <nav class="top-nav"><router-link class="brand" to="/conhecer"><span class="brand-mark" aria-hidden="true">F</span>Future Academy</router-link><div class="nav-links"><router-link to="/ajuda">Ajuda</router-link><router-link class="pill pill--ghost pill--sm" to="/entrar">Entrar</router-link></div></nav>
    <template v-if="route.name === 'overview' || route.name === 'dashboard'">
      <section class="hero">
        <div>
          <p class="tag"><b aria-hidden="true">✦</b> Seu fichário acadêmico · beta</p>
          <h1>Aulas, prazos e <span class="scribble"><em>ideias</em><svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M2 14 C 40 4, 80 18, 120 9 S 180 6, 198 12" /></svg></span>.<br><span class="nowrap">Um lugar para <span class="circled">estudar<svg viewBox="0 0 220 90" preserveAspectRatio="none" aria-hidden="true"><path d="M30 20 C 80 2, 190 4, 210 38 C 228 72, 120 92, 50 80 C 0 70, 4 30, 60 14" /></svg></span><span class="dot">.</span></span></h1>
          <p class="lead">Para estudantes que querem organizar a semana, rabiscar as anotações e acompanhar o que precisam entregar.</p>
          <div class="ctas"><router-link class="pill pill--ink" to="/entrar">Começar gratuitamente →</router-link><a class="pill pill--ghost" href="#como-funciona">Ver como funciona</a></div>
          <p class="hand"><svg width="46" height="30" viewBox="0 0 46 30" aria-hidden="true"><path d="M3 4 C 14 26, 30 26, 42 14 M34 12 l8 2 -2 8" /></svg> sem cartão para usar as ferramentas gratuitas</p>
        </div>
        <div class="hero-art" aria-hidden="true">
          <div class="notebook">
            <div class="notebook__top"><span class="dots"><i /><i /><i /></span><span>Caderno · Cálculo II</span></div>
            <p>Integrais por partes ✎</p>
            <p>∫ u dv = <mark>uv − ∫ v du</mark></p>
            <p><s>revisar lista 3</s> ✓</p>
            <p>prova dia 12 → estudar 2h/dia</p>
            <p>dúvida: perguntar ao tutor ★</p>
          </div>
          <div class="sticky">Entrega do trabalho: sexta! 📌</div>
        </div>
      </section>
      <p class="note-label">o que tem aqui ↓</p>
      <h2 class="section-title">Tudo que um estudante rabisca</h2>
      <p class="section-sub">Ferramentas simples, com cara de caderno, que funcionam juntas.</p>
      <section class="feature-grid">
        <article><span class="feature-icon feature-icon--peach"><v-icon icon="mdi-calendar-month-outline" /></span><h3>Planeje sua semana</h3><p>Cadastre matérias, importe a grade em PDF ou DOCX e acompanhe aulas e entregas na agenda.</p><span class="hand-note">importa seu horário ✓</span></article>
        <article><span class="feature-icon feature-icon--lilac"><v-icon icon="mdi-pencil-outline" /></span><h3>Escreva com espaço</h3><p>Use o caderno com rascunhos recuperáveis, modelos de anotação e exportação dos seus trabalhos.</p><span class="hand-note">nada se perde ✓</span></article>
        <article><span class="feature-icon feature-icon--mint"><v-icon icon="mdi-headphones" /></span><h3>Monte sua mesa</h3><p>Abra caderno, tutor, sons de foco e grupos lado a lado. Ajuste o espaço ao seu estudo.</p><span class="hand-note">foco no que importa ✓</span></article>
      </section>
      <p class="note-label note-label--blue">planos ↓</p><section><h2 class="section-title">Gratuito para começar. Pro para estudar na nuvem.</h2><p>Use grade, agenda, caderno, mesa de estudo e IA local no plano gratuito. O Pro acrescenta o tutor na nuvem, sem download de modelo, com até 20 solicitações por dia (UTC). Consulte preço e disponibilidade no perfil antes de contratar.</p></section>
      <div class="plan-grid">
        <article><p class="eyebrow">GRATUITO</p><h2>Sua rotina organizada</h2><ul><li>Disciplinas, grade e agenda de entregas</li><li>Caderno com exportação e rascunhos</li><li>Pomodoro, sons de foco e grupos</li><li>Tutor local em dispositivos compatíveis</li></ul><router-link class="primary-link" to="/entrar">Abrir meu fichário</router-link></article>
        <article class="plan-pro"><p class="eyebrow">PRO</p><h2>Tutor na nuvem</h2><ul><li>Todos os recursos gratuitos</li><li>IA sem baixar um modelo no aparelho</li><li>Até 20 solicitações por dia UTC</li><li>Gerenciamento da assinatura pelo perfil</li></ul><p>Preço e disponibilidade no perfil. A contratação só é oferecida quando o serviço está habilitado.</p></article>
      </div>
      <section id="como-funciona" class="routine"><h2 class="section-title">Veja um exemplo de rotina</h2><ol><li>Importe o horário do semestre e confira as aulas reconhecidas.</li><li>Crie uma anotação para a disciplina e registre o prazo do trabalho.</li><li>Abra a mesa de estudo, inicie um ciclo de foco e escreva.</li></ol><p>O tutor local depende de um dispositivo compatível e pode errar. A plataforma está em beta; acompanhe os avisos de sincronização e mantenha cópias dos seus trabalhos.</p></section>
      <section class="questions"><h2 class="section-title">Antes de começar</h2>
        <details><summary>Funciona no celular?</summary><p>Sim. As ferramentas se adaptam à tela e os painéis ficam empilhados. A IA local exige WebGPU e memória disponíveis; sua compatibilidade é verificada no tutor.</p></details>
        <details><summary>Posso levar minhas anotações comigo?</summary><p>Você pode exportar trabalhos em Markdown, DOCX ou PDF e baixar um backup do fichário no perfil.</p></details>
        <details><summary>O que acontece se eu ficar sem internet?</summary><p>Há cópia local por conta e rascunhos recuperáveis. A sincronização com outros aparelhos exige conexão. Confira o indicador de sincronização antes de trocar de dispositivo.</p></details>
        <details><summary>Como pedir ajuda?</summary><p><a :href="`mailto:${support}`">Fale com o suporte</a> para dúvidas de acesso, sincronização ou assinatura. Nunca envie sua senha.</p></details>
      </section>
    </template>
    <template v-else-if="route.name === 'privacy'">
      <h1>Privacidade</h1><p>Atualizado em 21 de novembro de 2026.</p>
      <p>Responsável pelo serviço e pelo atendimento: <strong>FUTUREACADEMYCOMPANY</strong>. Contato: <a :href="`mailto:${support}`">{{ support }}</a>.</p>
      <h2>Informações usadas pelo serviço</h2><p>O Future Academy usa o Supabase Auth para acesso à conta e o PostgreSQL do Supabase para armazenar perfil, matérias, horários, eventos, anotações, rascunhos, histórico de estudo e conversas salvas. Há cópias no armazenamento do navegador para recuperação local.</p>
      <h2>Quem vê o conteúdo</h2><p>Seu fichário pessoal é associado à sua conta. Nos grupos compartilhados, mensagens e identificação do autor ficam disponíveis aos participantes; o administrador pode excluir mensagens e remover participantes. Denúncias ficam disponíveis para a equipe responsável.</p>
      <h2>IA e integrações</h2><p>O WebLLM processa as perguntas no navegador após o download do modelo. O histórico salvo pode ser sincronizado com sua conta. Ao escolher Ollama, o conteúdo é enviado ao servidor configurado pela plataforma. Consultas à Crossref, previsão do tempo, Spotify e câmbio são transmitidas aos respectivos serviços quando você as solicita. Players e avatares externos também podem receber dados técnicos da conexão.</p><p>Se a equipe habilitar o endpoint opcional de IA paga, as solicitações feitas a ele serão enviadas ao provedor configurado. Ele vem desativado por padrão.</p>
      <h2>Cobrança e diagnóstico</h2><p>Ao contratar o Pro, identificação da conta e e-mail são usados para vincular a assinatura ao Stripe. Os dados de pagamento são preenchidos no checkout do provedor. A plataforma armazena identificadores e situação da assinatura. Registros financeiros mantidos pelo provedor seguem as políticas dele. Se o monitoramento Sentry estiver configurado, eventos técnicos filtrados podem ser enviados para diagnóstico, sem o conteúdo dos seus trabalhos ou conversas.</p>
      <h2>Suas escolhas</h2><p>No perfil você pode exportar e restaurar seu fichário pessoal e solicitar a exclusão definitiva da conta. A exclusão remove dados ativos, mensagens de sua autoria e grupos que você administra. Cópias que outros participantes já tenham feito não podem ser apagadas pela plataforma. Para remover cópias locais em outros dispositivos, limpe os dados do site nesses navegadores.</p><p>Notificações dependem da sua permissão e dos recursos do navegador. O serviço não garante lembretes com a página fechada.</p>
      <h2>Contato</h2><p>{{ support ? 'Para dúvidas sobre dados pessoais, entre em contato pelo canal abaixo.' : 'O canal de atendimento do responsável pela plataforma ainda precisa ser configurado antes do lançamento público.' }}</p>
    </template>
    <template v-else>
      <h1>Termos de uso</h1><p>Atualizado em 21 de novembro de 2026.</p>
      <p>O Future Academy é operado por <strong>FUTUREACADEMYCOMPANY</strong>. Atendimento: <a :href="`mailto:${support}`">{{ support }}</a>.</p>
      <h2>Uso da plataforma</h2><p>O Future Academy oferece ferramentas de organização acadêmica, escrita, foco e estudo em grupo. Proteja sua conta e publique apenas conteúdo que você possa compartilhar. Você mantém os direitos sobre seus materiais.</p>
      <h2>Convivência</h2><p>Não use grupos para assédio, discriminação, exposição de dados pessoais, spam ou distribuição de conteúdo ilícito. Administradores podem remover participantes e mensagens. Use a opção de denúncia para registrar problemas.</p>
      <h2>Limitações do beta</h2><p>Recursos podem mudar e serviços externos podem ficar indisponíveis. Confira importações de horários, prazos, referências e respostas da IA. Mantenha cópias dos materiais importantes e acompanhe o estado da sincronização.</p>
      <h2>Conta e encerramento</h2><p>Você pode exportar seus dados e excluir sua conta pelo perfil. A exclusão de grupos administrados e mensagens é definitiva. Integrações externas seguem também as condições de seus fornecedores.</p>
      <h2>Planos</h2><p>O plano gratuito inclui organização acadêmica, caderno, mesa de estudo, grupos e IA local. O Pro acrescenta o tutor na nuvem, limitado a 20 solicitações por dia (UTC). Quando a contratação estiver disponível, o perfil mostrará o preço e a periodicidade configurados no Stripe antes do checkout. A assinatura tem renovação automática e pode ser gerenciada ou cancelada pelo portal no perfil. O cancelamento ao fim do período mantém o acesso até o término informado. Dúvidas de cobrança e pedidos de reembolso devem ser encaminhados ao suporte; os direitos aplicáveis ao consumidor permanecem preservados.</p>
    </template>
    <footer><span class="footer-brand">© Future Academy</span><span class="footer-links"><router-link to="/privacidade">Privacidade</router-link><router-link to="/termos">Termos</router-link><router-link to="/ajuda">Ajuda e suporte</router-link><a v-if="support" :href="`mailto:${support}`">Contato</a><router-link to="/entrar">Entrar</router-link></span></footer>
  </main>
</template>
<script setup>
import { useRoute } from 'vue-router';
const route = useRoute();
const support = import.meta.env.VITE_SUPPORT_EMAIL || 'angelycarodrigues11@gmail.com';
</script>
<style scoped>
.public-info { position:relative; max-width:1120px; margin:auto; padding:0 28px 48px; line-height:1.7; color:var(--app-text); overflow-x:clip; }
.public-info a { color:inherit; }
.aura { position:fixed; top:-140px; right:-120px; width:640px; height:540px; filter:blur(70px); opacity:var(--aura-opacity,.55); pointer-events:none; z-index:0;
  background:radial-gradient(circle at 30% 40%,#ffd59e,transparent 55%),radial-gradient(circle at 70% 30%,#f7a8c8,transparent 50%),radial-gradient(circle at 55% 75%,#a9b8ff,transparent 55%); }
.public-info > :not(.aura) { position:relative; z-index:1; }
.top-nav { display:flex; justify-content:space-between; align-items:center; padding:26px 0; }
.brand { display:flex; gap:10px; align-items:center; font-weight:800; font-size:18px; letter-spacing:-.3px; text-decoration:none; }
.brand-mark { width:34px; height:34px; border-radius:11px; display:grid; place-items:center; color:#fff; font-family:var(--font-hand); font-size:24px; font-weight:700; background:conic-gradient(from 200deg,#ffcf8a,#f59ac0,#9fb0ff,#7fd9c0,#ffcf8a); }
.nav-links { display:flex; gap:24px; align-items:center; font-size:14px; font-weight:600; }
.nav-links a:not(.pill) { color:var(--app-muted); text-decoration:none; }
.pill { display:inline-flex; align-items:center; gap:8px; border-radius:999px; padding:12px 22px; font-weight:700; font-size:15px; text-decoration:none; border:1.5px solid var(--ink); transition:transform .15s ease; }
.pill:hover { transform:translateY(-2px) rotate(-.5deg); }
.pill--ink { background:var(--ink); color:var(--paper) !important; }
.pill--ghost { background:var(--surface); color:var(--ink) !important; }
.pill--sm { padding:8px 16px; font-size:14px; }
.hero { display:grid; grid-template-columns:1.1fr .9fr; gap:40px; align-items:center; padding:48px 0 88px; }
.tag { display:inline-flex; gap:8px; align-items:center; margin:0; background:var(--surface); border:1px solid var(--surface-border); border-radius:999px; padding:6px 14px; font-size:13px; font-weight:600; color:var(--app-muted); }
.tag b { color:rgb(var(--gold-500)); }
h1 { font-family:var(--font-serif); font-weight:400; font-size:clamp(44px,6vw,78px); line-height:1.04; letter-spacing:-1.5px; margin:22px 0; }
h1 em { font-style:italic; }
.nowrap { white-space:nowrap; }
.scribble,.circled { position:relative; display:inline-block; }
.scribble svg { position:absolute; left:-4%; bottom:-4px; width:108%; height:18px; overflow:visible; }
.scribble path { fill:none; stroke:var(--marker-pink); stroke-width:5; stroke-linecap:round; }
.circled svg { position:absolute; inset:-14px -18px; width:calc(100% + 36px); height:calc(100% + 28px); overflow:visible; }
.circled path { fill:none; stroke:var(--marker-blue); stroke-width:3.5; stroke-linecap:round; }
.dot { margin-left:14px; }
.lead { font-size:19px; line-height:1.6; color:var(--app-muted); max-width:520px; margin:0 0 30px; }
.ctas { display:flex; gap:12px; flex-wrap:wrap; }
.hand { display:flex; align-items:center; gap:6px; margin:22px 0 0; font-family:var(--font-hand); font-size:23px; color:var(--app-muted); }
.hand path { fill:none; stroke:currentColor; stroke-width:2; stroke-linecap:round; }
.hero-art { position:relative; }
.notebook { position:relative; background:var(--notebook-paper); border:1.5px solid var(--ink); border-radius:22px; box-shadow:8px 8px 0 var(--ink); padding:22px 22px 26px; transform:rotate(1.2deg); }
.notebook::before { content:""; position:absolute; left:0; right:0; top:64px; bottom:0; background:repeating-linear-gradient(transparent 0 33px,var(--notebook-rule) 33px 34px); pointer-events:none; }
.notebook__top { position:relative; display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; font-size:14px; font-weight:700; color:var(--app-muted); }
.dots i { display:inline-block; width:11px; height:11px; margin-right:6px; border-radius:50%; border:1.5px solid var(--ink); background:#ffb38a; }
.dots i:nth-child(2) { background:#ffe08a; } .dots i:nth-child(3) { background:#9fe0c4; }
.notebook p { position:relative; margin:0; font-family:var(--font-hand); font-size:26px; line-height:34px; color:var(--handwriting); }
.notebook s { text-decoration-color:var(--marker-pink); text-decoration-thickness:3px; }
.notebook mark { color:inherit; background:linear-gradient(transparent 55%,#ffe58a 55% 90%,transparent 90%); }
.sticky { position:absolute; right:-26px; bottom:-34px; width:160px; padding:14px; background:#ffe9a8; color:#3a2f14; border-radius:4px; transform:rotate(-6deg); font-family:var(--font-hand); font-size:22px; line-height:1.1; box-shadow:0 10px 20px #00000018; }
.note-label { display:inline-block; margin:0 0 6px; font-family:var(--font-hand); font-size:26px; color:var(--marker-pink); transform:rotate(-3deg); }
.note-label--blue { color:var(--marker-blue); margin-top:24px; }
.section-title, .public-info > h2, .public-info section > h2 { font-family:var(--font-serif); font-weight:400; font-size:clamp(30px,4vw,44px); line-height:1.15; letter-spacing:-.8px; margin:0 0 10px; }
.section-sub { color:var(--app-muted); font-size:17px; margin:0 0 30px; }
.feature-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:22px; margin:0 0 72px; }
article { position:relative; background:var(--surface); border:1.5px solid var(--ink); border-radius:22px; padding:26px; transition:transform .2s ease, box-shadow .2s ease; }
article:hover { transform:translate(-3px,-3px); box-shadow:6px 6px 0 var(--ink); }
.feature-grid article:nth-child(2) { transform:rotate(-.6deg); }
.feature-grid article:nth-child(2):hover { transform:rotate(-.6deg) translate(-3px,-3px); }
.feature-icon { width:52px; height:52px; display:grid; place-items:center; border-radius:16px; border:1.5px solid var(--ink); margin-bottom:18px; color:#1f1d1a; }
.feature-icon--peach { background:#ffe2c4; } .feature-icon--lilac { background:#dfe4ff; } .feature-icon--mint { background:#d6f3e8; }
article h3 { font-size:20px; letter-spacing:-.3px; margin:0 0 8px; }
article p { color:var(--app-muted); font-size:15px; line-height:1.6; margin:0; }
.hand-note { display:block; margin-top:14px; font-family:var(--font-hand); font-size:21px; color:rgb(var(--gold-500)); }
section > p { color:var(--app-muted); }
.plan-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:24px; margin:28px 0 64px; }
.plan-grid h2 { font-size:24px; margin:4px 0 10px; letter-spacing:-.3px; }
.plan-pro { background:linear-gradient(160deg,var(--surface) 55%,rgb(var(--gold-500) / .12)); }
.eyebrow { margin:0; font-size:12px; font-weight:800; letter-spacing:2px; color:rgb(var(--gold-500)); }
ul,ol { padding-left:22px; } li { margin:8px 0; }
ul li::marker { content:'✓  '; color:var(--marker-blue); font-weight:700; }
.plan-grid .pill-link, .plan-grid a { display:inline-flex; margin-top:14px; padding:12px 22px; border-radius:999px; background:var(--ink); color:var(--paper) !important; border:1.5px solid var(--ink); font-weight:700; text-decoration:none; }
.routine ol { counter-reset:step; list-style:none; padding:0; display:grid; gap:12px; margin:20px 0; }
.routine li { counter-increment:step; display:flex; gap:14px; align-items:center; margin:0; padding:14px 18px; background:var(--surface); border:1px dashed var(--surface-border); border-radius:16px; }
.routine li::before { content:counter(step); flex:none; width:34px; height:34px; display:grid; place-items:center; border:1.5px solid var(--ink); border-radius:50%; font-family:var(--font-hand); font-size:22px; font-weight:700; background:#ffe9a8; color:#1f1d1a; }
.questions { margin-top:56px; }
details { border-bottom:1.5px dashed var(--surface-border); padding:16px 0; }
summary { cursor:pointer; font-weight:700; list-style:none; display:flex; justify-content:space-between; gap:12px; }
summary::-webkit-details-marker { display:none; }
summary::after { content:'+'; font-family:var(--font-hand); font-size:28px; line-height:1; color:var(--marker-blue); }
details[open] summary::after { content:'−'; }
summary:focus-visible { outline:2px solid currentColor; outline-offset:4px; }
details p { color:var(--app-muted); }
footer { display:flex; justify-content:space-between; flex-wrap:wrap; gap:16px; margin-top:56px; padding:28px 0 8px; border-top:1.5px dashed var(--surface-border); font-size:14px; color:var(--app-muted); }
.footer-links { display:flex; flex-wrap:wrap; gap:22px; }
footer a { text-decoration:none; color:var(--app-muted) !important; }
footer a:hover { color:var(--app-text) !important; }
.public-info > p a, section p a { color:var(--marker-blue); }
@media(max-width:860px) {
  .hero,.feature-grid,.plan-grid { grid-template-columns:1fr; }
  .hero { padding-top:24px; }
  .nowrap { white-space:normal; }
  .notebook { transform:none; box-shadow:5px 5px 0 var(--ink); }
  .sticky { display:none; }
  .feature-grid article:nth-child(2) { transform:none; }
}
</style>
