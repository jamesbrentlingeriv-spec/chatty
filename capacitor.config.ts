import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.chatty.app',
  appName: 'Chatty',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: false,
  },
  plugins: {
    // No extra plugins required; StatusBar/SplashScreen can be added later if desired
  },
};

export default config;