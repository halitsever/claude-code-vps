<script setup lang="ts">
import { computed, ref } from "vue";
import { readLsLine, type LsEntry } from "../ls-line";

const sample = `drwxrwxrwx 2 anna anna 4096 Dec 27 19:29 uploads
-rwxrwxrwx 1 anna anna  220 Dec 27 19:29 index.html
-rw-r--r-- 1 anna anna   19 Dec 27 19:29 start.sh
-rw-r--r-- 1 anna anna  411 Dec 27 19:29 id_ed25519`;

const text = ref(sample);
const entries = computed(() => text.value.split("\n").map(readLsLine).filter((e): e is LsEntry => e !== null).slice(0, 30));
</script>

<template>
  <div class="limit">
    <label class="limit-label" for="ls-lines">Output of ls -l</label>
    <textarea id="ls-lines" v-model="text" rows="5" spellcheck="false" autocapitalize="off" />
    <div class="limit-row">
      <button type="button" @click="text = sample">Example</button>
      <button type="button" @click="text = ''">Clear</button>
    </div>
    <div class="limit-out" aria-live="polite">
      <ul v-if="entries.length">
        <li v-for="(e, i) in entries" :key="i">
          <strong>{{ e.name }}</strong> is <strong :class="e.open ? 'no' : 'yes'">{{ e.octal }}</strong>. {{ e.meaning }}
          <template v-if="e.fix"><br><code>{{ e.fix }}</code> {{ e.why }}</template>
          <template v-else> Nothing to change.</template>
        </li>
      </ul>
      <p v-else>Paste lines that start with letters such as <code>-rwxr-xr-x</code> or <code>drwxr-xr-x</code>. For one folder, use <code>ls -ld folder</code>.</p>
    </div>
  </div>
</template>

<style scoped src="../message-reader.css"></style>
