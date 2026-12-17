# Openers

Openers is a powerlifting training log and meet planner built for HCDE 438 at the University of Washington. Lifters log their squat, bench press, deadlift, and accessory work, track their estimated one rep max (e1RM) for each lift over time, and see their DOTS score. All weights are in pounds (lb).

Live site: https://openers-ceeba.web.app/

A login that can be used for demonstration purposes is "user@mail.com", with password "password". This login has 8 weeks of pre populated session data, as well as a meet already added.

## Powerlifting terms

- **Openers**: in a meet, lifters get three attempts at each lift. The opener is the first attempt. It is usually a weight they are confident they can make, which is where the app's name comes from. The second and third attempts go heavier.
- **Total**: the sum of a lifter's best squat, bench press, and deadlift.
- **RPE (rate of perceived exertion)**: a 1 to 10 rating of how hard a set felt. RPE 10 means no more reps were possible, RPE 8 means about 2 more reps were left.
- **One rep max (1RM)**: the most weight a lifter can lift for a single rep.
- **Estimated 1RM (e1RM)**: a guess at a lifter's 1RM based on a lighter set, using the weight, reps, and RPE. It lets lifters track progress without testing a true max.
- **Accessory exercises**: other exercises, like rows or lunges, that support the three main lifts.
- **DOTS score**: a formula that adjusts a lifter's total for their bodyweight, so lifters of different sizes can be compared. A higher score is better.

## Features

### Done

- Email and password accounts with Firebase Authentication (sign up, log in, log out)
- Each user only sees their own data (enforced by Firestore security rules)
- Log a training session: date, bodyweight, and exercises with sets of weight, reps, and RPE
- Quick-add buttons for squat, bench press, and deadlift, with a live e1RM for each set
- Search accessory exercises from the wger exercise database
- Warning before leaving the log or edit page with unsaved changes, from the nav bar, a refresh, or closing the tab (the browser's Back button is not covered)
- Dashboard with the current e1RM for each lift and how much it changed over the last 4 or more weeks
- Progress chart of e1RM over time that covers all logged sessions, with one lift highlighted at a time
- Recent sessions list, with a button to show all sessions
- DOTS score from your total and latest bodyweight, with a men's or women's category saved to your profile
- DOTS comparison that shows where your score ranks among raw lifters in the OpenPowerlifting dataset
- Rest timer on the log session page with 2, 3, and 5 minute options
- View any past session from the sessions list, then edit it or delete it
- Meet planner with your meet's name, date, and weight class and a countdown to meet day, which you can edit or delete
- Suggested opener, second, and third attempts for each lift from your recent e1RM, with a planned total and a note when a lift has not been logged in over 8 weeks
- Meet day mode on the meet date: record each attempt as made (easy, good, or hard) or missed, get the next attempt suggested, and see your meet total
- Plate calculator that shows the plates for each side of the bar, and loads any suggested attempt with one click
- Deployed with Firebase Hosting

### Stretch goals

- Read-only share link so a coach can view your log

## Tech

- [React](https://react.dev) + [Vite](https://vite.dev)
- [Firebase Authentication](https://firebase.google.com/docs/auth) (Email/Password) and [Cloud Firestore](https://firebase.google.com/docs/firestore)
- [React Router](https://reactrouter.com)
- [Recharts](https://recharts.org) for the progress chart
- [date-fns](https://date-fns.org) for formatting and comparing dates
- [wger API](https://wger.de/en/software/api) for exercise search
- [OpenPowerlifting](https://www.openpowerlifting.org) data for the DOTS comparison

## Data

- `sessions`: one document per logged session with `userId`, `date`, `bodyweight`, `createdAt`, and a list of `exercises`. Each exercise has a `name`, a `lift` (`squat`, `bench`, `deadlift`, or `null` for accessories), a `wgerId`, and `sets` of `weight`, `reps`, and `rpe`.
- `profiles`: one document per user (the document ID is the user's ID) with `userId` and `sex`, used for the DOTS category.
- `meets`: one document per user (the document ID is the user's ID) with `userId`, `name`, `date`, and `weightClass` for their next meet.
- On meet day, the meet document also stores `results`: for each lift, a list of attempts with `weight`, `made`, and `feel` (`easy`, `good`, `hard`, or `null` for a miss).

## Calculations

- e1RM uses the Epley formula adjusted for RPE: `weight × (1 + (reps + (10 − RPE)) / 30)`. A set with no RPE counts as RPE 10, and a single at RPE 10 is just the weight.
- DOTS converts the total and bodyweight to kg and uses the standard men's or women's DOTS coefficients.
- Suggested attempts start from the best e1RM in the 4 weeks before the latest session for that lift. The opener is 90%, the second is 95%, and the third is 100%, each rounded to the nearest 5 lb.
- The DOTS comparison uses `src/dotsPercentiles.js`, which holds the 1st to 99th percentile DOTS for men and for women. The numbers come from the [OpenPowerlifting](https://www.openpowerlifting.org) data downloaded on December 12, 2026, using each lifter's best DOTS in raw full-power meets (squat, bench, and deadlift): 290,796 men and 135,677 women.
- On meet day, a missed attempt suggests the same weight again. A made attempt suggests about 6% more if it felt easy, 4% if good, and 2% if hard, rounded to the nearest 5 lb and always at least 5 lb more.
- The plate calculator assumes a 45 lb bar and 45, 35, 25, 10, 5, and 2.5 lb plates, and loads the heaviest plates first.

## Project structure

- `src/main.jsx`: Entry point that renders `App`
- `src/App.jsx`: Router, routes, page titles, and tracking the logged-in user
- `src/index.css`: Shared styles (cards, buttons, form fields)
- `src/firebase.js`: Sets up Firebase, exports `db` and `auth`, and loads sessions (`loadSessions`, `getOwnSession`)
- `src/calc.js`: The list of main lifts plus the e1RM, DOTS, attempt, and plate calculations
- `src/dotsPercentiles.js`: DOTS percentiles from OpenPowerlifting, used for the DOTS comparison
- `src/wger.js`: Loads the wger exercise list and searches it
- `src/NavBar.jsx` / `NavBar.css`: The top navigation bar, log out button, and unsaved-session warning
- `src/Login.jsx`, `src/Signup.jsx`, `src/Auth.css`: The log in and sign up pages
- `src/Dashboard.jsx` / `Dashboard.css`: The home page
- `src/StatCard.jsx`, `src/ProgressChart.jsx`, `src/RecentSessions.jsx`: Pieces of the dashboard
- `src/LogSession.jsx` / `LogSession.css`: The log session form
- `src/RestTimer.jsx`: The rest timer on the log session page
- `src/ExerciseCard.jsx`, `src/SetField.jsx`: One exercise and one set row in the log form
- `src/ExerciseSearch.jsx` / `ExerciseSearch.css`: Accessory exercise search
- `src/sets.js`: Helpers for checking and converting sets
- `src/SessionDetail.jsx` / `SessionDetail.css`: One past session, with edit and delete buttons (editing reuses the log session form)
- `src/MeetPlanner.jsx` / `MeetPlanner.css`: The meet planner page
- `src/MeetForm.jsx`, `src/MeetCountdown.jsx`: Adding or editing your meet, and the countdown card
- `src/MeetDay.jsx`: Meet day mode for recording attempts on the meet date
- `src/AttemptPlan.jsx`, `src/PlateCalculator.jsx`: Suggested attempts and the plate calculator
- `src/NotFound.jsx`: The page shown for unknown URLs
- `src/assets/`: Image assets
- `firebase.json`: Firebase Hosting config

## Running locally

1. Run `npm install`
2. Add your Firebase web config to `src/firebaseConfig.js`
3. Run `npm run dev`

## Deploying

1. Run `npx firebase login`
2. Run `npx firebase use --add` and pick your Firebase project (first time only)
3. Run `npm run build`
4. Run `npx firebase deploy --only hosting`
