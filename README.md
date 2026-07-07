# Email List Manager

A small, self-hosted email list system. People sign up on your form, you see
them in a private dashboard, and you can download the list as a spreadsheet
file any time. Nothing is ever deleted — unsubscribes just flip a switch.

## What you need first

- **Node.js** version 18 or newer installed on your computer
  (download from https://nodejs.org if you don't have it).

## Setup (one time)

Open a terminal in this folder and run these commands, one at a time:

1. Install the app's packages:

   ```
   npm install
   ```

2. Create your settings file. Copy the example file:

   ```
   cp .env.example .env
   ```

   Then open `.env` in any text editor and change `ADMIN_PASSWORD` to a
   password only you know.

3. Create the database (a single file, stored right in this folder):

   ```
   npx prisma migrate dev
   ```

## Running the app

```
npm run dev
```

Then open http://localhost:3000 in your browser. Leave the terminal window
open while you use the app; press `Ctrl + C` there to stop it.

## Using it

- **Signup form** — http://localhost:3000
  This is the page you share with people. It asks for first name, last name,
  email, and an optional phone number.

- **Admin dashboard** — http://localhost:3000/admin
  Log in with the password you set in `.env`. You'll see everyone who signed
  up, with search and a status filter.

- **Export CSV** — the button at the top right of the dashboard downloads a
  spreadsheet (opens in Excel, Numbers, or Google Sheets). By default it only
  includes subscribed people; tick "Include unsubscribed" to get everyone.

- **Unsubscribe links** — every subscriber has a private unsubscribe link:
  `http://localhost:3000/unsubscribe?token=THEIR_TOKEN`
  Opening it marks them unsubscribed (their info is kept, they just stop
  being included in exports by default) and shows them a one-click
  resubscribe link.

## Email sequences (Phase 2)

The app can send automated email series ("sequences") through
[Resend](https://resend.com). Build them under **Admin → Sequences**: each
step has a delay in days, a subject, and a body (basic HTML, with a live
preview). Use `{{first_name}}` and `{{last_name}}` in the subject or body to
personalize — if a name is missing, it says "there" instead.

New signups are automatically enrolled in every **active** sequence. A sample
"Welcome" sequence is included (run `npm run seed` to add it); it starts
**inactive** so nothing sends until you flip it on.

Every email automatically ends with your sender name and an unsubscribe
link — you never have to add those yourself, and they can't be left out.

### Making the emails actually go out

Emails are sent by a "worker" that has to be poked on a schedule. Each poke
sends whatever is due and schedules the rest for later.

**Option A — deployed on Vercel (recommended for production):**
Create a file called `vercel.json` in the project root with exactly this
content, and Vercel will poke the worker every 15 minutes automatically:

```json
{
  "crons": [
    {
      "path": "/api/cron/process",
      "schedule": "*/15 * * * *"
    }
  ]
}
```

Then in your Vercel project settings, add all the variables from `.env`
(Settings → Environment Variables). With `CRON_SECRET` set there, Vercel
includes it on its cron requests automatically.

**Option B — running locally or testing:**
Poke the worker yourself with this command (replace `YOUR_CRON_SECRET` with
the `CRON_SECRET` value from your `.env`):

```
curl -X POST http://localhost:3000/api/cron/process \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

It replies with a little report, e.g.
`{"processed":1,"sent":1,"failed":0,"completed":0,"stopped":0}`.

### Getting your emails to the inbox (not spam)

Before real sending, verify your domain in Resend — this proves to Gmail,
Yahoo, etc. that the emails really come from you:

1. Log in at https://resend.com and go to **Domains → Add Domain**. Enter
   your domain (e.g. `wellwithwoods.com`).
2. Resend shows you a few **DNS records** (SPF and DKIM — think of them as
   ID cards for your domain). Add them wherever your domain's DNS lives
   (GoDaddy, Namecheap, Cloudflare, etc.). Copy-paste each record exactly.
3. Back in Resend, click **Verify**. It can take up to an hour for DNS
   changes to be noticed.
4. Once verified, set `FROM_EMAIL` in `.env` to an address at that domain
   (e.g. `hello@wellwithwoods.com`). The mailbox doesn't have to exist to
   send, but replies go there, so use one you can read.

Until the domain is verified, Resend only lets you send test emails to your
own account's email address, from `onboarding@resend.dev`.

## Changing the look

All colors, the font, and corner roundness live in **one file**:
`app/theme.css`. Edit the five `--brand-...` values at the top to match your
website, and the entire app re-skins itself.

## Good to know

- The database is the file `prisma/dev.db`. Back it up by copying that file.
- Subscriber records are never deleted by the app.
- Every send attempt is recorded under **Admin → Send log**, including
  failures and why they failed. A step that fails 3 times stops retrying.
- Unsubscribed contacts never receive sequence emails — the worker checks
  their status at the moment of sending, not just when they were enrolled.
