# launch-board · 发片排程台

[English](README.en.md)

一个给 Claude 用的 skill：跟 Claude 说一句话，就有一个可以拖拽的多平台发片排程台。适合同时经营 YouTube、TikTok、B站、抖音、视频号、小红书的创作者。

![排程台](docs/board.jpg)

（画面里的频道、视频和数字都是虚构的。）

## 能做什么

- **拖拽排程**：把还没排的视频拖到时段上，所有平台一次排好；已上传的也能拖去改期。
- **自动检查**：同平台撞片、平台的定时限制、同题材排太密、过了时效，都会当场提醒。
- **一张表管全部**：资料放在 `videos.csv`，Excel 也能改；网页是它的画面。
- **补发提醒**：哪支片在哪个平台还没发，一眼看到。
- **数据曲线**：各平台粉丝和播放数。
- **手机也能用**：手机版可以直接拖。

它**不会自动上传视频**。你排好之后，把清单贴给 Claude，由你自己或你另外装的上传工具去发布。

## 安装

**Claude Code，当成插件装：**

```
/plugin marketplace add quanxiaoquan06-alt/launch-board
/plugin install launch-board@launch-board
```

**或直接复制 skill：** 把 `skills/launch-board` 整个资料夹放进 `~/.claude/skills/`。

**Claude 网页版、桌面版：** 把 `skills/launch-board` 压缩成 zip，到设置里的 Skills 上传。

需要 Python 3.9 以上，不用另外装套件。

## 开始用

跟 Claude 说：

> 帮我做一个发片排程台，先放示范资料让我看看

> 帮我做一个发片排程台，我有 YouTube、抖音和小红书，北京时间，每天 12 点和 21 点发

不想通过 Claude，也可以自己跑：

```bash
python3 skills/launch-board/scripts/board.py init 我的排程台 --demo
```

然后打开 `我的排程台/site/index.html`。

## 存在哪里

| | 本机模式 | claude.ai |
|---|---|---|
| 怎么打开 | 直接开 `site/index.html` | Claude 帮你发布成网页 |
| 排程存在 | 这个浏览器 | 网页的资料库，手机电脑同步 |
| Claude 怎么知道你排了什么 | 你按「复制指令」贴给它 | 同样要贴；它也能读资料库来核对 |

放到 claude.ai 预设只有自己看得到。如果你把网页公开，表里的备注和数据别人也读得到。

## 更多画面

![平台数据](docs/stats.jpg)

<img src="docs/mobile.jpg" width="280" alt="手机版">

## 说明

- 平台的定时限制会变，预设值以各平台后台为准，可以在 `config.json` 改。
- 各平台名称和图标属于各自的公司，这里只用来标示平台，和这些公司没有关系。

## 作者

財富小全｜[YouTube 频道](https://www.youtube.com/channel/UCLO7VqYnwIb2cpkVEhaNaBQ)

## 授权

[MIT](LICENSE)
