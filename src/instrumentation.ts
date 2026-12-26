import type { Instrumentation } from "next";

/** Errors no route caught: they'd otherwise only live in Vercel's 1-hour log. */
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  // The database client needs Node.js. No code here runs on the Edge runtime.
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { recordError } = await import("@/lib/errors/report");
  // The route's file path, never the URL: that one can hold ids.
  await recordError("server", `${request.method} ${context.routePath}`, error);
};
