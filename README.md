# SyncAll Mobile App

A production-ready React Native mobile application built with Expo for managing School, Work, and Personal events.

## Tech Stack

- **React Native** with **Expo**
- **TypeScript** - Type safety
- **Redux Toolkit** - State management
- **React Navigation** - Navigation (Stack + Bottom Tabs)
- **Axios** - HTTP client
- **Expo Notifications** - Local notifications
- **AsyncStorage** - Token persistence
- **React Native Calendars** - Calendar component

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (installed globally or via npx)
- iOS Simulator (for Mac) or Android Emulator / Physical device
- Expo Go app on your phone (for testing)

## Installation

1. Navigate to the app directory:
```bash
cd syncall-app
```

2. Install dependencies:
```bash
npm install
```

3. Update API base URL in `src/services/api.ts`:
```typescript
const API_BASE_URL = __DEV__
  ? 'http://localhost:5000/api'  // For iOS Simulator
  // For Android Emulator, use: 'http://10.0.2.2:5000/api'
  // For physical device, use your computer's IP: 'http://192.168.1.X:5000/api'
  : 'https://your-production-api.com/api';
```

**Important for Physical Devices:**
- Find your computer's local IP address
- Update `API_BASE_URL` to use that IP instead of `localhost`
- Ensure your phone and computer are on the same network
- Make sure the backend server is running

## Running the App

### Start Expo Development Server
```bash
npm start
```

This will:
- Start the Metro bundler
- Open Expo DevTools in your browser
- Display a QR code in the terminal

### Run on iOS Simulator
```bash
npm run ios
```

### Run on Android Emulator
```bash
npm run android
```

### Run on Physical Device
1. Install Expo Go app from App Store (iOS) or Play Store (Android)
2. Scan the QR code displayed in terminal
3. App will load on your device

## Project Structure

```
syncall-app/
├── src/
│   ├── components/
│   │   ├── EventCard.tsx        # Event card component
│   │   ├── LoadingSpinner.tsx   # Loading indicator
│   │   └── EmptyState.tsx       # Empty state component
│   ├── navigation/
│   │   └── AppNavigator.tsx     # Navigation setup
│   ├── redux/
│   │   ├── store.ts             # Redux store
│   │   ├── hooks.ts             # Typed hooks
│   │   └── slices/
│   │       ├── authSlice.ts     # Auth state
│   │       └── eventSlice.ts   # Event state
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── LoginScreen.tsx
│   │   │   └── RegisterScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── AddEventScreen.tsx
│   │   ├── CalendarScreen.tsx
│   │   ├── TasksScreen.tsx
│   │   └── SettingsScreen.tsx
│   ├── services/
│   │   ├── api.ts               # Axios instance
│   │   ├── authService.ts       # Auth API calls
│   │   └── eventService.ts      # Event API calls
│   ├── types/
│   │   └── index.ts             # TypeScript types
│   └── utils/
│       └── notifications.ts     # Notification helpers
├── App.tsx                      # Root component
├── app.json                     # Expo configuration
└── package.json
```

## Features

### Authentication
- User registration
- User login
- Auto-login with token persistence
- Protected routes

### Dashboard
- Welcome message with user name
- Today's date display
- Tabs: Today | Week | Month
- Event cards with:
  - Time and date
  - Title and description
  - Category (School/Work/Personal)
  - Location
  - Status (DUE if overdue)

### Add Event
- Form with all event fields
- Category selection
- Date and time pickers
- Reminder options (5, 10, 30 minutes)
- Local notification scheduling

### Calendar
- Monthly calendar view
- Highlighted dates with events
- Color-coded by category
- Click date to view events

### Tasks
- View all events
- Filter by category
- Mark events as completed/pending
- Pull to refresh

### Settings
- Display user profile
- Logout functionality

## State Management

The app uses Redux Toolkit for state management:

### Auth Slice
- User information
- Authentication token
- Login/Register actions
- Auto-login on app start

### Event Slice
- Events list
- Selected event
- CRUD operations
- Loading and error states

## Notifications

The app uses Expo Notifications for local reminders:
- Requests permission on first use
- Schedules notifications based on reminder time
- Supports Android and iOS

## API Integration

All API calls are made through service files:
- `authService.ts` - Authentication endpoints
- `eventService.ts` - Event CRUD endpoints

The API client (`api.ts`) automatically:
- Adds JWT token to requests
- Handles 401 errors (logout on token expiry)
- Uses proper base URL for dev/production

## Environment Configuration

Update the API base URL in `src/services/api.ts`:

```typescript
const API_BASE_URL = __DEV__
  ? 'http://YOUR_LOCAL_IP:5000/api'  // Development
  : 'https://your-production-api.com/api';  // Production
```

## Troubleshooting

### Cannot Connect to Backend
- Verify backend server is running
- Check API_BASE_URL is correct
- For physical device, use computer's IP address
- Ensure phone and computer are on same network
- Check firewall settings

### Notifications Not Working
- Grant notification permissions when prompted
- Check device notification settings
- For Android, ensure channel is created

### Build Errors
- Clear cache: `expo start -c`
- Delete `node_modules` and reinstall
- Check Node.js version (v16+)

### Navigation Issues
- Ensure all screen components are properly exported
- Check navigation types in `types/index.ts`

## Building for Production

### Android APK
```bash
expo build:android
```

### iOS IPA
```bash
expo build:ios
```

Or use EAS Build:
```bash
eas build --platform android
eas build --platform ios
```

## License

ISC
