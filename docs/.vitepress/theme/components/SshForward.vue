<script setup lang="ts">
import { computed, reactive } from "vue";
import { forward, type Kind } from "../ssh-forward";

const kinds: [Kind, string][] = [
  ["local", "Open a port of the server here"],
  ["remote", "Show my port on the server"],
  ["socks", "Browse through the server"],
];
const input = reactive({ kind: "local" as Kind, server: "user@server", host: "localhost", port: "3000", listen: "3000", open: false });
const out = computed(() => forward(input));

function pick(kind: Kind) {
  if (kind === "socks" && input.kind !== "socks") input.listen = "1080";
  if (kind !== "socks" && input.kind === "socks") input.listen = input.port;
  input.kind = kind;
}
</script>

<template>
  <div class="limit">
    <span id="forward-kind" class="limit-label">What do you want to do?</span>
    <div class="limit-row" role="group" aria-labelledby="forward-kind">
      <button v-for="[key, name] in kinds" :key="key" type="button" :aria-pressed="input.kind === key" @click="pick(key)">{{ name }}</button>
    </div>
    <div class="fields">
      <label>Server<input v-model="input.server" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
      <template v-if="input.kind !== 'socks'">
        <label>{{ input.kind === "local" ? "Program runs on (seen from the server)" : "Program runs on (seen from you)" }}<input v-model="input.host" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
        <label>Its port<input v-model="input.port" inputmode="numeric" autocomplete="off" /></label>
      </template>
      <label>{{ input.kind === "remote" ? "New port on the server" : "New port on your computer" }}<input v-model="input.listen" inputmode="numeric" autocomplete="off" /></label>
    </div>
    <label v-if="input.kind === 'remote'" class="open"><input v-model="input.open" type="checkbox" /> Other people should reach it too</label>
    <div class="limit-out" aria-live="polite">
      <ul v-if="out.errors.length">
        <li v-for="e in out.errors" :key="e">{{ e }}</li>
      </ul>
      <template v-else>
        <pre><code>{{ out.command }}</code></pre>
        <p>{{ out.use }}</p>
        <p v-for="n in out.notes" :key="n"><strong class="pick">Note:</strong> {{ n }}</p>
        <p class="alt">Or save it in ~/.ssh/config and type <code>ssh -N tunnel</code>:</p>
        <pre><code>{{ out.config }}</code></pre>
      </template>
    </div>
  </div>
</template>

<style scoped src="../message-reader.css"></style>
<style scoped>
.fields { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 16px; margin-top: 16px; }
.fields label { display: flex; flex-direction: column; justify-content: flex-end; gap: 6px; font-size: 14px; }
.fields input { width: 100%; min-height: 44px; padding: 8px 12px; border: 1px solid var(--vp-c-border); border-radius: 8px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font: 16px/1.5 var(--vp-font-family-mono); }
.fields input:focus-visible, .open input:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.open { display: flex; align-items: center; gap: 10px; min-height: 44px; margin-top: 8px; font-size: 15px; }
.open input { width: 20px; height: 20px; accent-color: var(--vp-c-brand-1); }
button[aria-pressed="true"] { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
pre { margin: 0 0 12px; padding: 12px; border-radius: 8px; background: var(--vp-c-bg); white-space: pre-wrap; overflow-wrap: anywhere; }
pre code { padding: 0; background: none; color: var(--vp-c-text-1); font-size: 14px; line-height: 1.6; }
.alt { margin-top: 16px !important; }
@media (max-width: 640px) { .fields { grid-template-columns: 1fr; } }
</style>
