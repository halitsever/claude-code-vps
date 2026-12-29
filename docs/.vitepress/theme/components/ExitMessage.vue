<script setup lang="ts">
import { computed, ref } from "vue";
import { explain, type Place } from "../exit-message";

const examples: [string, string][] = [["Code 1", "Error: Claude Code process exited with code 1"], ["Code 3", "Error: Claude Code process exited with code 3"], ["Not logged in", "Not logged in · Please run /login"], ["Bun has crashed", "oh no: Bun has crashed. This indicates a bug in Bun, not your code."]];
const places: [Place, string][] = [["vscode", "VS Code"], ["desktop", "Claude app or Cowork"], ["sdk", "My own code (SDK)"]];
const message = ref(examples[0][1]);
const place = ref<Place>("vscode");
const result = computed(() => explain(message.value, place.value));
</script>

<template>
  <div class="limit">
    <label class="limit-label" for="exit-message">The error, or lines from the log</label>
    <textarea id="exit-message" v-model="message" rows="3" spellcheck="false" />
    <div class="limit-row">
      <button v-for="[name, text] in examples" :key="name" type="button" @click="message = text">{{ name }}</button>
    </div>
    <fieldset>
      <legend class="limit-label">Where you see it</legend>
      <label v-for="[id, text] in places" :key="id" class="limit-opt"><input v-model="place" type="radio" name="exit-place" :value="id" /><span>{{ text }}</span></label>
    </fieldset>
    <div class="limit-out" aria-live="polite">
      <template v-if="result">
        <p class="limit-name">{{ result.name }}</p>
        <ul>
          <li v-for="s in result.steps" :key="s">{{ s }}</li>
        </ul>
      </template>
      <p v-else>We don't know this text. Paste the line with the exit code, or the lines right above it.</p>
    </div>
  </div>
</template>

<style scoped src="../message-reader.css"></style>
