# Upgrading to Expo SDK 54.0.0

This guide will help you upgrade your SyncAll app from Expo SDK 49 to Expo SDK 54.

## What Changed

- **Expo**: `~49.0.15` → `~54.0.0`
- **React Native**: `0.72.6` → `0.76.5`
- **React**: `18.2.0` → `18.3.1`
- Updated all Expo packages to SDK 54 compatible versions
- Updated navigation and other dependencies

## Step-by-Step Upgrade

### 1. Backup Your Project

```bash
# Create a backup or commit your changes
git add .
git commit -m "Before upgrading to Expo 54"
```

### 2. Clean Install Dependencies

```bash
cd syncall-app

# Remove old dependencies
rm -rf node_modules
rm package-lock.json  # or yarn.lock if using yarn

# Install new dependencies
npm install
```

### 3. Clear Expo Cache

```bash
# Clear Expo cache
expo start -c

# Or manually clear
rm -rf .expo
rm -rf node_modules/.cache
```

### 4. Update Expo CLI (if needed)

```bash
npm install -g expo-cli@latest
# Or use npx (recommended)
npx expo@latest --version
```

### 5. Verify Installation

```bash
# Check versions
npx expo --version
npm list expo
```

You should see Expo SDK 54.0.0.

## Breaking Changes & Updates

### React Native 0.76 Changes

1. **New Architecture**: React Native 0.76 uses the new architecture by default
2. **TypeScript**: Updated type definitions
3. **Performance**: Improved performance and stability

### Updated Packages

- `expo-notifications`: `~0.20.1` → `~0.29.9`
- `@react-native-async-storage/async-storage`: `1.18.2` → `2.1.0`
- `@react-native-community/datetimepicker`: `7.6.2` → `9.0.4`
- `react-native-screens`: `~3.22.0` → `~4.4.0`
- `react-native-gesture-handler`: `~2.12.0` → `~2.20.2`

### Code Changes Required

#### 1. Check TypeScript Types

Some types may have changed. Run:

```bash
npx tsc --noEmit
```

Fix any type errors that appear.

#### 2. Update Expo Go on Your Device

**Important**: You must update Expo Go app on your physical device to version 54.0.0 or later.

- **iOS**: Update from App Store
- **Android**: Update from Play Store

#### 3. Test All Features

After upgrading, test:
- ✅ Authentication (Login/Register)
- ✅ Event creation
- ✅ Calendar view
- ✅ Notifications
- ✅ Navigation
- ✅ API calls

## Common Issues & Fixes

### Issue: "Expo Go version mismatch"

**Solution**: Update Expo Go app on your device to version 54.0.0+

### Issue: TypeScript errors

**Solution**: 
```bash
npm install --save-dev @types/react@~18.3.12 @types/react-native@~0.73.0
```

### Issue: Metro bundler errors

**Solution**:
```bash
expo start -c
# Clear cache and restart
```

### Issue: Navigation errors

**Solution**: Navigation packages are already updated. If issues persist:
```bash
npm install @react-navigation/native@latest @react-navigation/stack@latest @react-navigation/bottom-tabs@latest
```

### Issue: Notification permissions

**Solution**: The notification plugin is updated. Test permissions:
```typescript
import * as Notifications from 'expo-notifications';
// Should work with new version
```

## Verification Steps

1. **Check Expo Version**
   ```bash
   npx expo --version
   # Should show: 54.0.0 or higher
   ```

2. **Start Development Server**
   ```bash
   npm start
   ```

3. **Test on Device**
   - Update Expo Go to 54.0.0+
   - Scan QR code
   - App should load successfully

4. **Run Type Check**
   ```bash
   npx tsc --noEmit
   # Should have no errors
   ```

## Rollback (If Needed)

If you encounter issues and need to rollback:

```bash
# Restore from git
git checkout HEAD -- package.json package-lock.json

# Reinstall old dependencies
rm -rf node_modules
npm install
```

## Post-Upgrade Checklist

- [ ] Dependencies installed successfully
- [ ] Expo Go updated to 54.0.0+ on device
- [ ] App starts without errors
- [ ] TypeScript compiles without errors
- [ ] Authentication works
- [ ] Events CRUD operations work
- [ ] Calendar displays correctly
- [ ] Notifications work
- [ ] Navigation works
- [ ] All screens render correctly

## Benefits of Expo SDK 54

- ✅ Better performance
- ✅ Latest React Native features
- ✅ Improved stability
- ✅ Better TypeScript support
- ✅ Updated security patches
- ✅ New Expo features and improvements

## Need Help?

- Check [Expo SDK 54 Release Notes](https://docs.expo.dev/versions/latest/)
- Review [React Native 0.76 Changelog](https://github.com/facebook/react-native/releases)
- Check Expo Discord or forums for community support

## Next Steps

After successful upgrade:

1. Test all app features
2. Update any custom native code if applicable
3. Test on both iOS and Android
4. Update CI/CD if you have it
5. Deploy updated app

---

**Upgrade completed! Your app is now running on Expo SDK 54.0.0** 🎉
