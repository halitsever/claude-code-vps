<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { METHODS, uninstall, verify, type Method, type System } from "../uninstall";

const SYSTEMS: [System, string][] = [["mac", "Mac"], ["windows", "Windows"], ["linux", "Linux ou WSL"]];
const NAMES: Record<Method, string> = { native: "Instalador nativo", npm: "npm", brew: "Homebrew", winget: "WinGet", apt: "apt", dnf: "dnf" };

const system = ref<System>("mac");
const method = ref<Method>("native");
const copied = ref(false);
const commands = computed(() => uninstall(system.value, method.value).join("\n"));

watch(system, () => (method.value = "native"));
watch(commands, () => (copied.value = false));

async function copy() {
  try {
    await navigator.clipboard.writeText(commands.value);
    copied.value = true;
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <div class="un">
    <div class="un-row" role="group" aria-label="Sistema">
      <span>Sistema</span>
      <button v-for="[key, name] in SYSTEMS" :key="key" type="button" :aria-pressed="system === key" @click="system = key">{{ name }}</button>
    </div>
    <div class="un-row" role="group" aria-label="Como foi instalado">
      <span>Instalado com</span>
      <button v-for="m in METHODS[system]" :key="m" type="button" :aria-pressed="method === m" @click="method = m">{{ NAMES[m] }}</button>
    </div>
    <p>Rode {{ system === "windows" ? "no PowerShell" : "no terminal" }}:</p>
    <pre aria-live="polite"><code>{{ commands }}</code></pre>
    <button type="button" @click="copy">{{ copied ? "Copiado" : "Copiar comandos" }}</button>
    <p class="un-check">Depois rode <code>{{ verify(system) }}</code>. Se ainda aparecer um caminho, existe outra instalação.</p>
  </div>
</template>

<style scoped>
.un { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; font-size: 14px; }
.un-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-bottom: 12px; }
.un-row span { width: 100px; color: var(--vp-c-text-2); }
.un button { min-height: 40px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; font-size: 14px; background: var(--vp-c-bg-soft); }
.un button:hover, .un button[aria-pressed="true"] { border-color: var(--vp-c-brand-1); }
.un :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.un p { margin: 0 0 8px; }
.un pre { margin: 0 0 12px; padding: 14px; border-radius: 6px; background: var(--vp-code-block-bg); white-space: pre-wrap; overflow-wrap: anywhere; }
.un pre code { padding: 0; background: none; color: var(--vp-c-text-1); font: 13px/1.7 var(--vp-font-family-mono); }
.un .un-check { margin: 14px 0 0; }
@media (max-width: 640px) { .un { padding: 16px; } .un-row span { width: 100%; } }
@media print { .un { display: none; } }
</style>
