# Cirrus EMS Web (PWA)

Deployable Flutter Web Release build for **Cirrus EMS** — responsive across **PC Desktop** (`AppSideNav`) and **Mobile / iPhone Safari PWA** (`AppBottomNav`).

- **Backend API:** `https://api.cirrusgroupworkspace.com/api/v1/ems`
- **Source Repo:** `attendance_app-main` (`flutter build web --release`)

## Local Preview
```powershell
npx serve .
# or
python -m http.server 8080
```
Open `http://localhost:8080` in your browser.

## Deploy to Vercel
1. Push this folder to a GitHub repo (or deploy directly via Vercel CLI: `vercel --prod`).
2. `vercel.json` is pre-configured with `no-cache` headers for `index.html`, `flutter_bootstrap.js`, `flutter_service_worker.js`, and `manifest.json` so users always receive updates immediately on refresh.
3. **Important (CORS):** Ensure `https://api.cirrusgroupworkspace.com` allows the deployed Vercel origin in CORS settings.

## Install on iPhone (iOS PWA)
Open the HTTPS Vercel URL in **Safari** → tap **Share** → **Add to Home Screen**.
