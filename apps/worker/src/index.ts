import { parseServerEnv } from "@realmory/config";

const env = parseServerEnv(process.env);

console.info(`Realmory worker ready for ${env.APP_ENV}.`);
