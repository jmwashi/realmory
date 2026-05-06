"use client";

import { useMemo, useState } from "react";

import type { EntityDetail, EntityFieldSummary, EntityTypeSummary } from "@realmory/db";
import type { EntityTypeKey } from "@realmory/domain";

type EntityFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  campaignId: string;
  entity?: EntityDetail;
  entityTypes: EntityTypeSummary[];
};

export function EntityForm({ action, campaignId, entity, entityTypes }: EntityFormProps) {
  const initialTypeKey = entity?.type.key ?? entityTypes[0]?.key ?? "character";
  const [selectedTypeKey, setSelectedTypeKey] = useState<EntityTypeKey>(initialTypeKey);
  const selectedType = entityTypes.find((type) => type.key === selectedTypeKey) ?? entityTypes[0];
  const fieldValueByKey = useMemo(() => buildFieldValueMap(entity?.fields ?? []), [entity?.fields]);

  return (
    <form action={action} className="entity-form">
      <input name="campaignId" type="hidden" value={campaignId} />
      {entity ? <input name="entityId" type="hidden" value={entity.id} /> : null}

      <div className="entity-form-grid">
        <label className="entity-form-span">
          <span>Title</span>
          <input
            autoFocus={!entity}
            defaultValue={entity?.title}
            name="title"
            placeholder="e.g. Captain Vale"
            required
            type="text"
          />
        </label>

        <label>
          <span>Type</span>
          <select
            name="typeKey"
            onChange={(event) => setSelectedTypeKey(event.target.value as EntityTypeKey)}
            value={selectedTypeKey}
          >
            {entityTypes.map((type) => (
              <option key={type.key} value={type.key}>
                {type.name}
              </option>
            ))}
          </select>
        </label>

        <label className="entity-form-span">
          <span>Summary</span>
          <textarea
            defaultValue={entity?.summary}
            name="summary"
            placeholder="Public-facing campaign memory for the DM side. Wiki-link with [[Brass Gate]]."
            rows={4}
          />
        </label>

        <label>
          <span>Aliases</span>
          <textarea
            defaultValue={entity?.aliases.join("\n")}
            name="aliases"
            placeholder="One per line"
            rows={4}
          />
        </label>

        <label>
          <span>Tags</span>
          <textarea
            defaultValue={entity?.tags.join(", ")}
            name="tags"
            placeholder="npc, mystery"
            rows={4}
          />
        </label>
      </div>

      {selectedType ? (
        <section className="entity-form-section" key={selectedType.key}>
          <div>
            <p className="section-title">{selectedType.name} fields</p>
            <p>{selectedType.description}</p>
          </div>

          <div className="entity-form-grid">
            {selectedType.fields.map((field) => {
              const name = `field:${field.key}`;
              const defaultValue =
                entity?.type.key === selectedType.key ? fieldValueByKey.get(field.key) : undefined;

              return (
                <label className={field.multiline ? "entity-form-span" : undefined} key={field.key}>
                  <span>{field.label}</span>
                  {field.multiline ? (
                    <textarea defaultValue={defaultValue} name={name} rows={4} />
                  ) : (
                    <input defaultValue={defaultValue} name={name} type="text" />
                  )}
                </label>
              );
            })}
          </div>
        </section>
      ) : null}

      <label>
        <span>Private DM notes</span>
        <textarea
          defaultValue={entity?.dmNotes}
          name="dmNotes"
          placeholder="Secrets, prep, reminders, and links only DMs can see."
          rows={7}
        />
      </label>

      <div className="entity-form-actions">
        <button className="realmory-button realmory-button--primary" type="submit">
          {entity ? "Save entity" : "Create entity"}
        </button>
      </div>
    </form>
  );
}

function buildFieldValueMap(fields: EntityFieldSummary[]) {
  return new Map(fields.map((field) => [field.key, field.value]));
}
