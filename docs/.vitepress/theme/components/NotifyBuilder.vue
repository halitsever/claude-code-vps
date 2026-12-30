<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { NOTES, WAYS, WHENS, cleanTopic, command, settings, type Way, type When } from "../notify";

const way = ref<Way>("mac");
const whens = ref<When[]>(["permission", "done"]);
const topic = ref("");
const copied = ref("");
const first = computed(() => WHENS.map(([key]) => key).find((key) => whens.value.includes(key)));
const code = computed(() => settings(way.value, whens.value, topic.value));
const test = computed(() => (first.value ? command(way.value, first.value, topic.value) : ""));

onMounted(() => {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  topic.value = "claude-" + Array.from(bytes, (b) => (b % 36).toString(36)).join("");
});
watch([code, test], () => (copied.value = ""));

async function copy(what: string, text: string) {
  try {
    await navigator.clipboard.writeText(text);
    copied.value = what;
  } catch {
    copied.value = "";
  }
}
</script>

<template>
  <div class="nb">
    <fieldset>
      <legend>How should it reach you?</legend>
      <label v-for="[key, name] in WAYS" :key="key"><input v-model="way" type="radio" name="nb-way" :value="key" /> {{ name }}</label>
    </fieldset>
    <fieldset v-if="way !== 'bell'">
      <legend>When?</legend>
      <label v-for="[key, name] in WHENS" :key="key"><input v-model="whens" type="checkbox" :value="key" /> {{ name }}</label>
    </fieldset>
    <label v-if="way === 'phone'" class="nb-topic">Topic <input v-model="topic" type="text" spellcheck="false" autocapitalize="off" @change="topic = cleanTopic(topic)" /></label>

    <p v-if="way !== 'bell' && !whens.length">Pick at least one moment.</p>
    <template v-else>
      <div class="nb-head"><span>Add to <code>~/.claude/settings.json</code></span><button type="button" @click="copy('code', code)">{{ copied === "code" ? "Copied" : "Copy settings" }}</button></div>
      <pre tabindex="0"><code>{{ code }}</code></pre>
      <template v-if="way !== 'bell'">
        <div class="nb-head"><span>Test it in a terminal first</span><button type="button" @click="copy('test', test)">{{ copied === "test" ? "Copied" : "Copy test" }}</button></div>
        <pre tabindex="0"><code>{{ test }}</code></pre>
      </template>
      <p>{{ NOTES[way] }}</p>
      <p v-if="way !== 'bell'">If the file already has a <code>hooks</code> block, put the new entries inside it. Then run <code>/hooks</code> in Claude Code to see them.</p>
    </template>
  </div>
</template>

<style scoped>
.nb { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; font-size: 14px; }
.nb fieldset { display: flex; flex-wrap: wrap; gap: 4px 20px; margin: 0 0 14px; padding: 0; border: 0; min-width: 0; }
.nb legend { margin-bottom: 4px; padding: 0; font-weight: 600; }
.nb label { display: flex; align-items: center; gap: 8px; min-height: 32px; cursor: pointer; }
.nb fieldset input { width: 18px; height: 18px; margin: 0; accent-color: var(--vp-c-brand-1); }
.nb .nb-topic { font-weight: 600; }
.nb-topic input { flex: 1; min-width: 0; max-width: 320px; height: 40px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; font: 16px var(--vp-font-family-mono); background: var(--vp-c-bg-soft); }
.nb p { margin: 12px 0 0; line-height: 1.6; }
.nb-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin: 14px 0 8px; font-weight: 600; }
.nb button { min-height: 40px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; font-size: 14px; background: var(--vp-c-bg-soft); }
.nb button:hover { border-color: var(--vp-c-brand-1); }
.nb :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.nb pre { margin: 0; padding: 14px; border-radius: 6px; background: var(--vp-code-block-bg); overflow-x: auto; }
.nb pre code { padding: 0; background: none; color: var(--vp-c-text-1); font: 13px/1.7 var(--vp-font-family-mono); font-variant-ligatures: none; }
@media (max-width: 640px) { .nb { padding: 16px; } }
@media print { .nb { display: none; } }
</style>
