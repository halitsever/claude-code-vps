import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import Landing from "./components/Landing.vue";
import Faq from "./components/Faq.vue";
import ApiError from "./components/ApiError.vue";
import LimitMessage from "./components/LimitMessage.vue";
import "./style.css";
import "./landing.css";

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component("Landing", Landing);
    app.component("Faq", Faq);
    app.component("ApiError", ApiError);
    app.component("LimitMessage", LimitMessage);
  },
} satisfies Theme;
