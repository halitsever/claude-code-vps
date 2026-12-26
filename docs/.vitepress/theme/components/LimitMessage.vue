<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { countdown, explain, type Where } from "../limit-message";

const examples = ["You've hit your session limit · resets 3:45pm", "You've hit your weekly limit · resets Mon 12:00am", "You've hit your Opus limit · resets 3:45pm", "API Error: Request rejected (429)"];
const places: [Where, string][] = [
  ["terminal", "Open terminal session"],
  ["script", "claude -p or background"],
  ["desktop", "Desktop app"],
];

const message = ref(examples[0]);
const where = ref<Where>("terminal");
// The clock is only known in the browser, so the server renders no times.
const now = ref<Date | null>(null);
let timer: ReturnType<typeof setInterval> | undefined;
onMounted(() => {
  now.value = new Date();
  timer = setInterval(() => (now.value = new Date()), 15_000);
});
onUnmounted(() => clearInterval(timer));

const verdict = computed(() => (now.value && message.value.trim() ? explain(message.value, where.value, now.value) : null));
const label = { yes: "Continues by itself", pick: "Continues if you turn it on", no: "Does not continue by itself" };
const when = computed(() => {
  const at = verdict.value?.resetAt;
  if (!at || !now.value || at <= now.value) return "";
  return `Resets in ${countdown(at, now.value)}, ${at.toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} on your clock.`;
});
</script>

<template>
  <div class="limit">
    <label class="limit-label" for="limit-message">Message you see</label>
    <textarea id="limit-message" v-model="message" rows="2" spellcheck="false" />
    <div class="limit-row">
      <button v-for="e in examples" :key="e" type="button" @click="message = e">{{ e.replace(/^You've hit your |^API Error: | · .*$/g, "") }}</button>
    </div>
    <fieldset>
      <legend class="limit-label">Where Claude Code runs</legend>
      <label v-for="[id, text] in places" :key="id" class="limit-opt"><input v-model="where" type="radio" name="limit-where" :value="id" /><span>{{ text }}</span></label>
    </fieldset>
    <div v-if="now" class="limit-out" aria-live="polite">
      <template v-if="verdict">
        <p class="limit-name">{{ verdict.name }}</p>
        <p><strong :class="verdict.auto">{{ label[verdict.auto] }}.</strong> {{ verdict.answer }}</p>
        <p v-if="when">{{ when }}</p>
        <ul>
          <li v-for="s in verdict.steps" :key="s">{{ s }}</li>
        </ul>
      </template>
      <p v-else>Not a limit message this page knows. Paste the whole line, from "You've hit" or "API Error" on.</p>
    </div>
  </div>
</template>

<style scoped>
.limit { margin: 24px 0; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 12px; background: var(--vp-c-bg-soft); }
.limit-label { display: block; padding: 0; font-size: 15px; font-weight: 600; }
.limit textarea { display: block; width: 100%; margin-top: 8px; padding: 12px; border: 1px solid var(--vp-c-border); border-radius: 8px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font: 14px/1.6 var(--vp-font-family-mono); }
.limit-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.limit button, .limit-opt span { display: inline-flex; align-items: center; min-height: 40px; padding: 0 14px; border: 1px solid var(--vp-c-border); border-radius: 8px; color: var(--vp-c-text-1); font-size: 14px; }
.limit button:hover { border-color: var(--vp-c-brand-1); }
.limit fieldset { display: flex; flex-wrap: wrap; gap: 8px; min-width: 0; margin: 20px 0 0; padding: 0; border: 0; }
.limit legend { margin-bottom: 8px; }
.limit-opt { position: relative; cursor: pointer; }
.limit-opt input { position: absolute; opacity: 0; }
.limit-opt input:checked + span { border-color: var(--vp-c-brand-1); background: var(--vp-c-brand-soft); }
.limit textarea:focus-visible, .limit button:focus-visible, .limit-opt input:focus-visible + span { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.limit-out { margin-top: 20px; padding-top: 16px; border-top: 1px solid var(--vp-c-divider); }
.limit-out p { margin: 0 0 8px; }
.limit-out .limit-name { font-size: 20px; font-weight: 600; }
.limit-out ul { margin: 8px 0 0; }
.limit-out strong.yes { color: var(--vp-c-green-1); }
.limit-out strong.pick { color: var(--vp-c-yellow-1); }
.limit-out strong.no { color: var(--vp-c-red-1); }
@media (max-width: 640px) { .limit { padding: 14px; } }
</style>
