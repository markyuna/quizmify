import { ImageResponse } from "next/og";

/** The size every app expects of a large link preview. */
export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };

type ShareImageProps = {
  /** Small line above the headline. */
  overline?: string;
  headline: string;
  /** Large figure on the right, with a caption under it. */
  score?: { value: string; caption: string };
};

function clip(text: string, max: number): string {
  const characters = [...text];
  return characters.length > max ? `${characters.slice(0, max - 1).join("").trimEnd()}…` : text;
}

/** Preview image shown when a link is pasted in a chat or a social network. */
export function renderShareImage({ overline, headline, score }: ShareImageProps, maxAgeSeconds: number): ImageResponse {
  const title = clip(headline, 80);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "#ffffff",
          // Flat colours: a gradient makes the PNG several times heavier, and
          // chat apps skip images that are slow to arrive.
          backgroundColor: "#5b21b6",
          borderBottom: "24px solid #22d3ee",
        }}
      >
        <div style={{ display: "flex", fontSize: 40, letterSpacing: -1 }}>Quizmify</div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 48 }}>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            {overline && <div style={{ display: "flex", fontSize: 40, marginBottom: 20 }}>{clip(overline, 60)}</div>}
            <div
              style={{
                display: "flex",
                fontSize: title.length > 40 ? 60 : title.length > 20 ? 76 : 92,
                lineHeight: 1.1,
                letterSpacing: -2,
                wordBreak: "break-word",
              }}
            >
              {title}
            </div>
          </div>
          {score && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "36px 48px",
                borderRadius: 40,
                backgroundColor: "rgba(0, 0, 0, 0.3)",
              }}
            >
              <div style={{ display: "flex", fontSize: 104, lineHeight: 1 }}>{score.value}</div>
              <div style={{ display: "flex", fontSize: 30, marginTop: 16 }}>{score.caption}</div>
            </div>
          )}
        </div>

        <div style={{ display: "flex", fontSize: 32 }}>quizmify.com</div>
      </div>
    ),
    // ImageResponse's default is to be cached for a year.
    { ...SHARE_IMAGE_SIZE, headers: { "Cache-Control": `public, max-age=${maxAgeSeconds}, s-maxage=${maxAgeSeconds}` } }
  );
}
