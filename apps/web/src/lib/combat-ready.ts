import type { EntitySummary } from "@realmory/db";

export function getEntityFieldValue(entity: EntitySummary | null | undefined, key: string) {
  return entity?.fields.find((field) => field.key === key)?.value ?? "";
}

export function isCombatReadyCharacter(entity: EntitySummary) {
  return (
    entity.type.key === "character" &&
    getEntityFieldValue(entity, "combatReady").trim().toLowerCase() === "true"
  );
}

export function listCombatReadyCharacters(entities: EntitySummary[]) {
  return entities.filter(isCombatReadyCharacter);
}
