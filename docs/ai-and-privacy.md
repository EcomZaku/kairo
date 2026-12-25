# AI levels and privacy

## AI levels

kairo uses Claude Haiku (the smallest, cheapest model) through the Claude Code command-line tool, on **your own
Claude plan** — there is no account, key or server of ours. You choose how much it does in **Settings → AI level**:

| Level | What it does | Rough use per day |
| --- | --- | --- |
| **Off** | No AI at all, free. Your rules, your own labels and the local look-alike matcher sort the day. No card titles, summary, chat or standup. | 0 |
| **Low** | Window titles only, no screenshots. Cards named every 2 hours. | ~10–20k Haiku tokens |
| **Medium** (default) | Screenshots only for blocks whose titles say too little. Cards named every hour. | ~25–40k Haiku tokens |
| **High** | Every block is read from 2–4 screenshots. Cards named every 30 minutes. | ~50–80k Haiku tokens |

At API prices that is roughly **$0.02–0.20 a day**; on a Claude subscription it comes out of your plan's usage.
kairo checks your weekly usage and **stops the AI by itself at 93%** of your weekly limit, so it never eats
the last of your plan (on macOS, where Claude Code keeps its login in the Keychain, this check can't run and the AI
simply carries on; set the level to Off or Low if that worries you). Screenshots are only sent when they are turned
on in Settings *and* the level is Medium or High.

The default is Medium, but if `claude` isn't installed nothing is sent and the AI parts just say they can't run;
choose **Off** to hide them.

## Privacy

- **Everything stays on your computer.** Your data lives in `~/.kairo` (on Windows
  `%USERPROFILE%\.kairo`): settings, day files, the labels you set, screenshots and logs. The app only listens
  on `127.0.0.1` and refuses requests from other websites.
- **What goes to Claude (only when the AI level isn't Off):** window titles, website names and times, and at
  Medium/High a few small screenshots (only when screenshots are on). Emails and long numbers in titles are masked
  first. Nothing else.
- **Private apps and titles:** in Settings you can list apps and title patterns that are never sent anywhere and
  never screenshotted (password managers and online banking are on the list from the start). Their time still counts,
  as "(private)".
- **Nothing is taken while you're away**, on the lock screen, or when a private window is in front.
- **Screenshots are off by default.** When on, they are kept for 7 days (you choose 1–60) and then deleted.
- The weekly usage check reads Claude Code's own login token from `~/.claude/.credentials.json` and sends it only
  to Anthropic's usage endpoint (`api.anthropic.com`). It is never stored or logged. `KAIRO_SKIP_USAGE=1` turns
  the check off.
- The optional local look-alike matcher downloads a small model (all-MiniLM-L6-v2, ~23 MB) from Hugging Face once;
  it then runs on your computer and sends nothing.
