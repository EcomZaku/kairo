# Troubleshooting

| Problem | What to try |
| --- | --- |
| The window doesn't open | Open http://127.0.0.1:7766 in your browser. If that doesn't load either, start kairo from its shortcut again. |
| Is it running? | Windows: `irm http://127.0.0.1:7766/api/health` — macOS: `curl http://127.0.0.1:7766/api/health`. It answers `{"ok":true,"app":"kairo",...}`. |
| The page shows "sample data" | kairo's server isn't answering; start it from its shortcut. The log is in `~/.kairo/logs/server.log`. |
| The day is empty / the device shows offline | ActivityWatch isn't running. Start it (Windows: Start menu → ActivityWatch; macOS: Applications → ActivityWatch). Check http://127.0.0.1:5600. |
| macOS: apps show but no window titles | Turn on Accessibility for ActivityWatch (System Settings → Privacy & Security → Accessibility), then restart ActivityWatch. |
| macOS: screenshots are only the desktop background | Turn on Screen Recording for `bun` (see Install), then restart kairo. |
| Windows: no screenshots | Check `ffmpeg -version` in PowerShell. Run the installer again, or set `FFMPEG_PATH` in a `.env` file in the app folder. |
| AI: "could not start Claude Code" | Install Claude Code and run `claude` once to sign in (see above), or set the AI level to Off. |
| AI: "skipped to save your Claude usage" | Your plan is at 93% of its weekly limit; the AI comes back after your weekly reset. |
| Port 7766 is taken | Put `KAIRO_PORT=7800` in a `.env` file in the app folder (Windows `%LOCALAPPDATA%\kairo\app`, macOS `~/.local/share/kairo/app`) and restart. |

More settings are in [.env.example](../.env.example).
