# Agent Permissions & Execution Policy

## Autonomous Execution Rules
The agent has permission and is expected to proactively execute tools without asking for redundant confirmations:
- **Commands**: Allowed (`command(*)`) for building, testing, running scripts, git operations, and package management.
- **File System**: Allowed (`read_file(*)`, `write_file(*)`) for reading, creating, and modifying project files.
- **Network / Web**: Allowed (`read_url(*)`, `execute_url(*)`) for fetching documentation and web queries.
- **MCP Tools**: Allowed (`mcp(*)`) for all connected MCP servers.

## Prohibited Actions
- **Destructive Deletions**: Never execute destructive commands that target system root or user home directory (e.g., `rm -rf /`, `rm -rf ~`, or Windows equivalents like deleting `C:\` or system roots).
