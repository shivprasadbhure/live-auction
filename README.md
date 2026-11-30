# Live Auction — IPL simulator (v0.1)
A local Wi-Fi, virtual-money multiplayer auction. Java 21 + Spring Boot, React + Vite, native WebSockets. 3–8 participants and a separate auctioneer.

## Start on Windows / VS Code
Install JDK 21, Maven 3.9+, Node.js 22.12+ and Git. Open two terminals in this folder.

Terminal 1:
```powershell
cd backend
mvn spring-boot:run
```
Terminal 2:
```powershell
cd frontend
npm install
npm run dev
```
Open the Vite URL (usually http://localhost:5173). Host a room. Run `ipconfig` and share `http://<host IPv4>:5173` with phones on the same trusted Wi-Fi. Allow Node on the Windows private-network firewall if prompted. Avoid guest networks that isolate clients. Internet is needed for the first dependency installation; no external runtime services are used. Do not expose either port to the public internet.

Each phone joins with room code/password and franchise. Admin approves everyone, participants mark ready, admin starts. Bid using the next allowed price; every accepted bid resets the 10-second timer. Sales settle once and appear in squads. Pause/resume, reauction unsold once, CSV results and same-tab reconnect are supported. Exit discards the local session token; do not use Exit if you intend to reconnect. Refresh the same tab instead.

## Verification without Maven
From the root, `javac -d out backend/src/main/java/com/iplauction/Engine.java backend/src/main/java/com/iplauction/Players.java backend/src/test/java/com/iplauction/EngineCheck.java` then `java -cp out com.iplauction.EngineCheck`.

## Scope / limitations
The starter uses in-memory rooms, no persistence or H2 yet. Restart loses rooms. Room passwords are held in memory and LAN traffic is plaintext HTTP; use trusted private networks only. Native WebSockets send state snapshots rather than STOMP events. The backend remains authoritative. All 80 player names are a curated illustrative 2024 roster selection, not independently verified in this environment; base prices (₹2 crore or ₹50 lakh) and bid tiers are simulation values, not official auction data. ₹120 crore purse, 10-player cap and four overseas slots are simulation settings. Initials replace portraits/logos until assets with suitable permissions are obtained. No QR, configurable timer, production build packaging, room recovery, Redis or Docker yet. No real payments. This is an unofficial fan project.

