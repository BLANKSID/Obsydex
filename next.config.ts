import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ["three"],
  // Pin tracing root so Next doesn't pick up a stray lockfile in C:\Users\siddh
  outputFileTracingRoot: path.join(import.meta.dirname ?? process.cwd()),

  /**
   * Webpack watch tuning - keep dev rebuilds from getting into a
   * feedback loop with sibling tools that write to the project folder.
   *
   *   The Playwright MCP, in particular, streams browser console
   *   messages and DOM snapshots into `.playwright-mcp/` while a
   *   browser session is active. Each write trips webpack's file
   *   watcher → HMR fires → the browser logs the Fast Refresh event →
   *   that log is captured by the MCP and written back to disk →
   *   webpack sees the write → another HMR cycle. The loader appears
   *   to "keep running again and again" because every Fast Refresh
   *   remounts it, restarting its 3-second cycle, and the loop never
   *   terminates on its own.
   *
   *   OneDrive sync (this project lives inside `OneDrive\Desktop`) can
   *   produce the same pattern when it touches files for cloud
   *   reconciliation, so we also ignore `.next`, `node_modules`,
   *   `.git`, and `public` to keep webpack from being woken up by
   *   anything that isn't authored source code.
   *
   *   `aggregateTimeout: 800` collapses bursts of file events into a
   *   single rebuild - e.g. a save in the editor plus an immediate
   *   OneDrive touch on the same file produce one compile, not two.
   *
   *   `poll: false` keeps us on native fs events (chokidar's Windows
   *   default), which respect mtime more reliably than polling and
   *   don't waste CPU.
   *
   * If the loop returns despite this, additional culprits to consider:
   *   • Background tools writing into the project (linters, formatters,
   *     test runners with --watch).
   *   • OneDrive - pause sync for this folder while developing.
   */
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        ...config.watchOptions,
        poll: false,
        aggregateTimeout: 800,
        ignored: [
          "**/.next/**",
          "**/node_modules/**",
          "**/.git/**",
          "**/public/**",
          // Playwright MCP writes console logs + page snapshots here
          // continuously while a browser session is active - see the
          // big comment above. Must be ignored or HMR will not settle.
          "**/.playwright-mcp/**",
          // Misc dev caches/artifacts.
          "**/.turbo/**",
          "**/.vercel/**",
        ],
      };
    }
    return config;
  },
};

export default nextConfig;
