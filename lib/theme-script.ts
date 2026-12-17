/** localStorage key holding the visitor's own choice, "light" or "dark". */
export const themeStorageKey = "teosit-theme"

/**
 * Runs in <head> before the first paint: the saved choice, otherwise what the
 * device prefers. Stays in step with the device until the visitor chooses.
 */
export const themeScript = `(function(){var m=matchMedia("(prefers-color-scheme: light)");function set(){var t;try{t=localStorage.getItem(${JSON.stringify(themeStorageKey)})}catch(e){}document.documentElement.dataset.theme=t==="light"||t==="dark"?t:m.matches?"light":"dark"}set();m.addEventListener("change",set)})()`
