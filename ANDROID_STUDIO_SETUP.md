# Running SyncAll on Android Studio Emulator

Complete guide to run the app on Android Studio's Android emulator.

## Prerequisites

1. **Android Studio** installed
2. **Android SDK** configured
3. **Android Emulator** created
4. **Backend server** running

## Step 1: Install Android Studio

1. Download from: https://developer.android.com/studio
2. Install Android Studio
3. Open Android Studio and complete the setup wizard
4. Install Android SDK (API level 33 or higher recommended)

## Step 2: Create Android Virtual Device (AVD)

1. Open Android Studio
2. Click **"More Actions"** → **"Virtual Device Manager"**
   - Or go to: **Tools** → **Device Manager**
3. Click **"Create Device"**
4. Select a device (e.g., **Pixel 5** or **Pixel 6**)
5. Click **"Next"**
6. Select a system image:
   - Choose **API Level 33** or higher (recommended: **API 34**)
   - If not downloaded, click **"Download"**
7. Click **"Next"** → **"Finish"**

## Step 3: Start Android Emulator

1. In Android Studio, go to **Device Manager**
2. Click the **▶️ Play** button next to your AVD
3. Wait for emulator to boot (may take 1-2 minutes)
4. Emulator should show Android home screen

## Step 4: Configure API URL for Android Emulator

Edit `syncall-app/src/services/api.ts`:

```typescript
const getApiBaseUrl = () => {
  if (__DEV__) {
    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:5000/api'; // Android Emulator - use this!
    }
    return 'http://localhost:5000/api'; // iOS Simulator
  }
  return 'https://your-production-api.com/api';
};
```

**Important:** Android emulator uses `10.0.2.2` to access your computer's `localhost`.

## Step 5: Start Backend Server

Open a terminal and start your backend:

```bash
cd syncall-server
npm run dev
```

Backend should be running on `http://localhost:5000`

## Step 6: Start Expo Development Server

Open a **new terminal** and run:

```bash
cd syncall-app
npm start
```

This will:
- Start Metro bundler
- Show a QR code
- Display options to run on different platforms

## Step 7: Run on Android Emulator

### Option A: Using Expo CLI (Recommended)

In the terminal where `npm start` is running, press:
```
a
```
This will automatically detect and launch on the Android emulator.

### Option B: Using Command Line

```bash
cd syncall-app
npm run android
```

Or:
```bash
npx expo start --android
```

### Option C: Manual Connection

1. Make sure Android emulator is running
2. In Expo terminal, you should see:
   ```
   › Press a │ open Android
   ```
3. Press `a` to open on Android

## Step 8: Verify Connection

Once the app loads on the emulator:

1. **Check backend connection:**
   - Try to register/login
   - If you see network errors, verify:
     - Backend is running on port 5000
     - API URL is set to `http://10.0.2.2:5000/api`
     - Emulator is running

2. **Test features:**
   - Register a new account
   - Login
   - Create events
   - View calendar

## Troubleshooting

### Problem: "Could not connect to development server"

**Solutions:**
1. Verify emulator is running
2. Check if Metro bundler is running (`npm start`)
3. Try restarting Metro: `expo start -c`
4. Check firewall settings

### Problem: "Unable to resolve module"

**Solutions:**
```bash
cd syncall-app
rm -rf node_modules
npm install
expo start -c
```

### Problem: Backend connection fails

**Solutions:**
1. Verify backend is running: `http://localhost:5000/api/health`
2. Check API URL in `src/services/api.ts`:
   - Should be: `http://10.0.2.2:5000/api` for Android emulator
3. Test in emulator's browser:
   - Open browser in emulator
   - Go to: `http://10.0.2.2:5000/api/health`
   - Should return: `{"success":true,"message":"Server is running"}`

### Problem: Emulator is slow

**Solutions:**
1. Enable hardware acceleration in AVD settings
2. Allocate more RAM (4GB+ recommended)
3. Use x86_64 system image (faster than ARM)

### Problem: "ADB not found" or "Android SDK not found"

**Solutions:**
1. Install Android SDK through Android Studio
2. Add to PATH (optional):
   ```bash
   # Windows
   set PATH=%PATH%;%LOCALAPPDATA%\Android\Sdk\platform-tools
   
   # Mac/Linux
   export PATH=$PATH:$HOME/Library/Android/sdk/platform-tools
   ```

### Problem: Expo Go not installing

**Solutions:**
1. The app should install automatically
2. If not, manually install Expo Go from Play Store in emulator
3. Or use development build instead of Expo Go

## Android Emulator Settings

### Recommended AVD Configuration

- **Device:** Pixel 5 or Pixel 6
- **System Image:** API 33 or 34 (Android 13/14)
- **Architecture:** x86_64 (for better performance)
- **RAM:** 4GB minimum, 8GB recommended
- **VM Heap:** 512MB
- **Graphics:** Hardware - GLES 2.0

### Enable Hardware Acceleration

1. In AVD settings, click **"Show Advanced Settings"**
2. Set **Graphics** to **Hardware - GLES 2.0**
3. This significantly improves performance

## Quick Start Commands

```bash
# Terminal 1: Start backend
cd syncall-server
npm run dev

# Terminal 2: Start Expo and run on Android
cd syncall-app
npm run android
```

## Testing Backend Connection from Emulator

1. Open browser in Android emulator
2. Navigate to: `http://10.0.2.2:5000/api/health`
3. Should see: `{"success":true,"message":"Server is running"}`

If this works, your API connection is configured correctly!

## Common Commands

```bash
# Start Expo dev server
npm start

# Run on Android emulator
npm run android
# or press 'a' in Expo terminal

# Clear cache and restart
expo start -c

# Check for issues
npx expo-doctor
```

## Next Steps

Once running:
1. ✅ Test registration
2. ✅ Test login
3. ✅ Create events
4. ✅ Test notifications
5. ✅ Test all features

Your app is now running on Android Studio emulator! 🎉
