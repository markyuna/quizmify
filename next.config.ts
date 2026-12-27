import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // pdfkit reads its bundled AFM font metrics via fs.readFileSync relative
  // to its own __dirname; letting Next.js bundle it into the Server
  // Components graph rewrites that path and breaks the lookup. Opting it
  // out keeps it as a native `require`, which traces correctly under
  // Vercel's own build output tracing.
  serverExternalPackages: ["pdfkit"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "oaidalleapiprodscus.blob.core.windows.net",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "etiohbxjwzclursixjze.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
  },
  async headers() {
    return [
      {
        // Web Push service worker (src/lib/push.ts): never cached, so a
        // fix to it reaches every device on its next check.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        // Vercel's own address of the site, which search engines had listed
        // instead of quizmify.com. API routes stay reachable on both.
        source: "/:path((?!api/|_next/|sw\\.js).*)",
        has: [{ type: "host", value: "quizmify-two.vercel.app" }],
        destination: "https://www.quizmify.com/:path",
        permanent: true,
      },
      {
        source: "/play/kahoot/:gameId",
        destination: "/play/party/:gameId",
        permanent: true,
      },
      {
        source: "/quiz/categoria/football",
        destination: "/quiz/categoria/sports",
        permanent: true,
      },
      {
        source: "/games",
        has: [{ type: "query", key: "game", value: "personality-test" }],
        destination: "/quel-animal-es-tu",
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);