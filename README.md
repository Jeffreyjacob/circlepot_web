
# Circlepot Web

Web app for **Circlepot**, a rotating savings (ajo/esusu) platform. Members join groups, pay into each cycle, and track who has paid and who collects next.

> **Status:** in development. Talks to the Circlepot API in Paystack **test mode**.

## Screens

- My groups and pending invites
- Group details: members, cycle progress, who has paid, amount remaining, due date
- Payment history (per group and overall)
- Create group (pot, seats, dates, frequency, late fee, held percentage)
- Join via invite, with a clear notice about how the held payout works

## Tech stack

React, TypeScript, Vite, Tailwind CSS, shadcn/ui.

## Getting started

```bash
git clone https://github.com/<you>/circlepot-web.git
cd circlepot-web
npm install
cp .env.example .env
npm run dev
```

## Environment variables

| Name | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the Circlepot API |

## Deployment

Deployed on Vercel. Set `VITE_API_URL` in the project settings.

## Related

- Backend: `circlepot-api`
