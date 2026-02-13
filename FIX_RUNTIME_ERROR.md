# Fix: "platformfromconstant could not be found" Error

This error occurs when React Native native modules aren't properly initialized. Follow these steps:

## Solution Steps

### 1. Clear All Caches

```bash
cd syncall-app

# Clear Metro bundler cache
expo start -c

# Or manually clear:
rm -rf .expo
rm -rf node_modules/.cache
rm -rf $TMPDIR/metro-*  # Mac
rm -rf $TMPDIR/haste-*  # Mac
```

### 2. Reinstall Dependencies

```bash
# Remove node_modules and lock file
rm -rf node_modules
rm package-lock.json  # or yarn.lock

# Reinstall
npm install
```

### 3. Clear Watchman (if installed)

```bash
watchman watch-del-all
```

### 4. Reset Metro Bundler

```bash
# Kill any running Metro processes
# Then restart
expo start --clear
```

### 5. For iOS (if applicable)

```bash
cd ios  # if exists
pod deintegrate
pod install
cd ..
```

### 6. Restart Development Server

```bash
expo start -c
```

## Alternative: Downgrade React Native (if issue persists)

If the error persists, React Native 0.76.5 might have compatibility issues. You can try:

```bash
npm install react-native@0.74.5
```

Then update Expo to a compatible version.

## Check Expo Go Version

Make sure Expo Go on your device is updated to version 54.0.0 or later.

## If Still Not Working

1. **Check for conflicting packages:**
   ```bash
   npm ls react-native
   ```

2. **Verify all Expo packages are compatible:**
   ```bash
   npx expo install --check
   ```

3. **Try creating a fresh Expo project and compare:**
   ```bash
   npx create-expo-app@latest test-app
   ```

## Common Causes

- ✅ Cache not cleared after Expo upgrade
- ✅ Native modules not properly linked
- ✅ Version mismatch between packages
- ✅ Corrupted node_modules
- ✅ Metro bundler cache issues

## Quick Fix Command

Run this complete reset:

```bash
cd syncall-app
rm -rf node_modules .expo package-lock.json
npm install
expo start -c
```

This should resolve the runtime error.
