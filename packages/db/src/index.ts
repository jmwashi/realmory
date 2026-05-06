export type DatabaseConfig = {
  poolSize: number;
  url: string;
};

export function createDatabaseConfig(url: string, poolSize = 10): DatabaseConfig {
  const trimmedUrl = url.trim();

  if (!trimmedUrl) {
    throw new Error("DATABASE_URL must not be empty.");
  }

  return {
    poolSize,
    url: trimmedUrl,
  };
}
