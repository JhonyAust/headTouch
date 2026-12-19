import { lazy } from "react";

const RELOADED = "ht:reloaded";

/**
 * React.lazy with two additions: `preload()`, and recovery after a release. An open tab may ask for
 * a file that the new version replaced; reloading once fetches the current files.
 */
export function lazyPage(load) {
  const loadSafely = () =>
    load().then(
      (module) => {
        sessionStorage.removeItem(RELOADED);
        return module;
      },
      (error) => {
        if (sessionStorage.getItem(RELOADED)) throw error;
        sessionStorage.setItem(RELOADED, "1");
        window.location.reload();
        return new Promise(() => {}); // the page is about to be replaced
      }
    );
  const Page = lazy(loadSafely);
  Page.preload = () => load().catch(() => {});
  return Page;
}

export const whenIdle = (task) =>
  "requestIdleCallback" in window ? window.requestIdleCallback(task, { timeout: 4000 }) : setTimeout(task, 2000);
