# launch-board

[中文](README.md)

A skill for Claude that builds a drag-and-drop publishing calendar for creators who post to several video platforms (YouTube, TikTok, Bilibili, Douyin, WeChat Channels, Xiaohongshu, or your own list). The interface is in Simplified Chinese.

![Launch board](docs/board.jpg)

(The channel, videos and numbers shown are fictional.)

## What it does

- Drag an unscheduled video onto a time slot to plan every platform at once, or drag an uploaded one to reschedule it.
- Warns about clashes, platform scheduling limits, crowded topics and missed deadlines.
- Keeps everything in one `videos.csv`; the page is a view of it.
- Shows which platforms each video is still missing from, plus follower and view curves.

It does **not** upload videos. You paste the plan to Claude, then publish by hand or with an upload tool of your own.

## Install

As a Claude Code plugin:

```
/plugin marketplace add quanxiaoquan06-alt/launch-board
/plugin install launch-board@launch-board
```

Or copy `skills/launch-board` into `~/.claude/skills/`. Python 3.9+ is required, with no extra packages.

## Use

Ask Claude: "Make me a launch board with demo data". Or run it yourself:

```bash
python3 skills/launch-board/scripts/board.py init my-board --demo
```

Then open `my-board/site/index.html`. Plans are saved in that browser. Claude can also publish the board on claude.ai, where it is private to you by default. If you make it public, others can read the notes and numbers in it too.

Platform names and logos belong to their owners and are used only to identify the platforms.

## Author

財富小全 | [YouTube channel](https://www.youtube.com/channel/UCLO7VqYnwIb2cpkVEhaNaBQ)

## License

[MIT](LICENSE)
