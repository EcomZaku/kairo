# Kairo

**A private, automatic work journal for Mac and Windows.**

Kairo watches which window is in front and turns your day into a timeline of what you actually did.
No timers, no notes, no account. Everything stays on your computer.

![The Kairo timeline: a day as a calendar of work cards, with one card opened](docs/images/timeline.jpg)

## Install

**macOS** — paste into Terminal:

```bash
curl -fsSL https://raw.githubusercontent.com/EcomZaku/kairo/main/install.sh | bash
```

**Windows** — paste into PowerShell:

```powershell
irm https://raw.githubusercontent.com/EcomZaku/kairo/main/install.ps1 | iex
```

No admin password. Run the same line again to update; your data is kept.
Other ways to install, the two macOS permission switches, and uninstalling are in [docs/install.md](docs/install.md).

## What you get

| Screen | What it shows |
| --- | --- |
| **Timeline** | Your day as a calendar. One card per block of work, placed at its time and coloured by category. Open a card to see what was inside it. |
| **Daily** | The shape of your day in 15-minute squares, a ready-to-paste standup, the day summary and your focus targets. |
| **Weekly** | The last 7 days: a focus and distraction heat map, where each day's hours went, and your most used apps per category. |
| **Chat** | Ask about your day: "where did my afternoon go?" |

Any day or week exports to Markdown in one click.

![The Kairo weekly review: totals, a focus and distraction heat map, time by category and most used apps](docs/images/weekly.jpg)

## Optional AI

Kairo works fully with the AI **off**: rules and your own labels sort the day, and nothing leaves your computer.

Turn it on and Kairo uses Claude Haiku on **your own Claude plan** (through Claude Code) to give each card a title that
says what you were doing, write the day summary and standup, and answer the chat. There is no Kairo account, key or
server. You pick how much it does: Off, Low, Medium or High.

Levels, costs and exactly what is sent: [docs/ai-and-privacy.md](docs/ai-and-privacy.md).

## Privacy

- **Local by default.** Your data lives in `~/.kairo`. The app only listens on your own computer.
- **Private apps stay private.** Password managers and banking are never sent anywhere or screenshotted. Add your own.
- **Screenshots are off** until you turn them on. They are deleted after 7 days, and none are taken while you're
  away, on the lock screen, or when a private window is in front.

## More

- [Install, update and uninstall](docs/install.md)
- [AI levels and privacy](docs/ai-and-privacy.md)
- [Several devices in one timeline](docs/several-devices.md)
- [Troubleshooting](docs/troubleshooting.md)
- [For developers](docs/development.md)

## Credits

Kairo is built from [trench-flow](https://github.com/closedtab/trench-flow) (MIT) and is a remake of the idea behind
[Dayflow](https://github.com/JerryZLiu/Dayflow). It is not affiliated with either, and uses no Dayflow code.
It reads window activity through [ActivityWatch](https://activitywatch.net).

## License

MIT. See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
