# For developers

```
bun install
bun run dev        # server on :7766 with reload, page on :7767
bun run test       # tests (the AI is always mocked; nothing calls Claude)
bun run typecheck
bun run build      # the page into dist/, served by `bun start`
```

`server/` is the Bun + Hono server (`server/day/` is the tracker: ActivityWatch reader, rules, cards, AI calls,
screenshots, nudges); `board/` is the React page. `bun run add-matcher` installs the optional local look-alike matcher.

## How it compares to Dayflow

kairo is a remake of the idea behind [Dayflow](https://github.com/JerryZLiu/Dayflow), the lovely private work journal for Mac.
It is **not affiliated with Dayflow, and no Dayflow code is used**; it was written separately on top of ActivityWatch.

| | Dayflow | kairo |
| --- | --- | --- |
| Platforms | macOS | Windows and macOS |
| What it reads | Screen recordings, analysed by an AI | Window titles and websites from ActivityWatch; screenshots optional |
| Without AI | Needs an AI provider (cloud or local model) | Works fully at Off: rules, your labels, a local look-alike matcher |
| AI | Your choice of provider | Claude Haiku on your own Claude plan, with an automatic stop near the weekly cap |
| Several computers | One Mac | Any number of devices through ActivityWatch sources (see below) |
| Timeline, standup, chat, weekly review, Markdown export | Yes | Yes |
