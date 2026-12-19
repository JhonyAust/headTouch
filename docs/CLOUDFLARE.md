# Moving HeadTouch to Cloudflare

Do everything in the Cloudflare account that belongs to **headtouchbd**.

| Part | Where it runs |
|---|---|
| Website and admin (`client`) | Cloudflare Worker `headtouch-web` |
| Images | Cloudflare R2 bucket `headtouch-media` |
| API (`server`) | Render, as today, at `api.headtouchbd.com` |
| Database | MongoDB Atlas, as today |

## Before you start: the domain

`www.headtouchbd.com` and `media.headtouchbd.com` need the domain to be in this Cloudflare account.

1. Cloudflare > **Add a domain** > `headtouchbd.com` > Free plan.
2. Compare the DNS records it found with those at your current DNS provider, and add any that are missing.
   `api` (Render) and every mail record (MX, TXT) must be there.
3. Change the nameservers at your domain registrar to the two that Cloudflare shows.

## 1. Image storage (R2)

1. **R2** > **Create bucket** > `headtouch-media`.
2. Open the bucket > **Settings** > **Custom Domains** > connect `media.headtouchbd.com`.
   (Until the domain is ready you can turn on the **Public Development URL** and use that address. Cloudflare
   limits its speed, so it is for testing only. Photos uploaded with it keep that address in the database.)
3. **R2** > **Manage API tokens** > **Create API token** > *Object Read & Write*, only for `headtouch-media`.
4. Put the values in `server/.env` **and** in Render > Environment:

```env
R2_ACCOUNT_ID=...
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET=headtouch-media
R2_PUBLIC_URL=https://media.headtouchbd.com
```

## 2. Add the product photos again

The old Cloudinary account is closed and its photos are not coming back. Once the new server runs on Render with the
R2 values:

1. Admin > **Products** > **No Photo** lists every product that needs photos.
2. **Edit** > choose the photos > **Update Product**. The old, dead addresses of that product are replaced.
3. Admin > homepage banners: upload a new banner and delete the old one.

Until then the shop shows a neutral picture. Old orders keep it, because they store the photo from the order day.

## 3. API on Render

1. Check that Environment has `JWT_SECRET`, `CLIENT_URL` and the R2 values.
2. Root directory `server`, build command `npm install`, start command `node server.js`.

## 4. Website

```bash
cd client
npx wrangler login       # sign in with the headtouchbd account
npx wrangler whoami      # check that it is the right account
npm run deploy
```

1. Open the `workers.dev` address it prints. The catalogue works there. Signing in and ordering work only on the
   real domain, unless you add that address to `CORS_ORIGINS` on Render for a test.
2. Uncomment `routes` in `client/wrangler.jsonc` and run `npm run deploy` again. If Cloudflare says a record
   already exists, delete the old `www` and root records (the ones pointing to Vercel) first.
3. **Rules** > **Redirect Rules** > "Redirect from root to WWW".
4. Firebase console > Authentication > Settings > Authorized domains must list `www.headtouchbd.com`.
5. When everything works, remove the project from Vercel and delete `client/vercel.json`.

The website also calls the API every 10 minutes (`triggers` in `client/wrangler.jsonc`), so Render does not put it
to sleep. Nothing needs to be set up for this.

## How fresh is the shop after an admin change?

The admin panel always shows live data. Shoppers see a change within about 30 seconds of the next visit, because
the catalogue is sent from Cloudflare's edge. Prices and stock are always checked again when an order is placed.
