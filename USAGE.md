# Pullee Usage Guide

## Quick Start

### 1. Install globally

```bash
npm install -g pullee
```

### 2. Navigate to your git repository

```bash
cd /path/to/your/repo
```

### 3. Start watching

```bash
pullee watch main dev
```

This will:
- Check every 5 minutes if `dev` has new commits
- Automatically pull them into `main` if safe (no conflicts)
- Notify you via OS notifications when pulls happen
- Keep running until you press Ctrl+C

## Commands

### `pullee watch <target> <source>`

Continuously monitor and sync branches.

```bash
# Watch main from dev (default 5 min interval)
pullee watch main dev

# Custom interval (10 minutes)
pullee watch main dev --interval 10

# Watch staging from dev
pullee watch staging dev
```

**What it does:**
- Checks periodically if source branch has new commits
- Only pulls if it's a fast-forward merge (safe)
- Notifies you on success or conflicts
- Logs all attempts

**When to use:**
- You want a branch to always stay up to date
- You're working locally and want automatic syncing
- You want to avoid manually pulling repeatedly

### `pullee sync <target> <source>`

One-time sync attempt.

```bash
# Sync main from dev once
pullee sync main dev
```

**What it does:**
- Runs a single check and pull
- Exits immediately after
- Good for scripts or one-off updates

**When to use:**
- You just want to pull once
- You're scripting or automating
- You want to check if branches can merge

### `pullee status`

View statistics for all watched branches.

```bash
pullee status
```

**Shows:**
- Total pull attempts
- Success/failure counts
- Success rate percentage
- Last pull time
- Last error (if any)

### `pullee history [branch]`

View pull event history.

```bash
# All history
pullee history

# History for specific branch
pullee history main

# Limit results
pullee history --limit 10
pullee history main --limit 5
```

**Shows:**
- Recent pull events
- Success/failure status
- Number of commits pulled
- Error messages
- Timestamps

## Real-world Examples

### Example 1: Keep main in sync with dev

```bash
cd ~/projects/my-app
pullee watch main dev
```

Leave this running in a terminal. Whenever dev gets new commits, main will automatically update.

### Example 2: Pre-push validation

```bash
# Before pushing, sync and check
pullee sync main dev

# If successful (exit code 0), proceed
git push origin main
```

### Example 3: Check branch status

```bash
# See how many times branches have been synced
pullee status

# View recent pull history
pullee history main
```

### Example 4: Custom sync intervals

```bash
# Check more frequently (every 2 minutes)
pullee watch main dev --interval 2

# Check less frequently (every 30 minutes)
pullee watch main dev --interval 30
```

## How Conflict Detection Works

Pullee uses **safe, fast-forward merges only** by default.

### What gets pulled:
- ✅ Dev has new commits, main is behind → **SAFE TO PULL**

### What doesn't get pulled:
- ❌ Main has commits dev doesn't have → **CONFLICT** (you'll be notified)
- ❌ Both branches have diverged → **CONFLICT**
- ℹ️ Already up to date → **NO ACTION**

When conflicts are detected:
1. Pullee will **NOT** pull automatically
2. You'll get an OS notification with the error
3. The event is logged with failure reason
4. You need to manually resolve and merge

## Configuration & Logs

All data is stored in:
```
~/.config/pullee-nodejs/config.json
```

This includes:
- Watch configurations
- Pull event history
- Statistics

To clear all data:
```bash
rm -rf ~/.config/pullee-nodejs
```

## Tips & Best Practices

1. **Clean working directory** - Pullee requires no uncommitted changes
2. **Use for local development** - Great for keeping local branches in sync
3. **Monitor with status** - Check `pullee status` regularly to see success rates
4. **Review history** - Use `pullee history` to debug failed pulls
5. **Start with longer intervals** - Try 10-15 mins to avoid excessive checking

## Troubleshooting

### "Not a git repository"
- Make sure you're in a git repo directory
- Run `git status` to verify

### "Uncommitted changes"
- Commit or stash your changes first
- Pullee won't pull if working directory is dirty

### "Branch does not exist"
- Verify branch names with `git branch -a`
- Branches must exist locally

### Pulls keep failing
- Check `pullee history` for error details
- Likely conflicts between branches
- May need manual merge

## Advanced: Scripting

Use pullee in scripts:

```bash
#!/bin/bash

# Sync multiple branches
pullee sync main dev || echo "Main sync failed"
pullee sync staging dev || echo "Staging sync failed"

# Check exit codes
if pullee sync production staging; then
  echo "Production is up to date"
  ./deploy.sh
else
  echo "Production sync failed, aborting deploy"
  exit 1
fi
```

## What's Next?

Planned features:
- Web dashboard (`pullee view`)
- Background daemon mode
- Multiple simultaneous watches
- Conflict resolution helpers
- Remote branch support
