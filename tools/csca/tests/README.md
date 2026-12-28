# Browser tests of the academy (not published)
Need Playwright, the site served on http://127.0.0.1:8731 and, for journey.js and sync.js, a local Postgres with supabase_run_once.sql applied
(with stand-ins for the auth schema and roles) behind PostgREST. The secret in the files belongs to that local server only.
- journey.js  one student from sign-up to coming back on a clean device: `LG=ar|en|zh W=360…1440 TH=light|dark`
- sync.js     two devices and one e-mail account
- contrast.js text contrast and unnamed controls on every page: `LG= TH= PART= OF=`
