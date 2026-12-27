# Northstar Client Portal CRM

A responsive frontend CRM/client portal demo built with HTML, CSS and vanilla JavaScript.

## Features
- Demo login for client and admin roles
- Dashboard with project progress chart
- Project list with search and status filter
- Create support requests
- Document listing and demo document entry
- Invoice overview and payment statuses
- Message thread with local message persistence
- Editable profile
- Light/dark theme
- Responsive sidebar and mobile layout
- Data persistence with browser `localStorage`

## Run locally
1. Extract the project folder.
2. Open `index.html` in a modern browser.
3. Sign in using one of the demo emails below.

### Demo accounts
- Client: `alex@northstar.demo`
- Admin: `admin@northstar.demo`
- Password: any non-empty password

## Project files
- `index.html` — page structure and CDN references
- `style.css` — layout, responsive styling and themes
- `script.js` — demo data, navigation and interactions

## Important limitations
This is a frontend demonstration, not a production CRM. Authentication is simulated, role permissions are not enforced, and all data is stored in the current browser. Document entries do not upload real files. Chart.js and Lucide are loaded from jsDelivr, and Google Fonts are loaded from Google Fonts. An internet connection is needed for those external assets. Do not use real customer information or passwords.

## Suggested next upgrade
Connect a backend such as Supabase or Firebase for secure authentication, database storage, file uploads and role-based access control.
