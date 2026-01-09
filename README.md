# Pullee

A simple, powerful CLI tool to keep your git branches automatically up to date.

## Features

- **Auto-sync branches** - Keep your main branch updated from dev automatically
- **Conflict detection** - Only pulls when safe (fast-forward merges)
- **OS notifications** - Get notified when branches update or conflicts arise
- **Statistics** - Track pull history, success rates, and more
- **Simple CLI** - Easy commands, clear output

## Installation

```bash
npm install -g pullee
```

## Usage

### Watch a branch (continuous monitoring)

Keep `main` updated from `dev`, checking every 5 minutes:

```bash
pullee watch main dev
```

Custom interval (check every 10 minutes):

```bash
pullee watch main dev --interval 10
```

### One-time sync

Pull once and exit:

```bash
pullee sync main dev
```

### View statistics

See pull counts, success rates, and timing:

```bash
pullee status
```

### View history

Show recent pull events:

```bash
pullee history
```

Show history for a specific branch:

```bash
pullee history main
```

Limit results:

```bash
pullee history --limit 10
```

## How it works

1. **Safe merging** - Pullee only performs fast-forward merges by default, ensuring no conflicts
2. **Background checking** - Periodically fetches and checks if source branch has new commits
3. **Smart notifications** - Get OS-level notifications for successful pulls or conflicts
4. **Complete logging** - Every pull attempt is logged with timestamps and details

## Example workflow

```bash
# Start watching main to stay updated with dev
pullee watch main dev

# Output:
# Watching main <- dev (checking every 5 min)
# Press Ctrl+C to stop
#
# [INFO] Checking main <- dev...
# [INFO] Pulling 3 commits...
# [SUCCESS] main pulled 3 commits from dev
#
# [12:05:00] Checking...
# [INFO] Already up to date
```

## Requirements

- Node.js >= 14.0.0
- Git repository
- Clean working directory (no uncommitted changes)

## Architecture

Pullee uses a clean, maintainable architecture:

```
src/
├── managers/          # Focused, single-responsibility managers
│   ├── GitManager.ts           # Git operations
│   ├── ConfigManager.ts        # Data persistence
│   ├── NotificationManager.ts  # User notifications
│   └── LogManager.ts           # Event logging
├── services/          # Business logic orchestration
│   └── WatchService.ts         # Sync and watch logic
├── commands/          # CLI command handlers
│   ├── watch.ts
│   ├── sync.ts
│   ├── status.ts
│   └── history.ts
└── types/             # TypeScript definitions
    └── index.ts
```

## License

MIT
