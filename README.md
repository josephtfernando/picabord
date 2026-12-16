# it.picabord.com

The Picabord website. A static [Astro](https://astro.build) site with no backend, no database and no runtime API calls.

- Live URL: <https://it.picabord.com>
- Repository: <https://github.com/josephtfernando/picabord>

## For an agent: how to host this on a board

The site builds to plain static files in `dist/`. Any Linux board that can run a static web server can host it. The board does **not** need Node, pnpm or this repository — only the contents of `dist/`.

### 1. Build on the dev machine

```sh
pnpm install
pnpm build
```

This produces `dist/` containing `index.html`, `credits/`, `_astro/`, `assets/`, fonts and images. Check it locally with `pnpm preview`.

`astro.config.mjs` sets `site: 'https://it.picabord.com'` and `output: 'static'`. All asset URLs are root-relative, so deploy at `/` on its own host or vhost. If it must live under a sub-path, set `base` in `astro.config.mjs` and rebuild.

### 2. Copy the build to the board

Use the SSH user and host for the board (not stored in this repo; ask the owner if unknown). Replace `user@board.local` below.

```sh
ssh user@board.local 'sudo mkdir -p /var/www/it.picabord.com'
rsync -az --delete dist/ user@board.local:/tmp/it.picabord.com/
ssh user@board.local 'sudo rsync -a --delete /tmp/it.picabord.com/ /var/www/it.picabord.com/ && sudo chown -R www-data:www-data /var/www/it.picabord.com && rm -rf /tmp/it.picabord.com'
```

If `rsync` is missing on the board, use `scp -r dist/*` into a temporary directory and move it with `sudo`.

### 3. Serve it on the board

Either nginx or Caddy works. Both only need to serve static files from `/var/www/it.picabord.com`.

**nginx** — install with `sudo apt install nginx`, write `/etc/nginx/sites-available/it.picabord.com`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name it.picabord.com;

    root /var/www/it.picabord.com;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }

    location /_astro/ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    gzip on;
    gzip_types text/css application/javascript image/svg+xml;
}
```

Enable and reload:

```sh
sudo ln -sf /etc/nginx/sites-available/it.picabord.com /etc/nginx/sites-enabled/it.picabord.com
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl enable --now nginx && sudo systemctl reload nginx
```

**Caddy** — install Caddy, then `/etc/caddy/Caddyfile`:

```
it.picabord.com {
    root * /var/www/it.picabord.com
    file_server
    encode gzip
    header /_astro/* Cache-Control "public, immutable"
}
```

Then `sudo systemctl reload caddy`.

### 4. DNS and HTTPS

1. Point an `A` (and `AAAA` if the board has IPv6) record for `it.picabord.com` at the board's public address. If the board is on a home/office LAN, forward ports 80 and 443 to it, or put it behind a tunnel such as Cloudflare Tunnel.
2. Open ports 80 and 443 in the board's firewall, e.g. `sudo ufw allow 'Nginx Full'` or `sudo ufw allow 80,443/tcp`.
3. Issue a certificate once DNS resolves:
   - nginx: `sudo apt install certbot python3-certbot-nginx && sudo certbot --nginx -d it.picabord.com`
   - Caddy: automatic, once the domain resolves to the board.

### 5. Verify and update

Verify from outside the board:

```sh
curl -I https://it.picabord.com
curl -s https://it.picabord.com | grep -o '<title>[^<]*'
```

Expect HTTP 200 and the page title. Also open it in a browser at desktop and phone widths.

To deploy a change later, repeat step 1 and step 2. No restart is needed; the web server reads the replaced files directly. Only publish a clean `main` build (`git status` clean, `pnpm build` passing) — `dist/` is generated and gitignored.

## Project layout

- `src/pages/` — routes (`index.astro`, `credits.astro`)
- `src/layouts/Base.astro` — document shell, meta tags, fonts, global styles
- `src/components/` — page sections (hero, nav, services, systems, process, contact, footer)
- `src/data/` — copy and content
- `src/scripts/` — client-side behaviour (navigation, hero motion, section interaction, smooth scroll)
- `src/styles/` — CSS per section and global design tokens
- `public/` — static files copied as-is to `dist/` (favicon, social image, assets, fonts)
- `PRODUCT.md` — product truth and brand commitments

## Local development

Requires Node 20+ and pnpm.

```sh
pnpm install
pnpm dev      # http://127.0.0.1:4321
pnpm build    # static output in dist/
pnpm preview  # serve dist/ locally
```

Local-only folders not tracked by git: `node_modules/`, `dist/`, `.astro/`, `.taste-skill/`, `shots/`, `.claude/`.

## Content rules

Read `PRODUCT.md` before changing copy. The tone is plain and direct, with no hype, and the site must not make claims about timing, durations or prices that are not already stated there.
