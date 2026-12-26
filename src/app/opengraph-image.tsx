import { renderShareImage, SHARE_IMAGE_SIZE } from "@/lib/shareImage";

export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";
export const alt = "Quizmify";

/** Preview of every page without its own. No text to translate: apps fetch it with no language. */
export default function Image() {
  return renderShareImage({ headline: "Quiz · Trivia · Puzzle" }, 60 * 60 * 24);
}
