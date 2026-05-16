# Contributing to x402-mcp-server

Thank you for your interest in contributing! This project is a community MCP server template for paid AI tools on Stellar.

## How to Contribute

1. **Fork** the repository
2. **Create a branch**: `git checkout -b feature/my-feature`
3. **Make changes** — keep commits atomic and descriptive
4. **Run tests**: `npm test`
5. **Open a Pull Request** — describe what you changed and why

## What We're Looking For

- New example paid tools in `src/tools/`
- Improved x402 payment verification logic
- Better error messages and developer experience
- Tests for existing utilities
- Documentation improvements

## Code Style

- TypeScript strict mode — no `any` without a comment
- Errors are typed, not swallowed
- Keep `definePaidTool()` the primary abstraction — don't make it harder to use

## Questions?

Open a GitHub Discussion or an Issue.
