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

<style scoped src="../message-reader.css"></style>
