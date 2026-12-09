# Openers

Openers is a powerlifting training log and meet planner built for HCDE 438 at the University of Washington. Lifters log their squat, bench press, deadlift, and accessory work, track their estimated one rep max (e1RM) for each lift over time, and see their DOTS score. All weights are in pounds (lb).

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
- Warning before leaving the log page with an unsaved session
- Dashboard with the current e1RM for each lift and how much it changed over the last 4 or more weeks
- Progress chart of e1RM over time that covers all logged sessions, with one lift highlighted at a time
- Recent sessions list
- DOTS score from your total and latest bodyweight, with a men's or women's category saved to your profile

### Planned

- Meet planner: meet name, date, and weight class with a countdown, suggested opener, second, and third attempts from your logged lifts, and a plate calculator (the page is a placeholder for now)
- Edit and delete past sessions
- Deploy with Firebase Hosting

### Stretch goals

- Compare your DOTS score against real meet results from the [OpenPowerlifting dataset](https://openpowerlifting.gitlab.io/opl-csv/)
- Rest timer between sets
- Read-only share link so a coach can view your log

## Tech

- [React](https://react.dev) + [Vite](https://vite.dev)
- [Firebase Authentication](https://firebase.google.com/docs/auth) (Email/Password) and [Cloud Firestore](https://firebase.google.com/docs/firestore)
- [React Router](https://reactrouter.com)
- [Recharts](https://recharts.org) for the progress chart
- [date-fns](https://date-fns.org) for formatting and comparing dates
- [wger API](https://wger.de/en/software/api) for exercise search

## Data

- `sessions`: one document per logged session with `userId`, `date`, `bodyweight`, `createdAt`, and a list of `exercises`. Each exercise has a `name`, a `lift` (`squat`, `bench`, `deadlift`, or `null` for accessories), a `wgerId`, and `sets` of `weight`, `reps`, and `rpe`.
- `profiles`: one document per user (the document ID is the user's ID) with `userId` and `sex`, used for the DOTS category.

## Calculations

- e1RM uses the Epley formula adjusted for RPE: `weight × (1 + (reps + (10 − RPE)) / 30)`. A set with no RPE counts as RPE 10, and a single at RPE 10 is just the weight.
- DOTS converts the total and bodyweight to kg and uses the standard men's or women's DOTS coefficients.

## Project structure

- `src/main.jsx`: Entry point that renders `App`
- `src/App.jsx`: Router, routes, page titles, and tracking the logged-in user
- `src/index.css`: Shared styles (cards, buttons, form fields)
- `src/firebase.js`: Sets up Firebase and exports `db` and `auth`
- `src/calc.js`: The list of main lifts plus the e1RM and DOTS calculations
- `src/wger.js`: Loads the wger exercise list and searches it
- `src/NavBar.jsx` / `NavBar.css`: The top navigation bar, log out button, and unsaved-session warning
- `src/Login.jsx`, `src/Signup.jsx`, `src/Auth.css`: The log in and sign up pages
- `src/Dashboard.jsx` / `Dashboard.css`: The home page
- `src/StatCard.jsx`, `src/ProgressChart.jsx`, `src/RecentSessions.jsx`: Pieces of the dashboard
- `src/LogSession.jsx` / `LogSession.css`: The log session form
- `src/ExerciseCard.jsx`, `src/SetField.jsx`: One exercise and one set row in the log form
- `src/ExerciseSearch.jsx` / `ExerciseSearch.css`: Accessory exercise search
- `src/sets.js`: Helpers for checking and converting sets
- `src/MeetPlanner.jsx`: A placeholder page for the meet planner
- `src/NotFound.jsx`: The page shown for unknown URLs
- `src/assets/`: Image assets
- `firebase.json`: Firebase Hosting config
