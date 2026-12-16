export type Theme = "dark" | "light";

export const themeStorageKey = "theme";

// Runs synchronously in <head> before first paint (see layout.tsx). A saved
// choice wins; otherwise the system preference decides. Dark is the server
// default, so a failure here leaves the site in dark mode.
export const themeScript = `(function(){try{var t=localStorage.getItem("${themeStorageKey}");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark"}document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
