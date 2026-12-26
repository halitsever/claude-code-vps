export type Side = "server" | "you" | "network";

export interface ApiErrorEntry {
  test: RegExp;
  name: string;
  side: Side;
  meaning: string;
  steps: string[];
  link?: [text: string, href: string];
}

const CHECK_STATUS = "Look at status.claude.com for an open incident.";
const TRY_AGAIN = "Wait a minute and type try again. Your prompt is still in the conversation.";

/** First match wins, so exact messages come before bare status codes. */
export const API_ERRORS: ApiErrorEntry[] = [
  { test: /high load|overloaded|\b529\b/, name: "529 Overloaded", side: "server", meaning: "The API is full for everyone. It does not count against your usage limit.", steps: ["Run /model and pick another model. Capacity is counted per model.", "Or wait a few minutes and type try again.", CHECK_STATUS] },
  { test: /stream idle timeout|response stopped arriving|mid-response|may be incomplete|partial response/, name: "The answer was cut off", side: "network", meaning: "The answer started, then the connection went silent or broke, or the server had an error. What Claude finished is kept.", steps: ["Type continue.", "Run claude update. Newer versions retry more of these cases and word the message differently.", "If it happens on long tasks, ask for the work in smaller steps.", "Behind a proxy, VPN or gateway, test once without it."] },
  { test: /tool use concurrency|orphaned tool_result|duplicate tool_use|tool_use_id|tool_use ids|thinking blocks/, name: "400: broken conversation history", side: "you", meaning: "The saved conversation no longer has the order the API expects. Sending again gives the same error.", steps: ["Run /rewind, or press Esc twice, and go back to a point before the error.", "Run claude update if it returns.", "If /rewind does not help, start fresh with /clear."] },
  { test: /organization has been disabled|disabled organization/, name: "400: organization disabled", side: "you", meaning: "The login or API key belongs to an organization that is switched off. Often it is an old key in your shell.", steps: ["Run /status to see which login is used.", "Run unset ANTHROPIC_API_KEY, then start claude again.", "Remove the key from ~/.zshrc, ~/.bashrc and any .env file."] },
  { test: /credit balance/, name: "Credit balance is too low", side: "you", meaning: "The API account has no prepaid credit left.", steps: ["On a Pro or Max plan, run /status. A leftover ANTHROPIC_API_KEY may be used in place of your plan.", "With an API key on purpose, add credit in the Claude Console."] },
  { test: /content filtering/, name: "Output blocked by content filtering", side: "server", meaning: "The API stopped the answer while Claude was writing it.", steps: ["Word the last message differently.", "Or press Esc twice and go back to before that turn."] },
  { test: /prompt is too long|context limit/, name: "Prompt is too long", side: "you", meaning: "The conversation and its files no longer fit into the model's context.", steps: ["Run /compact to shorten the conversation.", "Or run /clear to start a new one."] },
  { test: /request too large|\b413\b|32 ?mb/, name: "Request too large", side: "you", meaning: "The request is over 32 MB, mostly because of images or pasted content.", steps: ["Run /compact, which drops old images.", "Give Claude the path of a large file instead of pasting it."] },
  { test: /image was too large|image dimensions|image in the conversation|resize image/, name: "Image problem", side: "you", meaning: "An image is too big or cannot be read.", steps: ["Press Esc twice, then send a smaller PNG or JPEG.", "Run /compact if there are many images in the conversation."] },
  { test: /selected model|model not found|model_not_found/, name: "Model not available", side: "you", meaning: "The model name is wrong, or your account cannot use it.", steps: ["Run /model and pick one from the list.", "In scripts, use a short name such as --model sonnet."] },
  { test: /spend limit|session limit|weekly limit|opus limit|sonnet limit|usage limit/, name: "Usage limit", side: "you", meaning: "Your plan's usage is used up for now. This is not a fault.", steps: ["Look at the reset time with /usage."], link: ["What each limit message means", "./claude-code-auto-resume-after-limit"] },
  { test: /temporarily limiting requests/, name: "Short server throttle", side: "server", meaning: "This is not your plan limit. Claude Code has already retried it.", steps: [TRY_AGAIN, CHECK_STATUS] },
  { test: /\b429\b|rate.?limit/, name: "429 Rate limit", side: "you", meaning: "Too many requests for this login, API key or gateway in a short time.", steps: ["Run /status. A leftover ANTHROPIC_API_KEY may be used in place of your plan.", "Run fewer agents at once, or pick a smaller model with /model.", "Then wait a minute and type try again."], link: ["If you see a reset time, read this", "./claude-code-auto-resume-after-limit"] },
  { test: /invalid api key|x-api-key/, name: "401: invalid API key", side: "you", meaning: "The API key is wrong, deleted or copied with a mistake.", steps: ["Run env | grep ANTHROPIC to see whether a key is set.", "On a plan, run unset ANTHROPIC_API_KEY and then /login.", "With an API key on purpose, make a new one in the Claude Console."] },
  { test: /\b403\b|request not allowed|permission_error/, name: "403: not allowed", side: "you", meaning: "The login works, but it may not do this. A VPN, a company rule or the account can be the reason.", steps: ["Run /status and check that it is the right account.", "Try once without VPN or proxy.", "On a company plan, ask your admin."] },
  { test: /\b401\b|\/login|login expired|not logged in|session token|oauth|authentication_error|authenticate/, name: "401: login not accepted", side: "you", meaning: "Your login has expired or was withdrawn.", steps: ["Run /login and sign in again.", "If it comes straight back, run /status. When it shows an API key, /login does not replace that key: unset ANTHROPIC_API_KEY.", "On a server, claude setup-token makes a longer-lasting token."] },
  { test: /econnrefused|connectionrefused|connection refused|enotfound|can't reach|unable to connect|connection error|connection dropped|econnreset|no internet route|ehostunreach|err_proxy|socket is closed|failedtoopensocket|fetch failed/, name: "Connection error", side: "network", meaning: "Your computer did not reach the API, or the connection was dropped on the way.", steps: ["Run curl -I https://api.anthropic.com in the same terminal. No answer means network, DNS, VPN or firewall.", "If curl answers, run echo $ANTHROPIC_BASE_URL. An old address there sends Claude Code to the wrong place.", "On a company network, set HTTPS_PROXY before you start claude."] },
  { test: /certificate|\bssl\b|\btls\b/, name: "Certificate error", side: "network", meaning: "Something between you and the API, often a company proxy, shows its own certificate.", steps: ["Ask IT for the company's root certificate file.", "Set NODE_EXTRA_CA_CERTS to its path and start claude again."] },
  { test: /timed out|timeout|no response from api|\b408\b|\b504\b/, name: "Request timed out", side: "network", meaning: "No answer came in time.", steps: ["Type try again.", "If it keeps happening, test without VPN or proxy.", CHECK_STATUS] },
  { test: /empty or malformed response/, name: "Something else answered", side: "network", meaning: "A proxy, gateway or Wi-Fi sign-in page answered in place of the API.", steps: ["On hotel or guest Wi-Fi, open a browser and sign in to the network.", "Behind a gateway, read the Response: part of the message. It names what answered."] },
  { test: /\b500\b|\b502\b|\b503\b|internal server error|bad gateway|service unavailable|api_error/, name: "500: server error", side: "server", meaning: "Something failed on the API's side. Your prompt, settings and account are not the cause.", steps: [TRY_AGAIN, CHECK_STATUS, "If nothing is reported and it stays, send the details with /feedback."] },
  { test: /\b400\b|invalid_request/, name: "400: request not accepted", side: "you", meaning: "The API does not accept the request as it is. The words after 400 say why.", steps: ["Press Esc twice, or run /rewind, and go back to before the error.", "Run claude update.", "If a gateway or another provider is set, test without it."] },
];

export function explainApiError(message: string): ApiErrorEntry | null {
  const text = message.toLowerCase().replace(/[’‘]/g, "'");
  return API_ERRORS.find((e) => e.test.test(text)) ?? null;
}
