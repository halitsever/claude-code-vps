<script setup lang="ts">
import { computed, ref } from "vue";
import { offeredKeys, readSshLog } from "../ssh-log";

const examples: [string, string][] = [
  ["Key refused", "debug1: Authentications that can continue: publickey\ndebug1: Offering public key: /home/you/.ssh/id_ed25519 ED25519 SHA256:...\ndebug1: Authentications that can continue: publickey\ndebug1: No more authentication methods to try.\nroot@203.0.113.7: Permission denied (publickey)."],
  ["No key", "debug1: Authentications that can continue: publickey\ndebug1: Next authentication method: publickey\ndebug1: No more authentication methods to try.\nroot@203.0.113.7: Permission denied (publickey)."],
  ["Unprotected key", "debug1: Server accepts key: id_ed25519 ED25519 SHA256:...\nPermissions 0644 for 'id_ed25519' are too open.\nThis private key will be ignored.\nLoad key \"id_ed25519\": bad permissions\nroot@203.0.113.7: Permission denied (publickey)."],
  ["Too many keys", "debug1: Offering public key: k5 ED25519 SHA256:...\ndebug1: Offering public key: k6 ED25519 SHA256:...\nReceived disconnect from 203.0.113.7 port 22:2: Too many authentication failures"],
];

const log = ref(examples[0][1]);
const found = computed(() => readSshLog(log.value));
const keys = computed(() => offeredKeys(log.value));
const onlyError = computed(() => !found.value && /permission denied/i.test(log.value));
/** Odd pieces are the commands. */
const pieces = (s: string) => s.split("`");
</script>

<template>
  <div class="limit">
    <label class="limit-label" for="ssh-log">Output of ssh -v</label>
    <textarea id="ssh-log" v-model="log" rows="6" spellcheck="false" autocapitalize="off" />
    <div class="limit-row">
      <button v-for="[name, text] in examples" :key="name" type="button" @click="log = text">{{ name }}</button>
      <button type="button" @click="log = ''">Clear</button>
    </div>
    <div class="limit-out" aria-live="polite">
      <template v-if="found">
        <p class="limit-name">{{ found.name }}</p>
        <p v-if="keys.length">Offered: {{ keys.join(", ") }}</p>
        <p>{{ found.meaning }}</p>
        <ul>
          <li v-for="s in found.steps" :key="s"><template v-for="(p, i) in pieces(s)" :key="i"><code v-if="i % 2">{{ p }}</code><template v-else>{{ p }}</template></template></li>
        </ul>
      </template>
      <p v-else-if="onlyError">The error line alone isn't enough. Run the same command with <code>-v</code> and paste everything.</p>
      <p v-else>Paste the output here. The lines that start with <code>debug1:</code> hold the answer.</p>
    </div>
  </div>
</template>

<style scoped src="../message-reader.css"></style>
