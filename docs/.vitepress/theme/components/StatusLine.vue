<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { PARTS, preview, script, type Options, type Part } from "../statusline";

const options = reactive<Options>({ parts: ["model", "folder", "branch", "context", "five", "week"], bar: true, reset: true, colour: true });
const copied = ref("");
const code = computed(() => script(options));
const line = computed(() => preview(options));
const has = (part: Part) => options.parts.includes(part);
const limits = computed(() => has("context") || has("five") || has("week"));
const setting = '"statusLine": { "type": "command", "command": "~/.claude/statusline.sh" }';

watch(code, () => (copied.value = ""));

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
  <div class="sb">
    <fieldset>
      <legend>Show</legend>
      <label v-for="[key, name] in PARTS" :key="key"><input v-model="options.parts" type="checkbox" :value="key" /> {{ name }}</label>
    </fieldset>
    <fieldset v-if="limits">
      <legend>Style</legend>
      <label v-if="has('context')"><input v-model="options.bar" type="checkbox" /> Context as a bar</label>
      <label v-if="has('five')"><input v-model="options.reset" type="checkbox" /> When the 5-hour limit resets</label>
      <label><input v-model="options.colour" type="checkbox" /> Yellow from 70%, red from 90%</label>
    </fieldset>

    <div class="sb-line" role="img" :aria-label="'Preview: ' + line.map((p) => p.map((x) => x.text).join('')).join(' | ')">
      <template v-for="(part, i) in line" :key="i"><span v-if="i" class="sb-sep"> | </span><span v-for="(x, j) in part" :key="j" :class="x.tone">{{ x.text }}</span></template>
      <span v-if="!line.length">Pick at least one part.</span>
    </div>

    <template v-if="line.length">
      <div class="sb-head"><span>1. Save as <code>~/.claude/statusline.sh</code></span><button type="button" @click="copy('script', code)">{{ copied === "script" ? "Copied" : "Copy script" }}</button></div>
      <pre class="sb-script" tabindex="0"><code>{{ code }}</code></pre>
      <div class="sb-head"><span>2. Make it executable</span><button type="button" @click="copy('chmod', 'chmod +x ~/.claude/statusline.sh')">{{ copied === "chmod" ? "Copied" : "Copy" }}</button></div>
      <pre><code>chmod +x ~/.claude/statusline.sh</code></pre>
      <div class="sb-head"><span>3. Add to <code>~/.claude/settings.json</code></span><button type="button" @click="copy('setting', setting)">{{ copied === "setting" ? "Copied" : "Copy" }}</button></div>
      <pre><code>{{ setting }}</code></pre>
    </template>
  </div>
</template>

<style scoped>
.sb { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; font-size: 14px; }
.sb fieldset { display: flex; flex-wrap: wrap; gap: 4px 20px; margin: 0 0 14px; padding: 0; border: 0; min-width: 0; }
.sb legend { margin-bottom: 4px; padding: 0; font-weight: 600; }
.sb label { display: flex; align-items: center; gap: 8px; min-height: 32px; cursor: pointer; }
.sb input { width: 18px; height: 18px; margin: 0; accent-color: var(--vp-c-brand-1); }
.sb-line { margin: 4px 0 20px; padding: 14px; border-radius: 6px; background: #14161a; color: #e6e6e6; font: 13px/1.7 var(--vp-font-family-mono); overflow-wrap: anywhere; white-space: pre-wrap; }
.sb-sep { color: #9aa0a8; }
.sb-line .low { color: #6fd08c; }
.sb-line .mid { color: #f0c75e; }
.sb-line .high { color: #ff8078; }
.sb-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin: 14px 0 8px; font-weight: 600; }
.sb button { min-height: 40px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; font-size: 14px; background: var(--vp-c-bg-soft); }
.sb button:hover { border-color: var(--vp-c-brand-1); }
.sb :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.sb pre { margin: 0; padding: 14px; border-radius: 6px; background: var(--vp-code-block-bg); overflow-x: auto; }
.sb .sb-script { max-height: 260px; overflow: auto; }
.sb pre code { padding: 0; background: none; color: var(--vp-c-text-1); font: 13px/1.7 var(--vp-font-family-mono); font-variant-ligatures: none; }
@media (max-width: 640px) { .sb { padding: 16px; } }
@media print { .sb { display: none; } }
</style>
