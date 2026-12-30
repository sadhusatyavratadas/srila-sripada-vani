import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'org.amrtavani.quotes',
  appName: 'Srila Sripada Vani',
  webDir: 'dist',
  server: {
    url: 'https://srila-sripada-vani.vercel.app',
    cleartext: true
  }
};

export default config;