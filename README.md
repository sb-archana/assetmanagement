# Asset Management

A Node.js/Express web application for tracking company assets (laptops, phones, modems,
tools, etc.) issued to employees, built to the KT Telematic Asset Management task spec.

## Tech Stack

- Node.js + Express
- PostgreSQL + Sequelize ORM
- Pug (successor to the deprecated `jade` templating engine — same syntax, actively
  maintained; Express's `pug` view engine is used in place of the unmaintained `jade` npm package)
- Bootstrap 5
- DataTables.net

## Features

- **Login** — session-based authentication guards every page; a sidebar with icon
  navigation replaces the old top navbar.
- **Employee Master** — add/edit/view employees, filter by active/inactive, search by name/code/department.
- **Asset Master** — add/edit/view assets, filter by category, search by make/model/serial number. Each asset has both a unique numeric ID and a unique serial number.
- **Asset Category Master** — manage hardware types (Laptop, Mobile Phone, Screw Driver, etc.).
- **Stock View** — bird's-eye view of in-stock assets grouped by branch, with a subtotal per branch and a grand total value in the footer.
- **Issue Asset** — assign an in-stock asset to an active employee.
- **Return Asset** — take an asset back from an employee, capturing the reason (upgrade, repair, resignation, other). Assets returned for repair go to a `repair` status instead of back to stock.
- **Scrap Asset** — mark an asset obsolete; scrapped assets are hidden from Asset Master, Stock View, Issue, and Return, but remain visible in Asset History.
- **Asset History** — full timeline of an asset from purchase through issue/return cycles to scrap.

## Data Model

`Branch`, `Employee`, `AssetCategory`, `Asset`, and `AssetTransaction` (an append-only
ledger of `purchase` / `issue` / `return` / `scrap` events per asset, which powers the
Asset History view).

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a PostgreSQL database and copy `.env.example` to `.env`, filling in your DB credentials:
   ```bash
   cp .env.example .env
   ```
3. Run migrations (and optionally seed demo data):
   ```bash
   npx sequelize-cli db:migrate
   npx sequelize-cli db:seed:all
   ```
4. Start the app:
   ```bash
   npm start
   # or, for auto-reload during development:
   npm run dev
   ```
5. Visit http://localhost:3000 and log in with the seeded demo account:
   - Username: `admin`
   - Password: `admin123`

## Project Structure

```
app.js              Express app entry point
config/config.js    Sequelize CLI database config (reads from .env)
models/             Sequelize models
migrations/          Sequelize migrations
seeders/             Demo data seeder
routes/              Express route handlers, one file per module
views/               Pug templates
public/              Static CSS/JS assets
```
