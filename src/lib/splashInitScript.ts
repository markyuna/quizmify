/**
 * Blocking script rendered by the root layout, like getThemeInitScript: it
 * turns the loading splash on (`data-splash` on <html>) before the first
 * paint, so the page never shows underneath first.
 *
 * Phones and tablets only, and once per session (each launch of the installed
 * app is a new one). iPadOS calls itself a Mac, hence the touch points check.
 * Without JavaScript or storage there is no splash.
 */
export function getSplashInitScript(): string {
  return `(function(){try{var u=navigator.userAgent;if(!(/Android|iPhone|iPad|iPod|Mobi/i.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)))return;if(sessionStorage.getItem("quizmify_splash"))return;sessionStorage.setItem("quizmify_splash","1");document.documentElement.setAttribute("data-splash","");}catch(e){}})();`;
}
