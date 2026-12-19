# HeadTouch

Online store for HeadTouch caps: storefront, admin panel and API.

```
client/                  React 18 + Vite + Tailwind
  worker/                Cloudflare Worker: serves the site, caches the catalogue at the edge
  src/app                routes and store
  src/pages              shop, admin, auth and error pages
  src/components         shop, admin, common and ui (shadcn) components
  src/hooks              cart, wishlist, catalogue, session, live order alerts
  src/services           API clients (RTK Query); adminApi.js is loaded only in the admin panel
  src/lib, src/config    formatting, images, analytics, shop settings
server/                  Express + MongoDB
  src/modules/<name>     model, service and routes of one feature
  src/middleware         sessions, admin check, rate limits
  src/storage            Cloudflare R2, image sizes
  src/realtime           new-order notifications
  tests/                 API tests on a temporary database
docs/CLOUDFLARE.md       moving images and website to Cloudflare
```

## Run it locally

```bash
npm run setup
cp server/.env.example server/.env    # fill in MONGO and JWT_SECRET
npm run dev:server                    # http://localhost:5000
npm run dev:client                    # http://localhost:5173
npm test
```

If `MONGO` is the live database, everything you do locally changes the live store.

Without R2 values the local API saves uploaded images in `server/uploads`.
