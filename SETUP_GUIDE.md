# SyncAll App Setup Guide

Complete setup instructions for running the SyncAll mobile app.

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (or use npx)
- iOS Simulator (Mac only) or Android Emulator
- Physical device with Expo Go app (optional)

## Step 1: Install Dependencies

```bash
cd syncall-app
npm install
```

## Step 2: Configure API URL

Edit `src/services/api.ts` to set the correct API base URL:

### For iOS Simulator
```typescript
return 'http://localhost:5000/api';
```

### For Android Emulator
```typescript
return 'http://10.0.2.2:5000/api';
```

### For Physical Device
1. Find your computer's local IP address:
   - **Windows**: Open Command Prompt, run `ipconfig`, look for IPv4 Address
   - **Mac/Linux**: Open Terminal, run `ifconfig`, look for inet address
   
2. Update the API URL:
   ```typescript
   return 'http://192.168.1.XXX:5000/api'; // Replace XXX with your IP
   ```

3. Ensure your phone and computer are on the same Wi-Fi network

## Step 3: Start Backend Server

Make sure the backend server is running:

```bash
cd ../syncall-server
npm install
npm run dev
```

The server should be running on `http://localhost:5000`

## Step 4: Start Expo Development Server

```bash
cd syncall-app
npm start
```

This will:
- Start the Metro bundler
- Open Expo DevTools in your browser
- Display a QR code

## Step 5: Run on Device/Emulator

### Option 1: iOS Simulator (Mac only)
```bash
npm run ios
```

### Option 2: Android Emulator
```bash
npm run android
```

### Option 3: Physical Device
1. Install **Expo Go** app:
   - iOS: [App Store](https://apps.apple.com/app/expo-go/id982107779)
   - Android: [Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. Scan the QR code displayed in terminal
3. App will load on your device

## Troubleshooting

### Cannot Connect to Backend

**Problem**: App shows network errors or cannot fetch data

**Solutions**:
1. Verify backend is running on port 5000
2. Check API_BASE_URL in `src/services/api.ts`
3. For physical device:
   - Use computer's IP address (not localhost)
   - Ensure same Wi-Fi network
   - Check firewall settings
   - Try disabling VPN

### Android Emulator Connection Issues

**Problem**: Android emulator cannot reach localhost

**Solution**: Use `10.0.2.2` instead of `localhost` in API URL

### iOS Simulator Connection Issues

**Problem**: iOS simulator cannot connect

**Solutions**:
1. Use `localhost` or `127.0.0.1`
2. Ensure backend is running
3. Check if port 5000 is available

### Metro Bundler Issues

**Problem**: App won't load or shows bundling errors

**Solutions**:
```bash
# Clear cache and restart
expo start -c

# Or delete node_modules and reinstall
rm -rf node_modules
npm install
expo start
```

### Notification Permission Issues

**Problem**: Notifications not working

**Solutions**:
1. Grant permission when prompted
2. Check device settings:
   - iOS: Settings > Notifications > SyncAll
   - Android: Settings > Apps > SyncAll > Notifications
3. Restart the app after granting permission

### TypeScript Errors

**Problem**: TypeScript compilation errors

**Solutions**:
```bash
# Clear TypeScript cache
rm -rf .expo
rm -rf node_modules/.cache
npm start
```

## Development Tips

### Hot Reloading
- Changes to code automatically reload the app
- Shake device or press `r` in terminal to reload manually

### Debugging
- Use React Native Debugger
- Check Metro bundler logs in terminal
- Use `console.log()` for debugging

### Testing on Multiple Devices
- Use Expo Go on multiple devices simultaneously
- All devices connect to same development server

## Building for Production

### Create Production Build

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build for Android
eas build --platform android

# Build for iOS
eas build --platform ios
```

### Update Production API URL

Before building, update `src/services/api.ts`:

```typescript
const API_BASE_URL = 'https://your-production-api.com/api';
```

## Environment-Specific Configuration

### Development
- Uses local backend server
- Hot reloading enabled
- Debugging tools available

### Production
- Uses production API
- Optimized builds
- No debugging tools

## Common Commands

```bash
# Start development server
npm start

# Start on iOS
npm run ios

# Start on Android
npm run android

# Clear cache
expo start -c

# Check for updates
npx expo install --check

# Update dependencies
npm update
```

## Next Steps

1. ✅ Backend server running
2. ✅ API URL configured
3. ✅ App running on device/emulator
4. ✅ Test registration and login
5. ✅ Create test events
6. ✅ Test notifications

## Support

For more help:
- Check [Expo Documentation](https://docs.expo.dev/)
- Review [React Native Documentation](https://reactnative.dev/)
- See main [README.md](../README.md)
