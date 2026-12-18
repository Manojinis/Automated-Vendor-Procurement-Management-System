# Automated Vendor & Procurement Management System

College demonstration adapted from [ProcureSmart Vendor Management](https://github.com/KalvaMahesh17/ProcureSmart-Vendor-Management). React and Express use a local SQLite database.

## Run the prepared project

From the project folder in PowerShell:

```powershell
cd backend
npm.cmd start
```

Open http://127.0.0.1:5188 and sign in with **admin@procuresmart.com** and **admin123**. The server serves the compiled interface and API together. Press Ctrl+C in the server terminal to stop it.

## First setup on another computer

Install Node.js 22.23.2 or a compatible version with built-in node:sqlite. From the project folder:

```powershell
cd frontend
npm.cmd ci
npm.cmd run build
cd ../backend
npm.cmd ci
npm.cmd run seed
npm.cmd start
```

Seed only a new database. Copy the existing `backend/data/procurement.sqlite` file, with the server stopped, to preserve the current records. Set `SQLITE_PATH` to choose a different database. `PORT` overrides the default server port.

## Demonstration

Open Requests, choose a request with competing quotations, review the weights and select an offer to create an order. Open Deliveries to update the receipt and Analytics to see ordered spend. The local database explorer is available at `/db`. This project uses demonstration credentials and is intended for localhost.

The supplied diagnostic, `node backend/testE2E.js` from the project folder, creates a sample request, two quotations, an order and delivery on port 5188. Each run adds demonstration records.
