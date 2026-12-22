# Connect the app to Google Sheets

## 1. Upload the Excel files

1. Open https://drive.google.com and create a folder, such as `Class Records`.
2. Drag your class record files into it. If you have no credentials or submissions sheet yet, create two empty Google Sheets named `Credentials` and `Submissions`. The app fills them in.
3. Double-click each class record to open it in Google Sheets.
4. Choose **File > Save as Google Sheets**. A new copy opens. Use this copy from now on.
5. Check that the title of the copy is still like `3-1 DCIT 26 Class Records`. The app uses the title as the section name.
6. Delete the uploaded `.xlsx` files from Drive so nobody edits the wrong copy.

## 2. Create the key

1. Open https://console.cloud.google.com and sign in.
2. Open the project list at the top, choose **New project**, name it `Grades Viewer` and create it. Make sure it is selected.
3. Search for **Google Sheets API**, open it and choose **Enable**.
4. Open **IAM & Admin > Service Accounts** and choose **Create service account**. Name it `grades-viewer`. Skip the optional steps.
5. Open the new account, then **Keys > Add key > Create new key > JSON**. A file is downloaded.
6. In the app folder, create a folder named `secrets`. Move the file there and rename it `google-key.json`.

The key works like a password. Never send it to anyone. If it leaks, delete it on the same **Keys** page and create a new one.

## 3. Share the sheets with the app

Copy the service account's email. It ends with `.iam.gserviceaccount.com`. In each Google Sheet, choose **Share** and paste the email:

| Sheet | Role |
| --- | --- |
| Each class record | Viewer |
| Credentials | Editor |
| Submissions | Editor |

Turn off **Notify people**. Keep **General access** on **Restricted**: the credentials sheet holds every password.

## 4. Put the links in .env

1. In the app folder, create a file named `.env`.
2. Put this in it. For each sheet, copy the address from the browser and paste it after the `=`:

   ```ini
   GOOGLE_KEY_FILE=secrets/google-key.json

   CREDENTIALS_SHEET=https://docs.google.com/spreadsheets/d/.../edit
   SUBMISSIONS_SHEET=https://docs.google.com/spreadsheets/d/.../edit

   CLASS_SHEET_1=https://docs.google.com/spreadsheets/d/.../edit
   CLASS_SHEET_2=https://docs.google.com/spreadsheets/d/.../edit
   ```

3. For a new class, add another line, such as `CLASS_SHEET_6=`.
4. Save the file.

## 5. Check and start

```powershell
npm run check
```

Every line should say `OK`. A line with `PROBLEM` says what to fix. The check only reads, so also submit once as a student to confirm that saving works.

If the credentials sheet is empty, run `npm run credentials` to create the logins.

Then stop the app with `Ctrl+C` and start it again.

## Good to know

- Changes in Google Sheets can take up to 30 seconds to reach the app. Refresh the page after that.
- Keep the class records and lists in the first tab of each sheet.
- Do not rename a class record after students submit. Submissions are matched by section name.
- To add new students to the credentials, run `npm run credentials`.
