# Quick Start on Android Studio

## Automatic Launch on Android Emulator

Now when you run `npm start`, it will automatically launch on Android Studio emulator!

## Steps

### 1. Start Android Emulator First

1. Open **Android Studio**
2. Go to **Device Manager** (or **Tools** → **Device Manager**)
3. Click **▶️ Play** button to start your emulator
4. Wait for emulator to fully boot (home screen visible)

### 2. Start Backend Server

Open a terminal:

```bash
cd syncall-server
npm run dev
```

Keep this terminal running. Backend should be on `http://localhost:5000`

### 3. Start Frontend (Auto-launches on Android)

Open a **new terminal**:

```bash
cd syncall-app
npm start
```

**That's it!** The app will automatically:
- Start Metro bundler
- Detect Android emulator
- Launch the app on emulator

## What Happens

When you run `npm start`:
1. ✅ Expo starts Metro bundler
2. ✅ Automatically detects running Android emulator
3. ✅ Builds and installs the app
4. ✅ Launches SyncAll on emulator

## If Emulator Not Detected

If Android emulator is not running, you'll see:
```
› Press a │ open Android
```

**Solutions:**
1. Make sure emulator is running (check Android Studio)
2. Wait a few seconds and press `a` manually
3. Or restart: `npm run android`

## Alternative Commands

```bash
# Auto-launch on Android (default now)
npm start

# Manual control (choose platform)
npm run start:dev

# Explicitly launch Android
npm run android

# Launch iOS (Mac only)
npm run ios
```

## Troubleshooting

### "No Android device found"

**Fix:**
1. Start Android emulator in Android Studio first
2. Wait for it to fully boot
3. Then run `npm start`

### App doesn't launch automatically

**Fix:**
1. Make sure emulator is running
2. Check if ADB can see device:
   ```bash
   adb devices
   ```
   Should show your emulator
3. Try: `npm run android` explicitly

### Backend connection fails

**Verify:**
1. Backend is running: `http://localhost:5000/api/health`
2. API URL in `src/services/api.ts` is: `http://10.0.2.2:5000/api`
3. Test in emulator browser: `http://10.0.2.2:5000/api/health`

## Quick Workflow

```bash
# Terminal 1: Backend
cd syncall-server
npm run dev

# Terminal 2: Frontend (auto-launches on Android)
cd syncall-app
npm start
```

That's all you need! 🚀
