# SVC CRM · SiliconValley Corporation

Local CRM for a trusted local Windows computer. Open http://127.0.0.1:4321 after starting the server.

## Vercel demo

Import the repository root with the Other preset. Build and output settings are in vercel.json. Set MONGODB_URI as a private environment variable and CRM_DB to svc_crm_demo. Use an isolated MongoDB Atlas database with a scoped read/write user. Keep preview deployments separate from production. Use only synthetic records. No local database contents are uploaded.

Vercel serves dist and routes /api requests to the Express function. Hosted mode disables the solo workspace. The default deployment targets non-commercial personal testing. Review access controls, email verification, backups, shared rate limiting and hosting terms before business use.

## Run

Use Node 24, npm and MongoDB Community Server. Run npm ci to install dependencies, followed by npm run build to regenerate the included frontend. Restart from PowerShell in this folder with `.\start.ps1`. The script uses MongoDB 8.2 on loopback port 27187 and stores its files in the existing LocalAppData database folder, separately from OneDrive. Stop the web process with Ctrl+C. MongoDB remains running.

For a fresh checkout run `npm ci` and `npm run build` first. For a different MongoDB installation set MONGODB_URI to your running database server and run `npm start`. CRM_DB selects the database. Rebuild after frontend changes. Run `npm test` with the app running and Edge installed. Account tests create and remove temporary accounts.

## First use

Register for a new, empty workspace or choose Sign in → Open local workspace for your existing records. The homepage tour uses example data. Run node_modules/.bin/tsx.cmd scripts/preview.ts with the server running to refresh these images and rebuild afterward.

- Settings changes the browser's display name and currency symbol. No exchange conversion is performed. Remove sample records permanently clears seeded rows including edits. Records created by converting samples are retained.
- Open a saved lead and choose Convert lead. Contacts match by email and accounts by company name. New deals default to a closing date 30 days ahead. Company names are text and don't cascade when renamed.
- Click a deal to edit its stage or drag it on the board. Revenue uses closed-won amounts by closing date. Date ranges affect leads, revenue and source reports. Open pipeline metrics always show current deals.
- Click a calendar date to schedule a meeting. Calls and meetings are reminders only. Use Export on a filtered list to save a CSV.

## Limits

New accounts have independent workspaces with password sign-in and 24-hour sessions. The original local workspace remains accessible without signing in to anyone with access to the computer. Do not expose either port publicly. Add email verification, password recovery, production access controls, TLS and tested backups before offering hosted access. The API stores a versioned workspace document and accepts updates up to 6 MB. Reload if another tab saved first. Keep a separate database backup before real use. CSV exports are for reporting and cannot restore the workspace automatically.



## Modules and connections

Use Search modules in the sidebar to find a record type. Inventory, support, campaigns, social posts, visits, services and projects use editable records. Store document links in Documents. SalesInbox opens your default mail app to review drafts. Mark sent messages, published posts, payments and stock status manually. This version does not synchronize inboxes, post to social networks, generate tax documents or reconcile inventory.

The profile drawer controls display mode and theme on this browser. Contact destinations live in Connect.tsx. The SVC logo opens the application homepage.

Agents uses saved records to suggest follow-ups. Vibe prepares an editable email template. These features run locally without a hosted AI service. Forecasts weight open deals by stage and closing month.

The MCP page includes a local client configuration. The connector is optional and starts only when launched separately by a client. It reads aggregate counts and forecasts from the original local workspace. Only connect a client you trust with this information.

## Create or import

Every record module supports Create and Import. Save and New opens another blank form after a successful save. Edit Page Layout changes which optional fields appear on this browser. Product images are stored as thumbnails up to 320 pixels on their longest side.

Choose Import and download the module template. Supply a header row and up to 5,000 rows in a CSV under 5 MB. Use YYYY-MM-DD or DD/MM/YYYY for dates and HH:MM for times. Check the column mapping, correct any errors and confirm the preview. Imports append records. They do not merge by name or email. Product codes must be unique when supplied. CSV exports exclude image data and internal IDs. Workspace updates including existing records must fit the 6 MB request limit.

## Analytics and work queue

The Org Overview dashboard uses the current calendar month for new leads, accounts and closed-won revenue. Pipeline counts all open deals. Target cards use calendar-year totals. The starting targets of 1,000 leads and 1,000,000 in your display currency are editable examples. Three-month performance includes the current month. Lead sources and sales rep rankings use all available history. Records without owner names are grouped as Unassigned.

Create dashboards and add, reorder or remove components using the gear buttons. Dashboards, named form views and product rules are saved per workspace in the current browser. Workqueue groups open tasks, meetings, calls and visits by due date. Client Script is limited to built-in checks for product codes and low stock.

## Purchase orders

Enter the subject and vendor, then select a product by name or code or enter a custom item. Selecting an existing product copies its current unit price and taxable rate. Each order stores a snapshot of its lines. Discounts are amounts per line, and tax is a percentage of the discounted line. The grand total is subtotal less discounts plus tax and signed adjustment. Excise duty and sales commission are informational fields. Copy Address replaces shipping details with billing details. Saving a purchase order does not change stock or send anything to a vendor.

CSV exports store purchase lines in the Product Lines JSON column. For multi-item imports, use an array of objects with string fields product, qty, price, discount and tax. A single-item import may use the subject and grand total instead.


## Project guide

React 19 and TypeScript power the interface. The build runs TypeScript checks, bundles React with esbuild and compiles Tailwind CSS 3 using PostCSS. The Tailwind content configuration is in scripts/build.mjs. Express serves dist and the API. Keep the project files together and run commands from this folder.

## Industry and Education

Choose Industry CRM, select a category and adjust the suggested modules. Use the sidebar setup button to switch back. For Education, sign in with the workspace owner account and open Education portal. Link individually registered SVC accounts from Department using the exact email address. Verify identity before linking. Students and staff open their portal on next login. Department staff can post announcements and opening an assessment marks it verified. Attachments are limited to 4 MB. Rankings sum recorded marks. Fees are in INR.

The archive excludes live database contents, uploads, sessions, browser preferences, installed packages and test output. Starting on the original computer uses the existing database by default. Set CRM_DB to a new name for a separate database. Only run one copy on port 4321 at a time.
