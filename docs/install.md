# Installing Kairo

All three ways install the same thing, need no admin password, and can be run again later to update (your data is kept).

## One line

**macOS** — open **Terminal** (Spotlight → type "Terminal") and paste:

```bash
curl -fsSL https://raw.githubusercontent.com/EcomZaku/kairo/main/install.sh | bash
```

**Windows 10/11** — open **PowerShell** (Start menu → type "PowerShell") and paste:

```powershell
irm https://raw.githubusercontent.com/EcomZaku/kairo/main/install.ps1 | iex
```

The installer gets what is missing (Bun, ActivityWatch, and on Windows ffmpeg for the optional screenshots),
downloads Kairo, sets it to start hidden when you log in, adds a **kairo** shortcut (Start menu and desktop on
Windows, `~/Applications` on macOS) and opens it.

### On macOS, two switches are yours to turn on

The installer opens the right screen; macOS doesn't let a script flip them.

1. *System Settings → Privacy & Security → Accessibility*: switch on **ActivityWatch**. Without it, ActivityWatch
   can't see window titles.
2. *System Settings → Privacy & Security → Screen Recording*: only if you turn on screenshots in Kairo. Add
   **bun** (the installer prints where it is) and switch it on.

## Ask your AI assistant

If you use an AI coding assistant on your computer (Claude Code, Codex, Cursor or similar), paste this to it:

> Install Kairo from https://github.com/EcomZaku/kairo and set it up for me

It will follow [AGENTS.md](../AGENTS.md), which has the exact steps, and walk you through the few clicks only you can do.

## By hand

1. Install [Bun](https://bun.sh) and [ActivityWatch](https://activitywatch.net/downloads/) (start ActivityWatch and
   let it start at login). On Windows, install [ffmpeg](https://ffmpeg.org/download.html) if you want screenshots.
2. Download this repository ([zip](https://github.com/EcomZaku/kairo/archive/refs/heads/main.zip)) and unzip it.
3. In that folder run:
   ```
   bun install
   bun run build
   bun start
   ```
4. Open http://127.0.0.1:7766 if a window didn't open by itself.

## After installing (optional)

- **Websites:** install the ActivityWatch browser extension
  [aw-watcher-web](https://github.com/ActivityWatch/aw-watcher-web#installation) (Chrome, Edge, Firefox) so kairo
  knows which site a browser tab is on, not only its title.
- **AI:** install [Claude Code](https://docs.anthropic.com/en/docs/claude-code) and sign in once:
  - Windows: `irm https://claude.ai/install.ps1 | iex`, then run `claude`
  - macOS: `curl -fsSL https://claude.ai/install.sh | bash`, then run `claude`

  Then pick an AI level in kairo's **Settings**. Without Claude Code it starts on **Off** by itself; the app works fully.

## Update and uninstall

**Update:** run the install line again. Your settings and history are kept.

**Uninstall:**

- macOS: `curl -fsSL https://raw.githubusercontent.com/EcomZaku/kairo/main/uninstall.sh | bash`
- Windows: `irm https://raw.githubusercontent.com/EcomZaku/kairo/main/uninstall.ps1 | iex`

This stops Kairo, removes its shortcuts, its start-at-login entry and its app folder, and **asks** before it
deletes your data. ActivityWatch, Bun and ffmpeg stay installed (remove them like any other app if you want).
