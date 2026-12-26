<script setup lang="ts">
import { computed, ref } from "vue";
import { explainApiError } from "../api-error";

const examples: [string, string][] = [
  ["500", "API Error: 500 Internal server error. This is a server-side issue, usually temporary."],
  ["529", "API Error: Repeated 529 Overloaded errors. The API is at capacity."],
  ["400", "API Error: 400 due to tool use concurrency issues. Run /rewind to recover the conversation."],
  ["401", "Please run /login · API Error: 401 Invalid authentication credentials"],
  ["429", "API Error: Request rejected (429)"],
  ["Connection", "API Error: Connection error."],
  ["Stream idle timeout", "API Error: Stream idle timeout - partial response received"],
];
const side = { server: "On the server's side", you: "On your side", network: "Between you and the server" };

const message = ref(examples[0][1]);
const found = computed(() => explainApiError(message.value));
</script>

<template>
  <div class="limit">
    <label class="limit-label" for="api-error-message">Error you see</label>
    <textarea id="api-error-message" v-model="message" rows="3" spellcheck="false" />
    <div class="limit-row">
      <button v-for="[name, text] in examples" :key="name" type="button" @click="message = text">{{ name }}</button>
    </div>
    <div class="limit-out" aria-live="polite">
      <template v-if="found">
        <p class="limit-name">{{ found.name }}</p>
        <p><strong :class="found.side === 'server' ? 'pick' : 'no'">{{ side[found.side] }}.</strong> {{ found.meaning }}</p>
        <ol>
          <li v-for="s in found.steps" :key="s">{{ s }}</li>
        </ol>
        <p v-if="found.link"><a :href="found.link[1]">{{ found.link[0] }}</a></p>
      </template>
      <p v-else>This page doesn't know that one. Paste the whole line, with the number or words after "API Error". In Claude Code, claude doctor checks the installation.</p>
    </div>
  </div>
</template>

<style scoped src="../message-reader.css"></style>
