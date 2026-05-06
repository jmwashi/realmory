import { getEnabledSocialProviders } from "@realmory/auth";
import { parseServerEnv } from "@realmory/config";

export function getConfiguredSocialProviders() {
  return getEnabledSocialProviders(parseServerEnv(process.env));
}
