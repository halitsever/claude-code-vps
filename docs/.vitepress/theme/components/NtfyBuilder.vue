<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from "vue";
import { code, problem, serverUrl, type Lang } from "../ntfy";

const p = reactive({ server: "ntfy.sh", topic: "", message: "Backup finished", title: "Server", priority: 3, tags: "white_check_mark", delay: "", click: "", token: false });
const lang = ref<Lang>("curl");
const copied = ref(false);

/** A topic on a public server works like a password, so it starts out random. */
function randomTopic() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  p.topic = `alerts-${Array.from(bytes, (b) => "abcdefghijklmnopqrstuvwxyz234567"[b % 32]).join("")}`;
}
onMounted(randomTopic);

const wrong = computed(() => (p.topic ? problem(p) : "Type a topic, or press New."));
const text = computed(() => code(lang.value, p));
const subscribe = computed(() => `${serverUrl(p.server) ?? "https://ntfy.sh"}/${p.topic}`);
watch([text, lang], () => { copied.value = false; });

async function copy() {
  try {
    await navigator.clipboard.writeText(text.value);
    copied.value = true;
  } catch {
    copied.value = false;
  }
}
</script>

<template>
  <div class="nb">
    <div class="nb-fields">
      <label class="nb-wide">Topic <span class="nb-row"><input v-model.trim="p.topic" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" /><button type="button" @click="randomTopic">New</button></span></label>
      <label class="nb-wide">Message <input v-model="p.message" type="text" autocomplete="off" /></label>
      <label>Title <input v-model="p.title" type="text" autocomplete="off" /></label>
      <label>Priority
        <select v-model.number="p.priority">
          <option :value="5">5, urgent</option><option :value="4">4, high</option><option :value="3">3, default</option><option :value="2">2, low</option><option :value="1">1, min</option>
        </select>
      </label>
    </div>
    <details>
      <summary>Emoji, delay, link, own server</summary>
      <div class="nb-fields">
        <label>Tags <input v-model="p.tags" type="text" placeholder="warning, backup" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
        <label>Send later <input v-model.trim="p.delay" type="text" placeholder="30m or tomorrow, 9am" autocomplete="off" /></label>
        <label>Link to open <input v-model.trim="p.click" type="text" placeholder="https://example.com" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
        <label>Server <input v-model="p.server" type="text" placeholder="ntfy.sh" spellcheck="false" autocapitalize="off" autocomplete="off" /></label>
      </div>
      <label class="nb-check"><input v-model="p.token" type="checkbox" /> The topic needs an access token</label>
    </details>
    <fieldset>
      <legend>Code for</legend>
      <label><input v-model="lang" type="radio" name="nb-lang" value="curl" /> Shell (curl)</label>
      <label><input v-model="lang" type="radio" name="nb-lang" value="python" /> Python</label>
      <label><input v-model="lang" type="radio" name="nb-lang" value="node" /> Node.js</label>
    </fieldset>
    <p v-if="wrong" role="alert" class="nb-warn">{{ wrong }}</p>
    <template v-else>
      <pre tabindex="0"><code>{{ text }}</code></pre>
      <p v-if="p.token">The code reads the token from the variable <code>NTFY_TOKEN</code>, so it doesn't end up in your script.</p>
      <div class="nb-row">
        <button type="button" @click="copy">{{ copied ? "Copied" : "Copy code" }}</button>
      </div>
      <p v-if="p.delay">A clock time such as 9am is read in the server's time zone. 30m or 2h works the same everywhere.</p>
      <p>First subscribe to the topic in the app, or open <a :href="subscribe" target="_blank" rel="noopener noreferrer">this topic in the browser</a>.</p>
    </template>
  </div>
</template>

<style scoped>
.nb { margin: 20px 0 28px; padding: 20px; border: 1px solid var(--vp-c-divider); border-radius: 8px; font-size: 15px; }
.nb-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.nb-fields label { display: grid; gap: 4px; min-width: 0; font-weight: 600; align-content: start; }
.nb-wide { grid-column: 1 / -1; }
.nb-row { display: flex; flex-wrap: wrap; gap: 8px; }
.nb-wide .nb-row { flex-wrap: nowrap; }
.nb input[type="text"], .nb select { width: 100%; min-width: 0; height: 42px; padding: 0 10px; border: 1px solid var(--vp-c-divider); border-radius: 6px; font: 400 16px var(--vp-font-family-base); background: var(--vp-c-bg-soft); color: var(--vp-c-text-1); }
.nb details { margin: 14px 0; }
.nb summary { min-height: 32px; font-weight: 600; cursor: pointer; }
.nb details .nb-fields { margin-top: 8px; }
.nb fieldset { display: flex; flex-wrap: wrap; gap: 4px 20px; margin: 0; padding: 0; border: 0; min-width: 0; }
.nb legend { padding: 0; font-weight: 600; }
.nb fieldset label, .nb .nb-check { display: flex; align-items: center; gap: 8px; min-height: 40px; cursor: pointer; }
.nb input[type="radio"], .nb input[type="checkbox"] { flex: none; width: 18px; height: 18px; margin: 0; accent-color: var(--vp-c-brand-1); }
.nb pre { margin: 10px 0 12px; padding: 12px 14px; border-radius: 6px; background: var(--vp-code-block-bg); overflow-x: auto; }
.nb pre code { padding: 0; background: none; color: var(--vp-c-text-1); font: 13px/1.7 var(--vp-font-family-mono); font-variant-ligatures: none; }
.nb button { min-width: 72px; min-height: 42px; padding: 0 14px; border: 1px solid var(--vp-c-divider); border-radius: 6px; font-size: 14px; font-weight: 500; background: var(--vp-c-bg-soft); }
.nb button:hover { border-color: var(--vp-c-brand-1); }
.nb p { margin: 12px 0 0; line-height: 1.6; }
.nb .nb-warn { padding: 10px 12px; border-radius: 6px; background: var(--vp-c-warning-soft); }
.nb :focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
@media (max-width: 640px) { .nb { padding: 16px; } }
@media print { .nb { display: none; } }
</style>
