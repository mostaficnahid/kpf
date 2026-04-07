/**
 * Vercel Serverless Function — wraps the Express app.
 *
 * Vercel's @vercel/node runtime compiles this TypeScript file and bundles
 * all imported workspace packages (resolved via pnpm symlinks + nft tracing).
 *
 * Vercel routes `/api/*` here (see vercel.json rewrites).
 * The function receives the ORIGINAL request URL, so Express routing works as-is.
 */
import app from "../artifacts/api-server/src/app";

export default app;
