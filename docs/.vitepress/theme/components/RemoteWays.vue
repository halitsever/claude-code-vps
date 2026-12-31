<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";
import { steps, validHost, validPort, validUser, type Way } from "../remote-ways";

const c = reactive({ way: "terminal" as Way, user: "dev", host: "", port: "22", folder: "", apiKey: false });
const copied = ref(-1);
const list = computed(() => steps(c));
const problem = computed(() => {
  if (c.user && !validUser(c.user)) return "The user name can hold letters, digits, - and _.";
  if (c.host && !validHost(c.host)) return "Enter only the server's IP address or host name.";
  if (c.port && !validPort(c.port)) return "The port is a number from 1 to 65535.";
  return "";
});
const blocked = computed(() => c.apiKey && c.way === "phone");
watch(list, () => (copied.value = -1));

async function copy(i: number, text: string) {
  try {
    await navigator.clipboard.writeText(text);
    copied.value = i;
  } catch {
    copied.value = -1;
  }
}
</script>

<template>
  <div class="rw">
    <fieldset>
      <legend>Where do you want to work?</legend>
      <label><input v-model="c.way" type="radio" name="rw-way" value="terminal" /> In a terminal</label>
      <label><input v-model="c.way" type="radio" name="rw-way" value="desktop" /> In the Claude desktop app</label>
      <label><input v-model="c.way" type="radio" name="rw-way" value="phone" /> On my phone or in a browser</label>
    </fieldset>
    <div class="rw-fields">
      <label>Server <input v-model.trim="c.host" type="text" placeholder="203.0.113.7" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
      <label>User <input v-model.trim="c.user" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
      <label>SSH port <input v-model.trim="c.port" type="text" inputmode="numeric" autocomplete="off" /></label>
      <label>Project folder <input v-model.trim="c.folder" type="text" placeholder="~/projects/app" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
    </div>
    <label v-if="c.way !== 'desktop'" class="rw-key"><input v-model="c.apiKey" type="checkbox" /> I use an API key, not a Claude plan</label>
    <p v-if="problem" role="alert">{{ problem }}</p>
    <p v-if="blocked" class="rw-stop">Remote Control does not work with an API key. It needs a Pro, Max, Ultra, Team or Enterprise plan. With a key, use the terminal.</p>
    <ol v-else>
      <li v-for="(s, i) in list" :key="s.title">
        <span>{{ s.title }}</span>
        <div v-if="s.code" class="rw-code">
          <pre tabindex="0"><code>{{ s.code }}</code></pre>
          <button type="button" :aria-label="`Copy step ${i + 1}`" @click="copy(i, s.code)">{{ copied === i ? "Copied" : "Copy" }}</button>
        </div>
        <span v-if="s.note" class="rw-note">{{ s.note }}</span>
      </li>
    </ol>
  </div>
</template>

<style scoped>
.rw { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; font-size: 14px; }
.rw fieldset { display: flex; flex-wrap: wrap; gap: 4px 20px; margin: 0 0 14px; padding: 0; border: 0; min-width: 0; }
.rw legend { margin-bottom: 4px; padding: 0; font-weight: 600; }
.rw fieldset label, .rw .rw-key { display: flex; align-items: center; gap: 8px; min-height: 32px; cursor: pointer; }
.rw input[type="radio"], .rw input[type="checkbox"] { flex: none; width: 18px; height: 18px; margin: 0; accent-color: var(--vp-c-brand-1); }
.rw-fields { display: grid; grid-template-columns: 2fr 1fr 1fr 2fr; gap: 12px; margin-bottom: 8px; }
.rw-fields label { display: grid; gap: 4px; min-width: 0; font-weight: 600; }
.rw-fields input { width: 100%; min-width: 0; height: 40px; padding: 0 10px; border: 1px solid var(--vp-c-divider); border-radius: 6px; font: 16px var(--vp-font-family-mono); background: var(--vp-c-bg-soft); }
.rw p { margin: 12px 0; line-height: 1.6; }
.rw-stop { padding: 12px 14px; border-radius: 6px; background: var(--vp-c-warning-soft); }
.rw ol { margin: 14px 0 0; padding-left: 20px; }
.rw li { margin: 0 0 14px; line-height: 1.6; }
.rw-code { display: flex; align-items: stretch; gap: 8px; margin-top: 6px; }
.rw pre { flex: 1; min-width: 0; margin: 0; padding: 10px 14px; border-radius: 6px; background: var(--vp-code-block-bg); overflow-x: auto; }
.rw pre code { padding: 0; background: none; color: var(--vp-c-text-1); font: 13px/1.7 var(--vp-font-family-mono); font-variant-ligatures: none; }
.rw button { min-width: 72px; min-height: 40px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; font-size: 14px; background: var(--vp-c-bg-soft); }
.rw button:hover { border-color: var(--vp-c-brand-1); }
.rw-note { display: block; margin-top: 6px; color: var(--vp-c-text-2); }
.rw :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (max-width: 640px) { .rw { padding: 16px; } .rw-fields { grid-template-columns: 1fr 1fr; } }
@media print { .rw { display: none; } }
</style>
