# DeviceDesk

An IoT device and maintenance ticket tracker. Labs and offices lose track of which devices are faulty and whether anyone is fixing them. DeviceDesk keeps a device register and a ticket for each problem.

## Features
- Register and log in (JWT, hashed passwords)
- Add, edit, delete, search and filter devices
- Raise tickets and move them through Open, In progress and Resolved
- Dashboard with clickable count cards and a resolved-tickets progress bar
- Filter tickets by status and priority, and search by title
- Export the device list to CSV
- Light and dark mode
- Each user sees only their own data

## Technologies
MongoDB, Mongoose, Express, React, React Router, Axios, Vite, Node.js, Vitest, Supertest

## Architecture
```
React (client) --HTTP/JSON + JWT--> Express routes -> auth -> validation -> controller -> Mongoose -> MongoDB
```

## Setup
Requirements: Node.js 22.12 or newer, and MongoDB (local or a free Atlas cluster).

```bash
# Terminal 1
cd server
npm install
cp .env.example .env    # then set MONGO_URI and JWT_SECRET
npm run dev

# Terminal 2
cd client
npm install
cp .env.example .env
npm run dev
```
Open http://localhost:5173

## Tests
```bash
cd server && npm test
```
The first run downloads a temporary MongoDB, so it takes longer. Eight API tests cover authentication, validation, duplicates, data isolation and the ticket workflow.

## API
| Method | Path | Purpose |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Accounts |
| GET, POST | /api/devices | List (?search=&status=), create |
| PUT, DELETE | /api/devices/:id | Update, delete |
| GET, POST | /api/tickets | List (?status=), create |
| PATCH | /api/tickets/:id/status | Change status |
| GET | /api/stats | Dashboard counts |

## Screenshots
![Dashboard](docs/screenshots/dashboard.png)
![Devices](docs/screenshots/devices.png)
![Tickets](docs/screenshots/tickets.png)

## Known limitations
- The token is kept in localStorage, which a cross-site scripting bug could expose
- No rate limiting on login
- No pagination
- No roles; users cannot share devices
- Device status is not updated automatically from tickets
- No automated frontend tests

## AI development experience
Claude (Anthropic) generated the starting code, tests, styling and this README outline. I then used the Code0 VS Code extension for the tasks below.

[Write 3-4 lines in your own words: how Code0 helped, and where you had to correct it.]

## Tasks done with Code0
| # | Task | Prompt I gave | What Code0 produced | What I verified or fixed | Outcome |
|---|---|---|---|---|---|
| 1 | Understanding the request flow | [fill] | [fill] | [fill] | [fill] |
| 2 | Test for invalid ticket status | [fill] | [fill] | [fill] | [fill] |
| 3 | Warranty date field | [fill] | [fill] | [fill] | [fill] |
