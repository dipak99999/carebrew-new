================================================================================
                    ⚠️  IMPORTANT - READ THIS FIRST  ⚠️
================================================================================

YOUR ERROR: "TypeScript enum is not supported in strip-only mode"

WHY IT HAPPENS:
- You're trying to run TypeScript files (.ts) directly
- Node.js can't handle TypeScript enums without compilation
- YOU MUST BUILD FIRST!

================================================================================
                        ✅  EASY FIX (3 STEPS)
================================================================================

STEP 1: Setup Database (one time only)
---------------------------------------
Double-click this file:
    → setup-database.bat

Or run in Command Prompt:
    mysql -u root -pNidhi@12389 < setup-database.sql


STEP 2: Build the Project (REQUIRED!)
--------------------------------------
Double-click this file:
    → BUILD-AND-RUN.bat

This will:
- Compile TypeScript to JavaScript
- Start the server automatically


STEP 3: Verify It's Working
----------------------------
You should see:
    "Nest application successfully started"

Then open browser:
    http://localhost:3000/api/v1


================================================================================
                      📋  COMMAND LINE METHOD
================================================================================

If you prefer command line:

1. Open Command Prompt
2. Navigate to server folder:
   cd d:\Personal\carebrew\PATIENT-PORTAL\server

3. Build (MUST DO THIS!):
   npm run build

4. Run:
   npm run start:prod


================================================================================
                        ❌  COMMON MISTAKES
================================================================================

DON'T run these (they will fail):
    ✗ npm run start:dev    (tries to run .ts files directly)
    ✗ nest start           (tries to run .ts files directly)
    ✗ node src/main.ts     (tries to run .ts files directly)

DO run these instead:
    ✓ npm run build        (compiles first)
    ✓ npm run start:prod   (runs compiled code)
    ✓ BUILD-AND-RUN.bat    (does both automatically)


================================================================================
                          🎯  BATCH FILES
================================================================================

Just double-click any of these:

    BUILD-AND-RUN.bat       → Builds + Runs server (RECOMMENDED)
    setup-database.bat      → Creates MySQL database
    start-dev.bat           → Quick start script
    fix-and-start.bat       → Clean build + start


================================================================================
                        📚  DOCUMENTATION
================================================================================

    START_HERE.md           → Detailed step-by-step guide
    DATABASE_SETUP.md       → Database setup instructions
    TROUBLESHOOTING.md      → Fix common errors


================================================================================
                          💡  KEY POINTS
================================================================================

1. ALWAYS build before running!
   - TypeScript (.ts) → JavaScript (.js)
   - This is REQUIRED, not optional

2. Use the batch files
   - They handle everything automatically
   - Just double-click and go

3. Database must exist
   - Run setup-database.bat first
   - Only need to do this once


================================================================================
                        🆘  STILL STUCK?
================================================================================

Check these:
1. Is MySQL running?
   - Run: net start | find "MySQL"
   - Start it: net start MySQL80

2. Does database exist?
   - Run: mysql -u root -pNidhi@12389 -e "SHOW DATABASES;"
   - Should see "carebrew_patient"

3. Did you build?
   - Run: npm run build
   - Must succeed before running server

4. Is port 3000 free?
   - Run: netstat -ano | findstr :3000
   - Kill process if needed


================================================================================
                      🚀  READY TO START!
================================================================================

The EASIEST way:
1. Double-click: setup-database.bat     (one time)
2. Double-click: BUILD-AND-RUN.bat      (every time)

That's it!

================================================================================
