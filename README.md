# PINNACORE School Management System

A GitHub Pages-ready, browser-only school management demo built with HTML, CSS and JavaScript.

## Run it
Open the published GitHub Pages site or open `index.html` in a modern browser. No PHP server, database, API key, Supabase project, build step or package installation is required for this demo.

## Demo modules
- Dashboard with school summary cards, trend illustrations, fee collection summary and quick actions
- Student register with add/edit/delete, search, CSV import and CSV export
- Attendance register with status summaries
- Academics and marks
- Timetable
- Staff management
- Fees and finance
- Library catalogue
- Inventory and assets
- Communication and announcements
- Reports centre
- Users and roles (demonstration only)
- School settings

## Mock data behaviour
- All records are sample/demo records.
- Changes are saved in the current browser using localStorage.
- Data is not shared across devices or users and is not sent to a server.
- Use Export CSV or Export all module data to back up your local demo edits.
- Restore original sample data from Dashboard or School Settings.
- Do not enter real student, parent, staff, financial or other confidential information.

## Publish with GitHub Pages
1. Open repository **Settings → Pages**.
2. Under Build and deployment, choose **Deploy from a branch**.
3. Select branch **main** and folder **/(root)**, then Save.
4. GitHub Pages will publish at `https://acidrifrancis.github.io/school.system/` after the workflow completes.

## Backend later
The current version intentionally uses GitHub Pages alone and mock data only. It does not implement real authentication, permissions, secure multi-user storage, SMS/email delivery, payment processing or a production database. When ready, the app can be connected to the separately provisioned PHP + Supabase backend. Never put database passwords, Supabase secret keys or service-role keys in this public repository.
