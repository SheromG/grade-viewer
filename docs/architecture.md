# Architecture

A request passes through these layers. Each one uses only the layer below it.

```text
React pages > api/endpoints > http/createRouter > modules (services, repositories) > storage/DataStore > Google Sheets
```

- **Router:** matches the address, checks the session and the role, then calls a service.
- **Services:** hold the rules, such as who may log in or submit.
- **Repositories:** turn sheet rows into objects and back.
- **DataStore:** the only way to reach stored data. Tests replace it with one in memory.

`npm run dev` runs the same server inside Vite. `npm start` runs it on its own and serves the built pages. On Vercel, `scripts/buildVercel.ts` bundles it into one function (`src/server/vercel.ts`), and Vercel serves the pages.

## Design decisions

- **The server filters the data.** Students receive only their own record. The browser never gets the rest.
- **Class records are checked against a fixed layout.** `classRecordLayout.ts` lists the columns. If a sheet has other headers, the app shows an error instead of wrong grades.
- **Row 2 holds the maximum scores and weights.** They differ between classes, so they are never written in the code. A maximum of 0 means the exam was not given.
- **A blank cell is not 0.** Blank is `null`. A student with only blank scores is dropped.
- **A student dropped from one class can still log in for another.**
- **Google reads are shared for 30 seconds.** Google allows 60 reads a minute, and a whole class may log in together.
- **Logins are signed tokens, not a list on the server.** Vercel runs several server copies that share no memory. Logging out only clears the browser; a copied token works until it expires.
- **Submissions are saved one at a time on each server copy.** Two copies could still save the same student twice at the same moment. Nothing is lost, and the app shows one of the two rows.
- **Times are saved in Philippine time.** Vercel runs in UTC.
- **Remarks are sent to Google as `RAW`.** Text such as `=A1` stays text and never runs as a formula.
- **The login lock counts by device and username.** One person cannot lock everyone else out. The count is read after the credentials load, with no waiting before it is updated, so parallel guesses cannot skip the limit.
- **Surnames are compared without case, accents, spaces or suffixes.** Admin passwords must match exactly.
- **`HttpError` messages are shown to users.** Any other error is logged on the server, and the user sees a general message.
- **Private files are blocked in `vite.config.ts`.** The development server would otherwise serve `.env` and `secrets`.
