# 7 Sounds Projects

Website for the 7 Sounds recording studio, music academy and music shop in Bengaluru. Built with Next.js.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Put it on Vercel

1. On vercel.com choose **Add New, Project** and import this GitHub repository.
2. Leave the settings as detected (`vercel.json` sets the framework and the Mumbai region).
3. Add the environment variables from `.env.example`.
4. Deploy. Every push to `main` then deploys automatically.

## Where to edit things

| What | File |
| --- | --- |
| Branches, phone numbers, hours, social links | `src/lib/config.ts` |
| Teachers and instruments taught | `src/lib/academy-data.ts` |
| Studio services and gear | `src/lib/studio-data.ts` |
| Shop products and prices | `src/lib/shop-data.ts` |
| Radio song list (new uploads are added automatically) | `src/lib/songs.ts` |
| Photos, and where the stock ones came from | `public/images/`, `IMAGES.md` |
