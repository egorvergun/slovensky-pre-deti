# Slovenský pre deti

A web app that teaches Slovak vocabulary to children who speak Ukrainian. Children listen to words, find pictures, build words from letters and say them aloud. Teachers run a class, see who practises and which words are hard, and add their own topics.

It started as my bachelor's project at the Technical University of Košice and has since been rebuilt.

![Home page](docs/home.png)

## What it does

**For children**
- 7 topics with 70 illustrated words, split into two-colour syllables like in a Slovak primer (šlabikár)
- 4 games per topic: word cards, find the picture, build the word, say it
- Stars for each game, a daily streak, and review of words that are due (Leitner spaced repetition)
- Works without an account; an account saves progress

**For teachers**
- A class that children join with a code
- A class register of the last 14 days, the hardest words, and each child's results
- Own topics with pictures, visible only to that class

The interface is in Slovak and Ukrainian and works on phones and with a keyboard.

| Topics | Game | Class |
|---|---|---|
| ![Topics](docs/topics.png) | ![Game](docs/game.png) | ![Class](docs/class.png) |

## Run it

You need [Node.js](https://nodejs.org) 20 or newer. No database installation is needed.

**Windows:** double-click `start.bat`.

**Any system:**

```bash
npm install
npm run build
npm start
```

Open http://localhost:3000. The home page has buttons that open a demo class or a demo pupil without registration.

For development use `npm run dev`. To use a PostgreSQL server, set `DATABASE_URL` in `.env.local` (see `.env.example`).

## How it is built

- **Next.js 15 and React 19.** Pages are rendered on the server; only the games and forms run in the browser.
- **PostgreSQL.** Locally it runs inside the app through [PGlite](https://pglite.dev); with `DATABASE_URL` the same SQL runs on a server.
- **Sessions** are random tokens in an httpOnly cookie. The database stores only their hash.
- **Web Speech API** reads words aloud and recognises pronunciation. A word is accepted at 70% similarity or more (Levenshtein distance).

```mermaid
erDiagram
  users ||--o| classes : teaches
  classes |o--o{ users : "has pupils"
  users ||--o{ sessions : has
  users ||--o{ results : plays
  users ||--o{ word_progress : learns
  users |o--o{ topics : creates
  users ||--o{ images : uploads
  topics ||--o{ words : contains
  topics |o--o{ results : "is played in"
  words ||--o{ word_progress : "is tracked in"
```

| Folder | Contents |
|---|---|
| `src/app` | Pages and API routes |
| `src/components` | Games, forms and shared elements |
| `src/lib` | Database, sign-in, learning rules, translations |
| `tests` | Tests of learning rules, access rights and the API |

## Tests

```bash
npm run build
npm test
```

## Browser support for speech

Speech recognition works in Chrome and needs an internet connection. Reading aloud needs a Slovak voice; Edge has one built in, elsewhere it depends on the system. The other games work without either.
