const nextConfig = {
  serverExternalPackages: ['better-sqlite3'],
  outputFileTracingIncludes: {
    '/api/**/*': ['./node_modules/better-sqlite3/build/Release/*.node']
  }
};

export default nextConfig;
