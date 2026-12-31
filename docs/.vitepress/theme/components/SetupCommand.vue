<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { TEXT, setupCommand, validUser } from "../setup-command";

const props = withDefaults(defineProps<{ lang?: "en" | "ru" }>(), { lang: "en" });
const t = TEXT[props.lang];

const desktop = ref(false);
const privateRdp = ref(true);
const user = ref("dev");
const zone = ref("");
const useZone = ref(false);
const yes = ref(false);
const dryRun = ref(false);
const copied = ref("");

const badUser = computed(() => user.value !== "" && !validUser(user.value));
const code = computed(() =>
  setupCommand({ desktop: desktop.value, privateRdp: privateRdp.value, user: user.value, timezone: useZone.value ? zone.value : "", yes: yes.value, dryRun: dryRun.value }),
);
const login = computed(() => `ssh ${user.value && !badUser.value ? user.value : "dev"}@SERVER-IP\ntmux new -s claude\nclaude`);

onMounted(() => (zone.value = Intl.DateTimeFormat().resolvedOptions().timeZone || ""));
watch([code, login], () => (copied.value = ""));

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
  <div class="sc">
    <fieldset>
      <legend>{{ t.what }}</legend>
      <label><input v-model="desktop" type="radio" name="sc-what" :value="false" /> {{ t.terminal }}</label>
      <label><input v-model="desktop" type="radio" name="sc-what" :value="true" /> {{ t.desktop }}</label>
    </fieldset>
    <label class="sc-user">{{ t.user }} <input v-model.trim="user" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" :aria-invalid="badUser" /></label>
    <p v-if="badUser" role="alert">{{ t.badUser }}</p>
    <fieldset class="sc-options">
      <legend>{{ t.options }}</legend>
      <label v-if="desktop"><input v-model="privateRdp" type="checkbox" /> {{ t.privateRdp }}</label>
      <label v-if="zone"><input v-model="useZone" type="checkbox" /> <span>{{ t.zone }} <code>{{ zone }}</code></span></label>
      <label><input v-model="yes" type="checkbox" /> {{ t.yes }}</label>
      <label><input v-model="dryRun" type="checkbox" /> {{ t.dryRun }}</label>
    </fieldset>
    <div class="sc-head"><span>{{ t.run }}</span><button type="button" @click="copy('code', code)">{{ copied === "code" ? t.copied : t.copy }}</button></div>
    <pre tabindex="0"><code>{{ code }}</code></pre>
    <p>{{ desktop ? t.need.true : t.need.false }}</p>
    <template v-if="!dryRun">
      <div class="sc-head"><span>{{ t.next }}</span><button type="button" @click="copy('login', login)">{{ copied === "login" ? t.copied : t.copy }}</button></div>
      <pre tabindex="0"><code>{{ login }}</code></pre>
    </template>
  </div>
</template>

<style scoped>
.sc { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; font-size: 14px; }
.sc fieldset { display: flex; flex-wrap: wrap; gap: 4px 20px; margin: 0 0 14px; padding: 0; border: 0; min-width: 0; }
.sc .sc-options { flex-direction: column; }
.sc legend { margin-bottom: 4px; padding: 0; font-weight: 600; }
.sc label { display: flex; align-items: center; gap: 8px; min-height: 32px; line-height: 1.5; cursor: pointer; }
.sc fieldset input { flex: none; width: 18px; height: 18px; margin: 0; accent-color: var(--vp-c-brand-1); }
.sc .sc-user { margin-bottom: 14px; font-weight: 600; }
.sc-user input { flex: 1; min-width: 0; max-width: 240px; height: 40px; padding: 0 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; font: 16px var(--vp-font-family-mono); background: var(--vp-c-bg-soft); }
.sc p { margin: 12px 0; line-height: 1.6; }
.sc-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin: 14px 0 8px; font-weight: 600; }
.sc button { min-height: 40px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; font-size: 14px; background: var(--vp-c-bg-soft); }
.sc button:hover { border-color: var(--vp-c-brand-1); }
.sc :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.sc pre { margin: 0; padding: 14px; border-radius: 6px; background: var(--vp-code-block-bg); overflow-x: auto; }
.sc pre code { padding: 0; background: none; color: var(--vp-c-text-1); font: 13px/1.7 var(--vp-font-family-mono); font-variant-ligatures: none; }
@media (max-width: 640px) { .sc { padding: 16px; } }
@media print { .sc { display: none; } }
</style>
