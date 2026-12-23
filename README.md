<div align="center">
  <img src="docs/assets/readme-hero.svg" alt="Cirrus EMS — One workspace across desktop and iPhone. Web App and iOS PWA." width="100%" />

  <br />
  <p><strong>Attendance, field jobs, work reports, pay estimates, and leave — straight from your browser.</strong></p>
  <p>The responsive Web &amp; iOS PWA deployment for Cirrus Marine Group's workforce.</p>

  <p>
    <a href="https://atten-web-umber.vercel.app/"><img src="https://img.shields.io/badge/LAUNCH_WEB_APP-32D5C0?style=for-the-badge&amp;logo=googlechrome&amp;logoColor=102D40" alt="Launch Cirrus EMS Web App" /></a>
    <a href="https://atten-install.vercel.app/"><img src="https://img.shields.io/badge/ANDROID_PORTAL-102D40?style=for-the-badge&amp;logo=android&amp;logoColor=32D5C0" alt="Open Cirrus EMS Android Portal" /></a>
  </p>
  <p>
    <img src="https://img.shields.io/badge/Flutter_Web-WASM-102D40?style=flat-square&amp;logo=flutter&amp;logoColor=32D5C0" alt="Flutter Web WASM" />
    <img src="https://img.shields.io/badge/PWA-iOS_Safari-102D40?style=flat-square&amp;logo=apple&amp;logoColor=32D5C0" alt="iOS Safari PWA" />
    <img src="https://img.shields.io/badge/Hosting-Vercel-102D40?style=flat-square&amp;logo=vercel&amp;logoColor=32D5C0" alt="Hosted on Vercel" />
    <img src="https://img.shields.io/badge/Responsive-PC_%2F_Mobile-0F766E?style=flat-square" alt="Responsive PC and Mobile" />
    <img src="https://img.shields.io/badge/Language-EN_%2F_TH_%2F_MS-0F766E?style=flat-square" alt="English, Thai and Bahasa Melayu" />
  </p>
  <p><a href="#the-web-app">The web app</a> &nbsp;·&nbsp; <a href="#from-visit-to-sign-in">Getting started</a> &nbsp;·&nbsp; <a href="#how-it-works">How it works</a> &nbsp;·&nbsp; <a href="#deployment-guide">Deployment guide</a></p>
</div>

---

## The web app

Cirrus EMS Web brings the full employee experience to desktop browsers and iPhones via Progressive Web App (PWA) — with no App Store install required.

<table>
  <tr>
    <td width="50%" valign="top"><h3>01 &nbsp;·&nbsp; Built for PC &amp; desktop</h3>Wide screens (<code>&ge; 1160px</code>) unlock a labeled <strong>Cirrus EMS</strong> sidebar with hover states and a centered two-column Attendance dashboard separating the 4-window timeline from today's activity.</td>
    <td width="50%" valign="top"><h3>02 &nbsp;·&nbsp; iPhone PWA ready</h3>Add to Home Screen in Safari for a full-screen app experience with camera capture, front/rear lens switching, and native HTML file picker overlays for report photos.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><h3>03 &nbsp;·&nbsp; Fast WebAssembly builds</h3>Compiled with <code>flutter build web --release --wasm</code> with automatic CanvasKit fallback and Web-specific rendering optimizations for smooth scrolling.</td>
    <td width="50%" valign="top"><h3>04 &nbsp;·&nbsp; Instant updates</h3><code>vercel.json</code> serves <code>index.html</code>, <code>flutter_bootstrap.js</code>, and <code>manifest.json</code> with <code>no-cache</code> headers while caching static assets immutably.</td>
  </tr>
</table>

## From visit to sign-in

<div align="center">
  <img src="docs/assets/readme-install-flow.svg" alt="Open the Cirrus EMS web app, add to Home Screen on iPhone, allow camera and GPS, and sign in with a company account" width="100%" />
</div>

> [!NOTE]
> Cirrus EMS requires a company account. On iOS, reopen the Home Screen PWA or refresh Safari once after a new release. Pay figures are estimates; the app requires an internet connection to sync with the EMS backend.

## How it works

<div align="center">
  <img src="docs/assets/readme-architecture.svg" alt="Flutter Web WASM hosted on Vercel Edge communicates over HTTPS CORS with the Cirrus EMS backend API" width="100%" />
</div>

This repository holds the compiled, deploy-ready static Web bundle (`build/web`) together with [`vercel.json`](vercel.json). Source code is developed in the Flutter app repository and exported here for Vercel deployment.

- **Backend API:** `https://api.cirrusgroupworkspace.com/api/v1/ems`
- **CORS:** The backend must allow the deployed Vercel origin (`https://atten-web-umber.vercel.app`)

## Deployment guide

### Local preview

```powershell
npx serve .
# or
python -m http.server 8080
```

Open `http://localhost:8080` in your browser.

### Updating the build

1. From the Flutter app repo, compile with `flutter build web --release --wasm`.
2. Sync `build/web` into this repository while preserving `.git`, `docs/`, `README.md`, and `vercel.json`.
3. Commit and push to `origin` (`YosSaGa/atten-web`) and `organization` (`Cirrusmarinegroup/atten-web`).
4. Deploy to Vercel production (`https://atten-web-umber.vercel.app/`).

### Project links

| Resource | Purpose |
| --- | --- |
| [Cirrus EMS Web App](https://atten-web-umber.vercel.app/) | Live desktop &amp; iOS PWA deployment |
| [Android Installation Portal](https://atten-install.vercel.app/) | Direct APK download portal for Android devices |
| [Cirrus EMS Mobile App](https://github.com/YosSaGa/cirrus-ems-app) | Flutter source repository |
| [`vercel.json`](vercel.json) | SPA rewrites and cache-control headers |

<div align="center">
  <br />
  <strong>CIRRUS EMS</strong><br />
  <sub>Built for the people behind the operation.</sub><br /><br />
  <sub>Cirrus Marine Group · Internal workforce operations</sub>
</div>
