# PB-Tracker

PB-Tracker is a gym workout log for you and your friends. Record the exercises you did, the reps in each set, and how each set felt. Keep a workout for yourself or share it with a link.

**Project status:** In development. The repository is at the initial setup stage. The workout editor, accounts, and public sharing described below are planned.

## What you'll be able to log

- **Workout:** Give it a title such as *Legs Workout*, *Chest*, *Push*, or *Pull*. Add a description if useful.
- **Exercise:** Add movements like Squat and Lunges. Attach an optional reference video link that opens directly from the workout.
- **Set:** Record the rep count and choose **Easy**, **Medium**, or **Hard** for each set. The workout shows how many sets you logged for each exercise.

### Example workout

**Legs Workout** · Squat and lunge day

| Exercise | Set 1 | Set 2 |
| --- | --- | --- |
| Squat | 10 reps · Medium | 8 reps · Hard |
| Lunges | 12 reps · Easy | 10 reps · Medium |

## Sharing with friends

Each person manages their own workouts. Workouts start private. The owner can share a workout with a public, read-only link that opens without signing in. If the owner turns sharing off, the workout stops being accessible through that link.

## Repository layout

```text
PB-Tracker/
├── backend/    API, workout storage, and access rules
└── frontend/   Workout editor, history, and shared workout pages
```

The web app and API live in one repository. Local setup instructions will be added when both can run.

## First milestone

Build a complete workout logging flow: create a workout, add exercises and sets, save it, and reopen it with the same details. The next milestones are separate accounts, workout ownership, and public sharing.
