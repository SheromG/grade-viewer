# Deploy to Vercel

First finish [google-sheets.md](google-sheets.md) and make sure `npm run check` shows `OK` on every line.

Surname passwords are not safe on a public site. Give students random passwords before you share the address.

## 1. Put the code on GitHub

1. On https://github.com/new, create a **private** repository. Do not add a README.
2. In the app folder, run:

   ```powershell
   git init -b main
   git add .
   git status
   ```

3. Read the list. It must not contain `.env` or `secrets`. If it does, stop.
4. Run these with your own repository address:

   ```powershell
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR-NAME/grades-viewer.git
   git push -u origin main
   ```

5. Open the **Actions** tab on GitHub. The `CI` run should turn green.

## 2. Create the Vercel project

1. On https://vercel.com/new, import the repository. Leave the build settings as they are; `vercel.json` sets them.
2. Before you choose **Deploy**, add these under **Environment Variables**:

   | Name | Value |
   | --- | --- |
   | `GOOGLE_KEY_JSON` | Everything inside `secrets/google-key.json` |
   | `SESSION_SECRET` | The result of the command below |
   | `CREDENTIALS_SHEET`, `SUBMISSIONS_SHEET` | Same as in your `.env` |
   | `CLASS_SHEET_1`, `CLASS_SHEET_2` and so on | Same as in your `.env` |

   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   ```

   Do not add `GOOGLE_KEY_FILE`. Limit the variables to **Production**, so preview sites cannot read real grades.
3. Choose **Deploy**.

## 3. Limit login attempts

The app locks a username after 5 wrong tries, but each Vercel server copy counts separately. In the project, open **Firewall** and add a rate limit rule for the path `/api/login`, by IP address. Students on school Wi-Fi can share one address, so do not set it too low.

## 4. Test

1. Log in as admin and check every section.
2. Log in as a student and submit once. Check the row in the submissions sheet, then delete it.

## Later

- **Update the app:** push to `main`. Vercel runs the type check and tests first, and keeps the old version if they fail.
- **Add a class:** add its `CLASS_SHEET_` variable in Vercel, then redeploy.
- **Log everyone out:** change `SESSION_SECRET`, then redeploy.
- **Problems:** open **Logs** in the Vercel project.
