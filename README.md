# Grades Viewer

Students log in to see their own grades and confirm that the teacher showed them. The admin sees every class record and who has submitted. Grades, logins and submissions are kept in Google Sheets. The app never changes the class records.

## Run

First connect your sheets: [docs/google-sheets.md](docs/google-sheets.md). Then:

```powershell
npm install
npm run check
npm start
```

Open http://localhost:4000. Only this computer can open it. To let students on the same Wi-Fi log in from their own devices, use `npm run start:wifi` and share the address it prints. The app works only while this window stays open.

Changes in Google Sheets reach the app within 30 seconds. Refresh the page to see them.

## Logins

The credentials sheet holds every username and password.

- Admin: username `admin`; the password is in the sheet.
- Students: student number and surname. Capital letters, spaces, `ñ`/`n` and suffixes such as `JR.` do not matter.
- To change a password, edit the sheet.
- To add students from new class records, add their links to `.env` and run `npm run credentials`. Existing passwords stay the same.
- A student with no scores at all is marked as dropped and cannot log in. Entering any score, even 0, removes this.
- Logins last 12 hours. On your computer, restarting the app logs everyone out.

## Submissions

Students' confirmations and remarks are added to the submissions sheet. To let a student submit again, delete their whole row.

## Structure

```text
src/
  client/             React app
    api/              Calls to the server
    components/       Shared parts: header, pop-up, loading
    features/         admin, auth, grades, student
    hooks/
  server/             Node server
    cli/              npm run check and npm run credentials
    config/           Constants and .env settings
    http/             Server, routes and errors
    modules/          auth, class-records, credentials, students, submissions
    storage/          Data access; storage/google talks to Google Sheets
    utils/
  shared/             Types used by both sides
tests/
scripts/              Vercel build
docs/                 Setup guides and design notes
secrets/              Google key file (private)
```

[docs/architecture.md](docs/architecture.md) explains how the parts work together and why.

## Develop and check

`npm run dev` runs the app with login and updates the page as you edit the code.

```powershell
npm run typecheck
npm test
```

`npm test` uses made-up data and never contacts Google. The type check covers the pages, the server and the tests.

## Deploy

See [docs/deploy.md](docs/deploy.md). GitHub checks every push and pull request, and Vercel deploys `main`.

## Privacy

- Surname passwords are easy to guess. Anyone who knows a classmate's student number and surname can see their grades and submit for them.
- Wi-Fi mode is not encrypted. Use it only on a network you trust.
- Before you put the app online, replace the surname passwords with random ones.
- `secrets` and `.env` are private. Never share or commit them.
