# 7 Sounds Projects

Website for the 7 Sounds recording studio, music academy and music shop in Bengaluru. Built with Next.js.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Put it live on Cloudflare

The site runs on Cloudflare Workers (through the OpenNext adapter) and deploys from GitHub.

1. In the Cloudflare dashboard open **Workers & Pages, Create, Import a repository** and pick this repository.
2. Use these settings:
   - Build command: `npx opennextjs-cloudflare build`
   - Deploy command: `npx opennextjs-cloudflare deploy`
   - Root directory: leave empty
3. Add the variables from `.env.example`. `NEXT_PUBLIC_*` go under **Build variables**; `ENQUIRY_WEBHOOK_URL` goes under **Variables and Secrets** as a secret.
4. Deploy. Every push to `main` deploys again automatically.
5. Custom domain: once the domain is on Cloudflare, open the worker, **Settings, Domains & Routes, Add, Custom domain**.

Try the Cloudflare build on your own computer with `npm run preview`.

## Where to edit things

| What | File |
| --- | --- |
| Branches, phone numbers, hours, social links | `src/lib/config.ts` |
| Teachers and instruments taught | `src/lib/academy-data.ts` |
| Studio services and gear | `src/lib/studio-data.ts` |
| Shop products and prices | `src/lib/shop-data.ts` |
| Radio song list (new uploads are added automatically) | `src/lib/songs.ts` |
| Photos, and where the stock ones came from | `public/images/`, `IMAGES.md` |
