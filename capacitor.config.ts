import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.manasarukulu.app',
  appName: 'Mana Sarukulu',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#f8f3e9',
    allowMixedContent: false,
  },
};

export default config;
