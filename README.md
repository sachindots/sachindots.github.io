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
| Home page sections | `index.html` |
| Resume | `resume.pdf` |

## Preview locally

```bash
docker run --rm -p 4000:4000 -v "$PWD":/srv/jekyll jekyll/jekyll:pages jekyll serve
```
