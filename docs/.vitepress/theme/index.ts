import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import Landing from "./components/Landing.vue";
import Faq from "./components/Faq.vue";
import ApiError from "./components/ApiError.vue";
import LimitMessage from "./components/LimitMessage.vue";
import NewLine from "./components/NewLine.vue";
import LsLines from "./components/LsLines.vue";
import SshConfig from "./components/SshConfig.vue";
import SshPort from "./components/SshPort.vue";
import SshForward from "./components/SshForward.vue";
import SshLog from "./components/SshLog.vue";
import SkillCheck from "./components/SkillCheck.vue";
import Desinstalar from "./components/Desinstalar.vue";
import StatusLine from "./components/StatusLine.vue";
import ExitMessage from "./components/ExitMessage.vue";
import NotifyBuilder from "./components/NotifyBuilder.vue";
import SetupCommand from "./components/SetupCommand.vue";
import RemoteWays from "./components/RemoteWays.vue";
import NtfyBuilder from "./components/NtfyBuilder.vue";
import "./style.css";
import "./landing.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("Landing", Landing);
    app.component("Faq", Faq);
    app.component("ApiError", ApiError);
    app.component("LimitMessage", LimitMessage);
    app.component("NewLine", NewLine);
    app.component("LsLines", LsLines);
    app.component("SshConfig", SshConfig);
    app.component("SshForward", SshForward);
    app.component("SshLog", SshLog);
    app.component("SshPort", SshPort);
    app.component("SkillCheck", SkillCheck);
    app.component("Desinstalar", Desinstalar);
    app.component("StatusLine", StatusLine);
    app.component("ExitMessage", ExitMessage);
    app.component("NotifyBuilder", NotifyBuilder);
    app.component("SetupCommand", SetupCommand);
    app.component("RemoteWays", RemoteWays);
    app.component("NtfyBuilder", NtfyBuilder);
  },
} satisfies Theme;
