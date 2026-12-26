import { reportError } from "@/lib/errors/report";

/**
 * Data for one dashboard block, or null when it can't be loaded: each block
 * hides itself instead of taking the whole page down with it. Resolve the
 * locale and other request data outside `load`, never inside.
 */
export async function loadSection<T>(scope: string, load: () => Promise<T>): Promise<T | null> {
  try {
    return await load();
  } catch (error) {
    reportError(`Dashboard ${scope}`, error);
    return null;
  }
}
