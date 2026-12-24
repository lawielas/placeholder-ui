export const THEME_KEY = "pui:theme";

/**
 * Runs in <head> before the first paint, so a dark page never flashes white.
 * Follows the system unless someone chose a theme. Studio previews (/preview)
 * show components on their own canvas, so they stay out of it.
 */
export const themeScript = `(function(){try{if(location.pathname.indexOf("/preview/")===0)return;var t=localStorage.getItem(${JSON.stringify(
  THEME_KEY,
)});if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}})()`;
