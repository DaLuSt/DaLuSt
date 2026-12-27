# Deployment to Cloudflare

Checked against Cloudflare's documentation on 2026-12-27. The site is a folder of static files, served by a Worker without
code of its own. The settings are in `wrangler.jsonc`, response headers in `public/_headers`.

| Stage | Address | Search engines |
|---|---|---|
| Test (now) | `dalust.<account>.workers.dev` | Kept out |
| Live, after approval | dalust.me | Allowed |

## 1. Connect the repository, once

First merge the website into `main`: Cloudflare builds that branch. Then, in the Cloudflare dashboard:

1. **Workers & Pages** > **Create application** > **GitHub**.
2. Give Cloudflare access to this repository only, and select it.
3. Fill in the settings below and choose **Save and Deploy**.

| Setting | Value |
|---|---|
| Name | `dalust`, the same as in `wrangler.jsonc`, or the build fails |
| Production branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Preview command | `npx wrangler preview` |
| Root directory, variables | Leave empty |

No API key has to be stored in GitHub: Cloudflare makes and keeps its own token. Node comes from `.nvmrc`.

From then on every push to `main` updates the site. With **Enable Preview Builds** on, other branches get their own preview
address. These addresses are public for anyone who has the link.

Not tested yet: the documentation does not say whether `wrangler preview` (open beta) accepts a site without code. If preview
builds fail, switch them off; the build of `main` does not depend on them.

## 2. Go live, only after Daan's approval

In `wrangler.jsonc`, replace `"workers_dev": true` with:

```jsonc
"routes": [{ "pattern": "dalust.me", "custom_domain": true }],
"workers_dev": false,
"preview_urls": true,
```

In `astro.config.ts`, give only the build of `main` the real address, so that previews stay out of search engines:

```ts
const site = process.env.SITE_URL || (process.env.WORKERS_CI_BRANCH === 'main' ? 'https://dalust.me' : undefined);
```

Cloudflare makes the DNS record and the certificate itself. Afterwards, check:

- `https://dalust.me/` opens, and `/robots.txt` allows search engines and names the sitemap;
- an unknown address shows the 404 page;
- the profile README gets a link to the site;
- in the dashboard, **SSL/TLS** > **Edge Certificates** > **Always Use HTTPS** is on.

## DNS

The domain was registered at Cloudflare on 2026-12-27, so the zone is already there and nothing has to be moved. The site
uses only the record for `dalust.me` itself. Leave other records alone. Mail runs through Proton on its own address, not
through this domain.

## Roll back

- **Fast:** **Workers & Pages** > `dalust` > **Deployments** > the menu next to an earlier version > **Rollback**.
- **Lasting:** also revert the commit on `main`, or the next push brings the problem back.
- **Offline:** remove the custom domain under **Settings** > **Domains & Routes**. The files and the repository stay.
