# E2AI Lab website

Static site for the Environment & Energy AI (E2AI) Lab, Korea University. No build step: GitHub Pages serves these files as they are.

## Update content
Everything that changes (members, alumni, papers, patents, news, gallery) lives in `assets/data.js`.
Edit a line there, commit, and the site updates in about a minute.

- New paper: add a row at the top of `PUBS`: `[number, year, "Journal vol, page", "Authors", "Title"]`. Use year `0` for under review.
- New member: add `["phd", "Name", "Research interests"]` to `MEMBERS` (groups: postdoc, phd, ms, ug).
- News: add `["2026-12", "Award", "한국어 제목", "English headline"]` at the top of `NEWS`.
- Gallery photo: put the image in `assets/gallery/` and add its path as the third item of a `GALLERY` row.

## Publish on GitHub Pages
1. Create a repository and push these files to `main`.
2. Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. The site appears at `https://<account>.github.io/<repo>/`.
