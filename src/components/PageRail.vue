<template>
  <aside class="page-rail" aria-label="Apoio da página">
    <SyncStatus />

    <section class="rail-card rail-focus" aria-labelledby="rail-focus-title">
      <p id="rail-focus-title" class="rail-hand">sessão de foco</p>
      <strong class="rail-timer" aria-live="off">{{ timerLabel }}</strong>
      <svg class="rail-progress" viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true">
        <path class="rail-progress__track" d="M2 5 C 40 2, 80 8, 120 4 S 180 3, 198 6" />
        <path class="rail-progress__fill" d="M2 5 C 40 2, 80 8, 120 4 S 180 3, 198 6" pathLength="100" :style="{ strokeDasharray: `${progress} 100` }" />
      </svg>
      <p class="rail-focus__mode">{{ pomodoro.runner.modeLabel }}<template v-if="pomodoro.runner.completedFocusCycles"> · {{ pomodoro.runner.completedFocusCycles }} ciclo(s)</template></p>
      <button type="button" class="rail-btn" @click="toggleTimer">{{ pomodoro.runner.running ? 'Pausar' : started ? 'Continuar' : `Começar ${pomodoro.pomodoro.work} min` }}</button>
    </section>

    <nav v-if="toc.length" class="rail-toc" aria-label="Nesta página">
      <p class="rail-hand">nesta página</p>
      <button v-for="(item, index) in toc" :key="`${index}-${item.text}`" type="button" class="rail-toc__item" :class="`rail-toc__item--${item.level}`" @click="goTo(index)">
        <span v-if="item.level < 3" aria-hidden="true">→</span>{{ item.text }}
      </button>
    </nav>
  </aside>
</template>

<script setup>
import { computed, markRaw, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { usePomodoroStore } from '../stores/usePomodoroStore';
import SyncStatus from './SyncStatus.vue';

const route = useRoute();
const pomodoro = usePomodoroStore();
const toc = ref([]);
let headingElements = [];
let observer = null;
let rebuildTimer = null;

const total = computed(() => (pomodoro.runner.mode === 'focus' ? pomodoro.pomodoro.work : pomodoro.pomodoro.shortBreak) * 60);
const started = computed(() => pomodoro.runner.secondsRemaining < total.value);
const timerLabel = computed(() => {
  const seconds = Math.max(0, pomodoro.runner.secondsRemaining || 0);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
});
const progress = computed(() => total.value ? Math.min(100, Math.max(0, (1 - pomodoro.runner.secondsRemaining / total.value) * 100)) : 0);
function toggleTimer() { pomodoro.runner.running ? pomodoro.pausePomodoro() : pomodoro.startPomodoro(); }

function pageRoot() {
  return document.querySelector('.binder-panel--active .binder-panel__content') || document.querySelector('.binder-panel__content');
}
function rebuild() {
  const root = pageRoot();
  if (!root) { toc.value = []; headingElements = []; return; }
  const editorHeadings = [...root.querySelectorAll('.ProseMirror h1, .ProseMirror h2, .ProseMirror h3')].filter(el => el.textContent.trim());
  const found = editorHeadings.length ? editorHeadings : [...root.querySelectorAll('h2, h3')].filter(el => el.textContent.trim() && !el.closest('.v-overlay, .page-rail'));
  headingElements = markRaw(found.slice(0, 12));
  toc.value = headingElements.map(el => ({ text: el.textContent.trim().replace(/\s+/g, ' ').slice(0, 60), level: el.tagName === 'H3' ? 3 : 2 }));
}
function scheduleRebuild() { clearTimeout(rebuildTimer); rebuildTimer = setTimeout(rebuild, 250); }
function observe() {
  observer?.disconnect();
  const root = pageRoot();
  if (!root || typeof MutationObserver === 'undefined') return;
  observer = new MutationObserver(scheduleRebuild);
  observer.observe(root, { childList: true, subtree: true, characterData: true });
  scheduleRebuild();
}
function goTo(index) {
  const el = headingElements[index];
  if (!el) return;
  el.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}
onMounted(() => { observe(); setTimeout(observe, 800); });
watch(() => route.fullPath, () => nextTick(() => setTimeout(observe, 300)));
onUnmounted(() => { observer?.disconnect(); clearTimeout(rebuildTimer); });
</script>

<style scoped>
.page-rail { display:flex; flex-direction:column; gap:22px; position:sticky; top:20px; align-self:start; min-width:0; }
.rail-card { padding:20px 20px 18px; background:var(--surface); border:1px solid var(--surface-border); border-radius:20px; box-shadow:0 1px 2px #1f1d1a08, 0 8px 24px #1f1d1a08; }
.rail-hand { margin:0 0 4px; font-family:var(--font-hand); font-size:22px; font-weight:600; line-height:1.1; color:var(--marker-blue); }
.rail-timer { display:block; font-family:var(--font-serif); font-weight:400; font-size:54px; line-height:1; letter-spacing:-1px; color:var(--app-text); font-variant-numeric:tabular-nums; }
.rail-progress { display:block; width:100%; height:10px; margin:12px 0 6px; overflow:visible; }
.rail-progress path { fill:none; stroke-width:3; stroke-linecap:round; }
.rail-progress__track { stroke:var(--surface-border); }
.rail-progress__fill { stroke:var(--marker-pink); transition:stroke-dasharray .6s linear; }
.rail-focus__mode { margin:0 0 14px; font-size:12px; color:var(--app-muted); }
.rail-btn { width:100%; min-height:44px; padding:10px 16px; border-radius:12px; background:var(--ink); color:var(--paper); font-size:15px; font-weight:700; cursor:pointer; transition:transform .15s ease; }
.rail-btn:hover { transform:translateY(-1px); }
.rail-btn:focus-visible,.rail-toc__item:focus-visible { outline:2px solid var(--marker-blue); outline-offset:3px; }
.rail-toc { display:flex; flex-direction:column; gap:2px; padding:0 6px; }
.rail-toc__item { display:flex; gap:8px; align-items:baseline; padding:4px 0; text-align:left; font-size:14px; line-height:1.4; color:var(--app-text); cursor:pointer; overflow-wrap:anywhere; }
.rail-toc__item span { color:var(--marker-blue); }
.rail-toc__item:hover { color:var(--marker-blue); }
.rail-toc__item--3 { padding-left:20px; font-size:13px; color:var(--app-muted); }
</style>
