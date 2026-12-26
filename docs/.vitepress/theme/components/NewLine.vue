<script setup lang="ts">
import { computed, ref } from "vue";
import { newLine, TERMINALS } from "../new-line";

const name = ref(TERMINALS[0].name);
const tmux = ref(false);
const answer = computed(() => newLine(name.value, tmux.value));
</script>

<template>
  <div class="limit">
    <fieldset class="first">
      <legend class="limit-label">Your terminal</legend>
      <label v-for="t in TERMINALS" :key="t.name" class="limit-opt"><input v-model="name" type="radio" name="nl-terminal" :value="t.name" /><span>{{ t.name }}</span></label>
    </fieldset>
    <fieldset>
      <legend class="limit-label">Is Claude Code running inside tmux?</legend>
      <label class="limit-opt"><input v-model="tmux" type="radio" name="nl-tmux" :value="false" /><span>No</span></label>
      <label class="limit-opt"><input v-model="tmux" type="radio" name="nl-tmux" :value="true" /><span>Yes</span></label>
    </fieldset>
    <div class="limit-out" aria-live="polite">
      <p class="limit-name">{{ answer.works }}</p>
      <ul>
        <li v-for="s in answer.steps" :key="s">{{ s }}</li>
      </ul>
    </div>
  </div>
</template>

<style scoped src="../message-reader.css"></style>
<style scoped>
.limit fieldset.first { margin-top: 0; }
</style>
