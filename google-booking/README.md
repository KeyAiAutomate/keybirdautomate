# Connect the booking page to Google Calendar

One-time setup, signed in to the Google account that should receive the bookings.

1. Open https://script.google.com/create and name the project `Website booking`.
2. Project Settings (gear) > tick **Show "appsscript.json" manifest file in editor**.
3. In the editor, replace all of `appsscript.json` and `Code.gs` with the files in this folder. Save.
4. Choose the `setup` function, press **Run**, and allow calendar access and sending email. Google warns that the app
   is unverified because it is your own script: Advanced > Go to Website booking.
5. **Deploy > New deployment > Web app**. Execute as: **Me**. Who has access: **Anyone**. Deploy, then
   copy the URL ending in `/exec`.
6. Vercel > the project > Settings > Environment Variables: add `BOOKING_SCRIPT_URL` with that URL
   (Production), save, then redeploy. Keep the URL private: whoever has it can create bookings.

Until step 6 is done, bookings arrive by email as calendar invitations that need confirming by hand.

The same script counts visits and emails you about them (`api/visit.js`). Open the site once with
`?me=1` on your own devices so your visits are left out; `?me=0` undoes it.

Opening hours, closed days and call length are at the top of `api/booking.js`.
After editing `Code.gs`, publish it with Deploy > Manage deployments > Edit > New version (same URL).
