# sachinselvaraju.tech

Personal site and blog. GitHub Pages builds it with Jekyll on every push to `main`.

## Add a post from a reel or Short

Open this repo in Claude Code and paste the link, with the caption or script:

> make a post from this reel: https://www.instagram.com/reel/CODE/ — caption: ...

Claude follows `.claude/skills/new-post/SKILL.md`, writes `_posts/YYYY-MM-DD-slug.md`,
runs the checker and commits. To check posts yourself:

```bash
python3 scripts/check_posts.py
```

## Where things live

| Change | File |
| --- | --- |
| Projects and their order (first one is featured) | `_data/projects.yml` |
| Handles (Instagram, YouTube, GitHub, LinkedIn) | `social:` in `_config.yml` |
| Comments | `giscus:` in `_config.yml` |
| Visit and download counts | `goatcounter:` in `_config.yml` |
| Home page sections | `index.html` |
| Resume | `resume.pdf` |

## Preview locally

```bash
docker run --rm -p 4000:4000 -v "$PWD":/srv/jekyll jekyll/jekyll:pages jekyll serve
```

## Visit and download counts

[GoatCounter](https://www.goatcounter.com/) counts page views, where visitors came
from, and clicks. It sets no cookies, so the site needs no consent banner. It stays
off until `goatcounter:` in `_config.yml` holds your site code.

- **Page views** for every page, home included.
- **Platform**: add `?ref=` to every link you share, and the Campaigns panel shows it.

  | Shared on | Link |
  | --- | --- |
  | Instagram (bio, comments, stories) | `https://sachinselvaraju.tech/blog/<slug>/?ref=ig` |
  | X | `https://sachinselvaraju.tech/blog/<slug>/?ref=x` |
  | YouTube (description, pinned comment) | `https://sachinselvaraju.tech/blog/<slug>/?ref=yt` |
  | LinkedIn | `https://sachinselvaraju.tech/blog/<slug>/?ref=li` |

- **Downloads**: every click on a PDF (notes, resume) counts as an event named
  `download-<file>.pdf`, with the visitor's platform as its referrer.
- **Outbound clicks**: links to other sites count as `click-<site>`, e.g. `click-github.com`.

The counting code is `assets/js/stats.js` and `_includes/analytics.html`.
