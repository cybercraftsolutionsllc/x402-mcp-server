/**
 * x402-mcp-server — Entry Point
 *
 * Loads environment variables, then starts the MCP server
 * in the configured transport mode.
 */

import "dotenv/config";
import { startStdioServer } from "./server.js";
import { logger } from "./utils/logger.js";

async function main() {
  const transport = process.env.MCP_TRANSPORT ?? "stdio";

  if (transport === "stdio") {
    await startStdioServer();
  } else {
    logger.error(`Unknown MCP_TRANSPORT: ${transport}. Only 'stdio' supported currently.`);
    process.exit(1);
  }
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  logger.error("Fatal startup error", { error: message });
  process.exit(1);
});
