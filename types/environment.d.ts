declare global {
  namespace NodeJS {
    interface ProcessEnv {
      MONGODB_URI: string;
      NODE_ENV: 'development' | 'production';
      // Optional shared secret for desktop -> cloud ingest endpoints. When set,
      // batch order/food uploads must present a matching x-api-key header.
      INGEST_API_KEY?: string;
    }
  }
}