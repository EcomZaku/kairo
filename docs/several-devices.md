# Several devices

Each computer runs its own ActivityWatch. kairo can read several of them and merge them into one day (never
counting the same minute twice). Add the other device to `sources` in `~/.kairo/config.json` and restart
kairo:

```json
"sources": [
  { "id": "desktop", "name": "Desktop", "kind": "desktop", "url": "http://127.0.0.1:5600" },
  { "id": "laptop", "name": "Laptop", "kind": "mac", "url": "http://<the laptop's private address>:5600" }
]
```

ActivityWatch only listens on its own computer by default; to reach it from another one, use a private network between
your devices (for example a VPN such as Tailscale or WireGuard, or an SSH tunnel). Don't open ActivityWatch's port to
the internet. Screenshots and nudges only ever come from the computer kairo runs on.
