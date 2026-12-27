/**
 * What scrolls the page. Normally the document; in the home-screen app on
 * iPhone and iPad, the element inside the app's frame (see PageScroller.tsx).
 */
export const PAGE_SCROLL_ATTRIBUTE = "data-page-scroll";

export function scrollsByItself(element: HTMLElement): boolean {
  return getComputedStyle(element).overflowY === "auto";
}

export function scrollPageBy(top: number): void {
  const element = document.querySelector<HTMLElement>(`[${PAGE_SCROLL_ATTRIBUTE}]`);
  if (element && scrollsByItself(element)) element.scrollBy({ top });
  else window.scrollBy({ top });
}
