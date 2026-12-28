/** Blog posts and the phone page: no page with the same path exists in the other locales. */
export const isEnglishOnly = (relativePath: string) => /^([a-z]{2}\/)?blog\//.test(relativePath) || relativePath === "claude-code-on-your-phone.md";
