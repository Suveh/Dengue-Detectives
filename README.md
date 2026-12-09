# Dengue Detectives

A trilingual (English, Sinhala, Tamil) web app for the Dengue Detectives school project.
Mixed groups earn points every month for dengue-prevention tasks. Zone leaders log weekly
zone checks, the teacher-in-charge approves points, and a dashboard shows the leaderboard and awards.

Built with React (Vite) and Firebase (Authentication + Cloud Firestore), and it runs on the free Spark plan.

**Live app:** https://dengue-detectives.web.app

## What's in it

| Who | What they can do |
|---|---|
| Student | See the group's points and rank; do the monthly tasks; take the quiz; play “Spot the breeding site”; submit proof with a photo |
| Zone leader | Everything a student can do, plus log the weekly zone check (spots found and cleared, with a photo) |
| Teacher-in-charge | Approve or reject submissions, change points, undo a decision; log zone checks |
| Admin | Manage groups and zones, monthly tasks (titles in three languages), and people's roles and groups |
| Everyone | Dashboard: KPIs, leaderboard (month/year), spots per zone, monthly trends, monthly badge and year-end awards |

Rules built in:
- **One score per mixed group.** Every task counts for the whole group.
- **Teacher approves every point**, except the quiz and game, which score themselves. They count once per person per month, and any later attempt is a practice round.
- **Child-safe.** Only first names are used, photos are of places only (the app reminds people every time), and photos are shrunk to around 100 KB.
- **Zone checks are weekly**, while points and awards run monthly.

## Run it on your computer

You need Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local     # Windows: copy .env.example .env.local
npm run dev
```

Fill in the `VITE_FIREBASE_*` values in `.env.local` (see **Connect Firebase** below). Never commit `.env.local`:
it is listed in `.gitignore`.

Open the address it prints (usually http://localhost:5173). If you leave the values empty, the app runs in
**demo mode**: it uses a full year of sample data saved only in your browser, and you sign in by picking a person.
Admins can use **Manage → Reset demo data** to start the demo again.

## Connect Firebase (live mode)

1. Go to https://console.firebase.google.com, choose **Add project** and create the project. Google Analytics is not needed.
2. **Build → Authentication → Get started → Email/Password → Enable.**
3. **Build → Firestore Database → Create database**, choose a nearby location (e.g. `asia-south1`, Mumbai), and start in **production mode**.
4. **Project settings → Your apps → Web (</>)**: register the app and copy the config values.
5. Copy `.env.example` to `.env.local` and fill in the four values.
6. Install the Firebase tools and publish the security rules:
   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use --add          # pick your project
   firebase deploy --only firestore:rules
   ```
7. Run `npm run dev`, choose **Create account** and sign up. This first account starts as a student.
8. **Make yourself admin:** in the Firebase console open **Firestore → users → (your user id)** and change
   `role` from `student` to `admin`. Then reload the app.
9. In **Manage**:
   - **Tasks → Add the standard tasks**
   - **Groups → Add group** for each mixed group, with its zone letter and place
   - **People**, once students have signed up: set each person's group and role (zone leader, teacher)

## Put it online

```bash
npm run build
firebase deploy                  # website and security rules
# or only one part:
firebase deploy --only hosting
firebase deploy --only firestore:rules
```

The app is then live at `https://<your-project-id>.web.app`. To use your own domain (for example a `.org.lk`), go to
**Hosting → Add custom domain** and follow the DNS steps. Firebase provides the SSL certificate for free.

## Keeping within the free plan

- Photos are stored as small images in the `photos` collection, so Cloud Storage (which needs the Blaze plan) is not used.
- The app reads the current year's submissions when someone opens it. For one school of about 100 students,
  that is far below the Spark limit of 50,000 reads a day. If the app grows to many schools,
  add a monthly summary document so the dashboard reads less.

## Project layout

```
src/
  App.jsx            menu, sign-in state, page switching (#home, #dashboard, #zone-check, #approvals, #manage, #quiz, #game)
  i18n.js            all interface text in English, Sinhala and Tamil
  content.js         standard tasks, the 32-question quiz bank and the game objects and scenes (three languages)
  Scene.jsx          the three game pictures (schoolyard, home garden, canteen)
  data/local.js      demo store (browser storage)
  data/firebase.js   live store (Firebase)
  data/seed.js       demo data
  lib/stats.js       leaderboard, KPIs, awards
  pages/             one file per screen
firestore.rules      who may read and write what
```

## Photo credit

The photo of old tyres on the sign-in page (`public/hero.webp`, `public/hero-800.webp`) is a free stock photo from
**PAKUTASO**: https://www.pakutaso.com/en/20220701207post-41796.html. The app shows the credit "Photo: PAKUTASO"
on the photo. The full-size original is kept out of this repository, because PAKUTASO's terms do not allow
redistributing the image file itself. See `design/CREDITS.md`.

Only use photos you took yourselves or that have a free licence (public domain, Unsplash, Pexels), never photos
from news or organisation websites.

## Before using it with a real school

- Ask Sinhala and Tamil speakers to check the translations in `src/i18n.js` and `src/content.js`.
- Ask the school for permission and get parents' consent, as the slides say.
- The security rules stop students from approving their own work or giving themselves extra points.
  They cannot stop someone from submitting a quiz score without taking the quiz, so the teacher should keep an eye on unusual scores.
