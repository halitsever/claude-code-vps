<script setup lang="ts">
import { computed, ref } from "vue";
import { asCommand, readSshConfig } from "../ssh-config";

const examples: [string, string, string][] = [
  ["Order problem", "web", "Host *\n  User ubuntu\n  ServerAliveInterval 60\n\nHost web\n  HostName 203.0.113.7\n  User deploy\n  IdentityFile ~/.ssh/web"],
  ["Jump host", "db", "Host bastion\n  HostName 203.0.113.7\n  User ubuntu\n\nHost db\n  HostName 10.0.0.12\n  User postgres\n  ProxyJump bastion"],
  ["Two GitHub accounts", "github-work", "Host github.com\n  User git\n  IdentityFile ~/.ssh/personal\n  IdentitiesOnly yes\n\nHost github-work\n  HostName github.com\n  User git\n  IdentityFile ~/.ssh/work\n  IdentitiesOnly yes"],
  ["Typing error", "web", "Host web\n  HostNme 203.0.113.7\n  User ubuntu\n  Password secret"],
];

const host = ref(examples[0][1]);
const text = ref(examples[0][2]);
const found = computed(() => readSshConfig(text.value, host.value.trim()));
const command = computed(() => asCommand(text.value, host.value.trim()));
</script>

<template>
  <div class="limit">
    <label class="limit-label" for="ssh-config">Your ~/.ssh/config</label>
    <textarea id="ssh-config" v-model="text" rows="9" spellcheck="false" autocapitalize="off" />
    <label class="limit-label host-label" for="ssh-host">The name you type after ssh</label>
    <input id="ssh-host" v-model="host" class="host" spellcheck="false" autocapitalize="off" autocomplete="off" />
    <div class="limit-row">
      <button v-for="[name, h, t] in examples" :key="name" type="button" @click="((host = h), (text = t))">{{ name }}</button>
    </div>
    <div class="limit-out" aria-live="polite">
      <template v-if="found.errors.length">
        <p class="limit-name">ssh stops at this file</p>
        <ul>
          <li v-for="e in found.errors" :key="e.line">Line {{ e.line }}: {{ e.text }}</li>
        </ul>
      </template>
      <p v-else-if="!host.trim()">Type a host name to see its settings.</p>
      <template v-else>
        <p class="limit-name">{{ found.settings.length ? `ssh ${host.trim()} uses this` : `Nothing in the file applies to ${host.trim()}` }}</p>
        <ul v-if="found.settings.length">
          <li v-for="s in found.settings" :key="s.line"><code>{{ s.name }} {{ s.value }}</code> from line {{ s.line }}</li>
        </ul>
        <template v-if="found.ignored.length">
          <p class="lost"><strong class="no">Ignored</strong>, because an earlier line already set it:</p>
          <ul>
            <li v-for="s in found.ignored" :key="s.line"><code>{{ s.name }} {{ s.value }}</code> on line {{ s.line }}. Line {{ s.by }} wins.</li>
          </ul>
        </template>
        <p v-if="found.settings.length" class="lost">Without the file you would type:<br /><code>{{ command }}</code></p>
      </template>
      <p v-if="found.skipped.length" class="lost">Not read here: line {{ found.skipped.join(", ") }}. Match and Include depend on more than this text. Use <code>ssh -G</code> for those.</p>
    </div>
  </div>
</template>

<style scoped src="../message-reader.css"></style>
<style scoped>
.host-label { margin-top: 16px; }
.host { display: block; width: 100%; max-width: 320px; min-height: 44px; margin-top: 8px; padding: 8px 12px; border: 1px solid var(--vp-c-border); border-radius: 8px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font: 16px/1.5 var(--vp-font-family-mono); }
.host:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 2px; }
.lost { margin-top: 14px !important; }
code { overflow-wrap: anywhere; }
</style>
