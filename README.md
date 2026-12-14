# Blade Runner 2019 for Herdr

A [Herdr](https://herdr.dev) layout after the LAPD consoles of *Blade Runner* (1982): a housing plate with an LAPD stamp and a folded-foil unicorn, and a Voight-Kampff readout when an agent needs you.

![Blade Runner 2019](preview.png)

## Install

Ask your Herdr agent to add it (it follows Herdr's own steps for shared layouts):

> add the layout herdr.dev/layouts/derekwyatt/herdr-bladerunner-2019

Or run the installer from a clone:

```sh
git clone https://github.com/derekwyatt/herdr-bladerunner-2019
herdr-bladerunner-2019/tools/install.sh            # Windows + WSL: --home /mnt/c/Users/<you>/.config/herdr-app
herdr-app do layout.switch '{"name":"BladeRunner-2019"}'
```

It copies the mods, theme, layout and keys into your Herdr home, backs up anything it replaces
to `~/.herdr-bladerunner-2019-backups/`, and never replaces a key you already use for something else.

## What's in it

Everything the layout needs is in this one folder: its own mods (`bladerunner-*` and a few
helpers) and the other people's mods it uses (see [NOTICE.md](NOTICE.md)). Nothing else to
install.

Optional parts, switched in **Settings > Look** while the layout is shown:

| Option | What it does |
|---|---|
| Markdown panel | `md-review` (included), or `markdown-panel` if you have that mod |
| Command palette | Herdr's palette, or `palette-nav` if you have that mod |
| Usage limits | the agents' usage limits in the status bar |
| Skills key | the SKILLS key and its panel |
| Timeline key | the TIMELINE key: your prompts beside the agent |
| Questions key | the QUESTIONS key and its window: the questions Claude Code asked in passing, kept until answered (needs its Claude Code hook: press Set up in the window) |
| Claude restart | a pill offering to restart Claude Code sessions after an update (nothing restarts until you click it) |

You can delete the usage-limits, skillsgate, over9k-prompts, timeline-toggle or link-router
mods if you don't want them; switch their keys off too. Keep `claude-restart` and `questions`: the layout
floats them, so switch them off instead.

## Using your own version of a mod

If you keep your own copy of one of the included mods, install with `--skip <mod>` (or
`--skip-file`) and the installer leaves yours alone.

## Screenshots

An agent waiting for you:

![An agent waiting for you](screenshots/needs-you.png)

The Markdown panel:

![The Markdown panel](screenshots/markdown.png)

The wake-up sequence, when the layout first shows:

![The wake-up sequence](screenshots/boot.png)

## Recipe

[RECIPE.md](RECIPE.md) describes the layout well enough for an agent to build it from scratch.

## Licence

MIT (see [LICENSE](LICENSE)), except the mods and fonts from other people listed in
[NOTICE.md](NOTICE.md), which keep their own licences.
