function getEnvValue(envName: string): string {
  const value = process.env[envName];
  if (!value) {
    throw new Error(`Missing required environment variable: ${envName}`);
  }
  return value;
}

export const env = {
  BETTER_AUTH_URL: getEnvValue("BETTER_AUTH_URL"),
  BETTER_AUTH_SECRET: getEnvValue("BETTER_AUTH_SECRET"),
  MONGODB_BASE_URL: getEnvValue("MONGODB_BASE_URL"),
};
