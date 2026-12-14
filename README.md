# Claude mods – small add-ons for Claude Code

A marketplace of Claude Code mods by David Ryan. It holds one mod so far.

## context-meter

![The context-meter band above the Claude Code prompt](context-meter/docs/band.png)

context-meter puts one line above the prompt:

- **context** – the tokens in the conversation now, and the limit. The limit
  is the point where Claude Code compacts the conversation, where your setup
  has one. Otherwise it is the model's full context window.
- **cache expiry** – the minutes until the prompt cache expires. A message
  sent after that point costs more and takes longer, because Claude Code
  sends the whole conversation again uncached.

The line redraws every minute, so the count goes down while you are away.

### Install

```sh
claude plugin marketplace add davidryan59/claude-mods
claude plugin install context-meter@davidryan59-mods
```

Start a new session to see the band.

### Update

```sh
claude plugin marketplace update davidryan59-mods
claude plugin update context-meter@davidryan59-mods
```

### Remove

```sh
claude plugin uninstall context-meter@davidryan59-mods
```

### Limits in an editor

In the VS Code and Cursor extensions, only the band above the prompt can
draw. The editor adds the label "From the context-meter plugin", and a mod
cannot remove it.

## Development

See [docs/development.md](docs/development.md).

## Licence

MIT. See [LICENSE](LICENSE).
