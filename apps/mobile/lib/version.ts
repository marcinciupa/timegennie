import Constants from 'expo-constants';
import { BUILD_ID } from './build';

// The app's version for people (Profile) and for the build check: tools/build-apk.sh writes a fresh BUILD_ID into
// lib/build.ts for one build and looks for it in the APK's bundle, so a stale APK is caught (Genniefer's lesson).
export const APP_VERSION = Constants.expoConfig?.version ?? '0.0.0';
export const APP_BUILD = BUILD_ID;
export const versionLine = () => (APP_BUILD === 'dev' ? `Version ${APP_VERSION} (dev)` : `Version ${APP_VERSION}, build ${APP_BUILD}`);
