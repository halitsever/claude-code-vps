export type Lang = "curl" | "python" | "node";

export interface Push {
  server: string;
  topic: string;
  message: string;
  title: string;
  priority: number;
  tags: string;
  delay: string;
  click: string;
  token: boolean;
}

export const validTopic = (v: string) => /^[\w-]{1,64}$/.test(v) && /^[\x20-\x7e]+$/.test(v);

/** The server without a trailing slash, or null if it is not a web address. */
export function serverUrl(v: string): string | null {
  const text = v.trim() || "ntfy.sh";
  try {
    const url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
    return url.username || url.search || url.hash || /['"\s]/.test(text) ? null : url.href.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

export function problem(p: Push): string {
  if (!serverUrl(p.server)) return "The server is a web address, for example ntfy.sh or https://ntfy.example.com.";
  if (!validTopic(p.topic)) return "A topic can hold letters, digits, - and _, up to 64 characters.";
  if (new TextEncoder().encode(p.message).length > 4096) return "The message is over 4,096 bytes. ntfy would turn it into an attachment.";
  if (p.click && !/^[a-z][a-z0-9+.-]*:\S+$/i.test(p.click)) return "The link needs its full address, for example https://example.com.";
  return "";
}

const tagList = (tags: string) => tags.split(/[,\s]+/).filter(Boolean);

/** The body for publishing as JSON, which carries emoji and accents that HTTP headers in many languages do not. */
export function payload(p: Push): Record<string, unknown> {
  const body: Record<string, unknown> = { topic: p.topic, message: p.message || "triggered" };
  if (p.title) body.title = p.title;
  if (p.priority !== 3) body.priority = p.priority;
  if (tagList(p.tags).length) body.tags = tagList(p.tags);
  if (p.delay) body.delay = p.delay;
  if (p.click) body.click = p.click;
  return body;
}

const sh = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;

export function code(lang: Lang, p: Push): string {
  const server = serverUrl(p.server) ?? "https://ntfy.sh";
  if (lang === "curl") {
    const lines = ["curl -fsS -m 10"];
    if (p.token) lines.push('-H "Authorization: Bearer $NTFY_TOKEN"');
    if (p.title) lines.push(`-H ${sh(`Title: ${p.title}`)}`);
    if (p.priority !== 3) lines.push(`-H 'Priority: ${p.priority}'`);
    if (tagList(p.tags).length) lines.push(`-H ${sh(`Tags: ${tagList(p.tags).join(",")}`)}`);
    if (p.delay) lines.push(`-H ${sh(`Delay: ${p.delay}`)}`);
    if (p.click) lines.push(`-H ${sh(`Click: ${p.click}`)}`);
    lines.push(`--data-raw ${sh(p.message || "triggered")}`, `${server}/${p.topic}`);
    return lines.join(" \\\n  ");
  }
  const json = JSON.stringify(payload(p), null, lang === "python" ? 4 : 2);
  if (lang === "python")
    return `import json${p.token ? ", os" : ""}, urllib.request

body = ${json}
request = urllib.request.Request(
    "${server}/",
    data=json.dumps(body).encode(),${p.token ? `
    headers={"Authorization": f"Bearer {os.environ['NTFY_TOKEN']}"},` : ""}
)
urllib.request.urlopen(request, timeout=10)`;
  return `// save as notify.mjs
const response = await fetch("${server}/", {
  method: "POST",${p.token ? "\n  headers: { Authorization: `Bearer ${process.env.NTFY_TOKEN}` }," : ""}
  body: JSON.stringify(${json.replace(/\n/g, "\n  ")}),
});
if (!response.ok) throw new Error(\`ntfy: \${response.status}\`);`;
}
