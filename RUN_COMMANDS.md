# Run Commands — Carebrew Portals

This file lists the commands to install dependencies and run every portal (and the Website) in development mode.

Every portal has a `client/` (Vite + React) and a `server/` (NestJS).
`HOSPITAL-MANAGEMENT-PORTAL` currently has only a client.

---

## 1. One-time install (all portals + Website)

Run once from the repo root:

```bash
cd /Users/datacaffe.ai/Documents/Manas/test/carebrew-new
for d in AGENCY-PORTAL DOCTOR-PORTAL HOSPITAL-ADMIN-PORTAL HOSPITAL-MANAGEMENT-PORTAL INSURANCE-PORTAL PATIENT-PORTAL SUPER-ADMIN-PORTAL UNIFIED-PORTAL; do
  [ -f "$d/client/package.json" ] && (cd "$d/client" && npm install)
  [ -f "$d/server/package.json" ] && (cd "$d/server" && npm install)
done
(cd Website && npm install)
```

Re-run `npm install` only when `package.json` changes.

---

## 2. Website (Next.js, at repo root)

```bash
cd /Users/datacaffe.ai/Documents/Manas/test/carebrew-new/Website
npm install
npm run dev
```

---

## 3. Per-portal dev commands

Run the server and client in **two separate terminals** for each portal.

### AGENCY-PORTAL
```bash
cd AGENCY-PORTAL/server && npm run start:dev
```
```bash
cd AGENCY-PORTAL/client && npm run dev
```

### DOCTOR-PORTAL
```bash
cd DOCTOR-PORTAL/server && npm run start:dev
```
```bash
cd DOCTOR-PORTAL/client && npm run dev
```

### HOSPITAL-ADMIN-PORTAL
```bash
cd HOSPITAL-ADMIN-PORTAL/server && npm run start:dev
```
```bash
cd HOSPITAL-ADMIN-PORTAL/client && npm run dev
```

### HOSPITAL-MANAGEMENT-PORTAL (client only)
```bash
cd HOSPITAL-MANAGEMENT-PORTAL/client && npm run dev
```

### INSURANCE-PORTAL
```bash
cd INSURANCE-PORTAL/server && npm run start:dev
```
```bash
cd INSURANCE-PORTAL/client && npm run dev
```

### PATIENT-PORTAL
```bash
cd PATIENT-PORTAL/server && npm run start:dev
```
```bash
cd PATIENT-PORTAL/client && npm run dev
```

### SUPER-ADMIN-PORTAL
```bash
cd SUPER-ADMIN-PORTAL/server && npm run start:dev
```
```bash
cd SUPER-ADMIN-PORTAL/client && npm run dev
```

### UNIFIED-PORTAL
```bash
cd UNIFIED-PORTAL/server && npm run start:dev
```
```bash
cd UNIFIED-PORTAL/client && npm run dev
```

---

## 4. Notes

- Clients use **Vite** → `npm run dev`
- Servers use **NestJS** → `npm run start:dev` (hot-reload)
- For production build: `npm run build` then `npm run start:prod` (server) / `npm run preview` (client)
