# Publishing My Jazz Hands (GitHub Pages + jazz.shih.pw)

**What gets published:** `index.html` (Practice) and `melody/index.html` (Melody), two self-contained files built by `app/build.mjs`, + `CNAME` + `.nojekyll`.
The Melody page is published without any notes: `app/melody/local/` is git-ignored.
The chart photos are copyrighted book pages: `*.jpeg`, `*.jpg` and `app/dist/` are git-ignored on purpose, and the public build ships
**without** the photo. Your own copies with photo and tune are `app/dist/jazzhands.html` and `app/dist/melody.html` (local only). After changing code: `cd app && node build.mjs`
(needs `npm i -D esbuild` once), then commit `index.html` and `melody/index.html`.

## 1. Push to GitHub (Terminal on your Mac)

```bash
cd ~/Documents/GitHub/mjh
git init -b main
git add .
git status            # CHECK: no .jpeg/.jpg files and no app/dist/ in the list
git commit -m "My Jazz Hands: first version"
```

Then either (GitHub CLI installed and logged in):

```bash
gh repo create poshish/mjh --public --source=. --push
```

or create an empty public repo `mjh` at github.com/new (no README), then:

```bash
git remote add origin https://github.com/poshish/mjh.git
git push -u origin main
```

(Free GitHub Pages needs a **public** repo, so the code, docs and research notes become public too.)

## 2. Turn on Pages

Repo → Settings → Pages → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)` → Save.
Or with the CLI: `gh api -X POST repos/poshish/mjh/pages -f "source[branch]=main" -f "source[path]=/"`.
It appears at https://poshish.github.io/mjh/ after about a minute.

## 3. Namecheap DNS for jazz.shih.pw

Namecheap → Domain List → **shih.pw → Manage → Advanced DNS → Add New Record**:

| Type | Host | Value | TTL |
|---|---|---|---|
| CNAME Record | `jazz` | `poshish.github.io.` | Automatic |

- Nameservers must be *Namecheap BasicDNS* (Domain tab). If the domain uses other nameservers, add the record where DNS is hosted.
- Delete any existing A / URL-redirect / CNAME record for host `mjh` first (a host can't have both).
- Don't use the Namecheap "URL Redirect" record — it breaks HTTPS.
- Check propagation (minutes to a few hours): `dig jazz.shih.pw CNAME +short` → `poshish.github.io.`

## 4. Custom domain + HTTPS on GitHub

Repo → Settings → Pages → Custom domain: `jazz.shih.pw` → Save (the `CNAME` file in the repo already says the same).
Wait for "DNS check successful", then tick **Enforce HTTPS** (certificate can take up to ~an hour).
Optional hardening: GitHub account → Settings → Pages → *Add a domain* to verify `shih.pw` ownership (adds a TXT record) so nobody else can claim your subdomain.
