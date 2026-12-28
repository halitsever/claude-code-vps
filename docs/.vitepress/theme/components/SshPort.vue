<script setup lang="ts">
import { computed, ref } from "vue";
import { checkPort, portSteps, type System } from "../ssh-port";

const systems: [System, string][] = [
  ["ubuntu", "Ubuntu 24.04 or newer"],
  ["debian", "Debian, Ubuntu 22.04"],
  ["redhat", "Fedora, RHEL 9+, Rocky"],
];
const system = ref<System>("ubuntu");
const text = ref("2222");
const check = computed(() => checkPort(text.value));
const steps = computed(() => (check.value.ok ? portSteps(system.value, Number(text.value.trim())) : []));
</script>

<template>
  <div class="limit">
    <label class="limit-label" for="ssh-port">New SSH port</label>
    <input id="ssh-port" v-model="text" class="port" inputmode="numeric" autocomplete="off" />
    <div class="limit-row" role="group" aria-label="System on the server">
      <button v-for="[key, name] in systems" :key="key" type="button" :aria-pressed="system === key" @click="system = key">{{ name }}</button>
    </div>
    <div class="limit-out" aria-live="polite">
      <p v-for="n in check.notes" :key="n">{{ n }}</p>
      <ol v-if="steps.length">
        <li v-for="s in steps" :key="s.title">
          {{ s.title }}:
          <pre><code>{{ s.code }}</code></pre>
        </li>
      </ol>
    </div>
  </div>
</template>

<style scoped src="../message-reader.css"></style>
<style scoped>
.port { display: block; width: 100%; max-width: 160px; min-height: 44px; margin: 8px 0 12px; padding: 8px 12px; border: 1px solid var(--vp-c-border); border-radius: 8px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font: 16px/1.5 var(--vp-font-family-mono); }
.port:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
button[aria-pressed="true"] { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
pre { margin: 8px 0 16px; padding: 12px; border-radius: 8px; background: var(--vp-c-bg); white-space: pre-wrap; overflow-wrap: anywhere; }
pre code { padding: 0; background: none; color: var(--vp-c-text-1); font-size: 14px; line-height: 1.6; }
</style>
