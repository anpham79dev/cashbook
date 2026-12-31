<div align="center">

<img src="public/logo.svg" width="180" alt="Cashbook logo" />

# Cashbook

**A personal expense tracker that keeps your data in plain files. No database needed.**

[![Build](https://github.com/anpham79dev/cashbook/actions/workflows/build.yml/badge.svg)](https://github.com/anpham79dev/cashbook/actions/workflows/build.yml)
[![Release](https://img.shields.io/github/v/release/anpham79dev/cashbook?color=F59F00)](https://github.com/anpham79dev/cashbook/releases/latest)
![Nuxt 4](https://img.shields.io/badge/Nuxt-4-00DC82?logo=nuxt&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tabler](https://img.shields.io/badge/UI-Tabler-066FD1)
![Data: stays in your folder](https://img.shields.io/badge/Data-stays%20in%20your%20folder-8E24AA)

[![Get started](https://img.shields.io/badge/GET%20STARTED-RUN%20IT%20LOCALLY-00875A?style=for-the-badge)](#get-started)

<picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/home-dark.png" />
    <img src="docs/home-light.png" alt="Cashbook home page with balance, calendar and quick add form" />
</picture>

</div>

The interface is in Vietnamese and amounts are in đồng (₫). Screenshots use sample data.

## Features

- **Wallets**: cash, bank, e-wallet, credit card and savings, with transfers and monthly statements
- **Quick add**: record income or an expense from the home page
- **Daily closing**: lock past days, reopen the latest one with a reason
- **Budgets**: a limit per cycle and per category, with how much is left to spend today
- **Reports**: cash flow, balance and top categories by month or year
- **Savings goals and debts**: track progress, due dates and payments
- **Separate accounts**: each login has its own book
- **Light and dark mode**, on desktop and phone

## Screenshots

|           Wallets            |           Reports            |
| :--------------------------: | :--------------------------: |
| ![Wallets](docs/wallets.png) | ![Reports](docs/reports.png) |

|           Budget           |                        Phone                         |
| :------------------------: | :--------------------------------------------------: |
| ![Budget](docs/budget.png) | <img src="docs/phone.png" width="260" alt="Phone" /> |

## Get started

Requires [Node.js](https://nodejs.org) 24.

```bash
git clone https://github.com/anpham79dev/cashbook.git
cd cashbook
npm install
npm run dev
```

Open http://localhost:3000 and choose "Tạo tài khoản" (create account).

## Run a release

No install or build needed, only Node.js 24. Download `cashbook-v*.tar.gz` from the [latest release](https://github.com/anpham79dev/cashbook/releases/latest), then:

```bash
tar -xzf cashbook-v*.tar.gz
cd cashbook
node server/index.mjs
```

Data is stored in `data/` inside that folder. Keep it when you move to a newer version.

## Deploy to Vercel

Vercel does not keep files written by the app, so data goes to [Upstash Redis](https://vercel.com/marketplace/upstash) there instead of `data/`.

1. On Vercel, choose **Add New > Project** and import this repository.
2. In the project, open **Storage**, create an **Upstash for Redis** database in Singapore and connect it. This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN`.
3. Redeploy, open the site and create your account.
4. In **Settings > Environment Variables**, add `NUXT_PUBLIC_SIGNUP_CLOSED` = `true` and redeploy, so nobody else can sign up.

To bring your local data, do this before step 3: copy the two `KV_` variables into a file named `.env.vercel`, then run `npm run upload-data`. It copies every account and book, and stops if the database already has accounts. Your local files are not changed.

## Your data

When you run it yourself, everything is stored in the `data/` folder, which is not committed to git. Copy the folder to back it up.

| File                   | Content                                                   |
| ---------------------- | --------------------------------------------------------- |
| `data/users.json`      | Accounts, passwords are hashed                            |
| `data/books/<id>.json` | One book per account, with the previous version in `.bak` |

## Scripts

| Command               | What it does                  |
| --------------------- | ----------------------------- |
| `npm run dev`         | Start the development server  |
| `npm run build`       | Build for production          |
| `npm test`            | Run the tests                 |
| `npm run check`       | Check format, tests and types |
| `npm run format`      | Format the code with Prettier |
| `npm run upload-data` | Copy `data/` to Upstash Redis |

## Release

Commit everything, then run `npm version patch` (or `minor`, `major`). It runs the checks, bumps the version, commits, tags and pushes. GitHub Actions then builds the app and publishes the release.
