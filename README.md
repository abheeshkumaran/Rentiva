# Rentiva — Premium rent & sale marketplace

A Next.js platform where **owners rent out or sell cars, bikes and plots**, and **customers rent or buy directly from owners**.
Three panels: **Super Admin**, **Owner / Seller** and **Customer**.

## Quick start

```bash
# 1. put your MongoDB connection string in .env (DATABASE_URL), ending in /rendino
npm install
npm run setup     # creates MongoDB collections/indexes + super admin + demo data
npm run dev       # http://localhost:3000
```

| Account      | Login                  | Password      |
| ------------ | ---------------------- | ------------- |
| Super admin  | `admin@rendino.local`  | `Admin@12345` |
| Demo owner   | `owner@demo.local`     | `Demo@12345`  |
| Demo renter  | `renter@demo.local`    | `Demo@12345`  |

You can sign in with email, mobile number **or** member ID. Change the admin credentials in `.env`
(`ADMIN_EMAIL`, `ADMIN_PASSWORD`) **before** running `npm run setup` for real use.
If you only want the admin account without demo data: `npx prisma db push && npm run db:seed`.

## How it works

1. **Register:** choose *Rent or buy* or *Rent out or sell*. Every account gets a unique member ID
   (`OWN-123456`, `RNT-123456`, admin `ADM-000001`).
2. **Complete the profile:** name, email, mobile, WhatsApp, address, place, city, state, PIN.
3. **Owners upload listings:** first choose **For rent** or **For sale**, then the category (car / bike / plot), photos (up to 8),
   registration number (plot / survey number for plots), city, place and description.
   - *For rent:* rent price, caution deposit, rental type (daily / weekly / monthly).
   - *For sale:* asking price, negotiable or fixed, kilometres driven and number of previous owners.
   - Vehicles also take brand / model / year / fuel / transmission / seats; plots take area and use.
   Save as a draft or publish. Owners can only publish once their profile is complete.
4. **Everyone can browse** all published listings, with a **Rent / Buy** filter plus category, city, rental type, price and sort.
5. **Private details unlock after registration.** Visitors see photos, title, city, rent and deposit only.
   Owner name, mobile, email, address, exact place and vehicle number are shown **only to signed-in members
   with a complete profile**. They are not just blurred: the server doesn't send them to visitors at all.
6. **Connect:** customers call or WhatsApp the owner, or send a rental request / purchase enquiry. The owner sees the renter's
   contact details under *Enquiries*, can call, WhatsApp or email them back, and can mark a request as
   contacted or closed.

### Panels

| Panel        | URL        | What it does |
| ------------ | ---------- | ------------ |
| Super admin  | `/admin`   | Platform stats, all users (search, suspend / reactivate), all listings (filter rent / sale, feature, block / unblock, delete), all enquiries, **Site settings** (public phone, WhatsApp, email, address, social media links shown in the footer) |
| Owner        | `/owner`   | Stats, add / edit / publish / unpublish / delete listings, enquiries with renter contacts, profile |
| Customer     | `/renter`  | Member ID, sent requests with owner contacts, listings in your city, profile |

## Tech

- **Next.js 16** (App Router, Server Components, Server Actions) + **TypeScript**
- **Tailwind CSS v4**
- **Prisma 6** + **MongoDB Atlas** (database `rendino`; connection string in `DATABASE_URL` in `.env`)
- Auth: signed JWT in an httpOnly cookie (`jose`), bcrypt password hashes, role checks in every page and action
- Photos are shrunk in the browser (max 1600px JPEG) and stored in MongoDB (`Media` collection), served from `/media/<id>.jpg`

```
prisma/schema.prisma     data model (User, Listing, Enquiry, SiteSetting)
prisma/seed.ts           super admin + demo data
src/app/(site)/          public site: home, explore, listing detail
src/app/login|register   authentication
src/app/owner|renter|admin   the three panels
src/app/actions/         server actions (auth, profile, listings, enquiries, admin, settings)
src/lib/                 auth, db, constants, formatting, uploads
src/components/          UI components
```

## Production notes

- Set a long random `AUTH_SECRET` in the environment.
- In Atlas, allow your server's IP under *Network Access*.
- The old SQLite data is backed up in `prisma/sqlite-backup/`. `npm run db:migrate-from-sqlite` re-copies it into MongoDB (safe to re-run).
- Works on serverless hosts (e.g. Vercel): nothing is written to disk. On Vercel set `DATABASE_URL` and `AUTH_SECRET`
  in the project's environment variables and allow Vercel's IPs (or `0.0.0.0/0`) in Atlas *Network Access*.
