"use client";

import { useMemo, useState } from "react";

import type {
  EntityDetail,
  EntityFieldSummary,
  EntitySummary,
  EntityTypeSummary,
} from "@realmory/db";
import {
  entityFieldGroups,
  readEntityReferenceTarget,
  type EntityFieldDefinition,
  type EntityFieldGroupKey,
} from "@realmory/domain";

import { WikiTextarea } from "./wiki-textarea";

type EntityFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  campaignId: string;
  entity?: EntityDetail;
  entityOptions?: EntitySummary[];
  entityTypes: EntityTypeSummary[];
  initialTitle?: string | undefined;
  initialTypeKey?: string | undefined;
};

export function EntityForm({
  action,
  campaignId,
  entity,
  entityOptions = [],
  entityTypes,
  initialTitle,
  initialTypeKey: initialTypeKeyProp,
}: EntityFormProps) {
  const isEdit = Boolean(entity);
  const initialTypeKey =
    entity?.type.key ?? initialTypeKeyProp ?? entityTypes[0]?.key ?? "character";
  const [selectedTypeKey, setSelectedTypeKey] = useState<string>(initialTypeKey);
  const selectedType = entityTypes.find((type) => type.key === selectedTypeKey) ?? entityTypes[0];
  const fieldValueByKey = useMemo(() => buildFieldValueMap(entity?.fields ?? []), [entity?.fields]);
  const groupedFields = selectedType ? groupFields(selectedType.fields) : [];

  return (
    <form action={action} className="entity-form">
      <input name="campaignId" type="hidden" value={campaignId} />
      {entity ? <input name="entityId" type="hidden" value={entity.id} /> : null}

      <div className="entity-form-grid">
        <label className="entity-form-span">
          <span>Title</span>
          <input
            autoFocus={!entity}
            defaultValue={entity?.title ?? initialTitle}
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
            onChange={(event) => setSelectedTypeKey(event.target.value)}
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
          <WikiTextarea
            campaignId={campaignId}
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

          {groupedFields.map((group) => {
            const open = isGroupOpenByDefault(group.key, isEdit);

            return (
              <details className="entity-form-fieldset" key={group.key} open={open || undefined}>
                <summary>
                  {group.name}
                  <span className="entity-form-field-count">
                    {group.fields.length} {group.fields.length === 1 ? "field" : "fields"}
                  </span>
                </summary>
                <div className="entity-form-grid">
                  {group.fields.map((field) => {
                    const defaultValue =
                      entity?.type.key === selectedType.key
                        ? (fieldValueByKey.get(field.key) ?? field.defaultValue ?? "")
                        : (field.defaultValue ?? "");

                    return (
                      <EntityFieldControl
                        campaignId={campaignId}
                        defaultValue={defaultValue}
                        entityOptions={entityOptions}
                        field={field}
                        key={field.key}
                      />
                    );
                  })}
                </div>
              </details>
            );
          })}
        </section>
      ) : null}

      <label>
        <span>Private DM notes</span>
        <WikiTextarea
          campaignId={campaignId}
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

const alwaysOpenGroups: ReadonlySet<EntityFieldGroupKey> = new Set(["identity", "description"]);

function isGroupOpenByDefault(groupKey: EntityFieldGroupKey, isEdit: boolean): boolean {
  if (alwaysOpenGroups.has(groupKey)) return true;
  if (isEdit) return true;
  return false;
}

function buildFieldValueMap(fields: EntityFieldSummary[]) {
  return new Map(fields.map((field) => [field.key, field.value]));
}

function groupFields(fields: readonly EntityFieldDefinition[]) {
  return entityFieldGroups
    .map((group) => ({
      ...group,
      fields: fields
        .filter((field) => field.group === group.key)
        .toSorted((a, b) => a.sortOrder - b.sortOrder),
    }))
    .filter((group) => group.fields.length > 0);
}

function EntityFieldControl({
  campaignId,
  defaultValue,
  entityOptions,
  field,
}: {
  campaignId: string;
  defaultValue: string;
  entityOptions: EntitySummary[];
  field: EntityFieldDefinition;
}) {
  const name = `field:${field.key}`;
  const spanClassName =
    field.kind === "textarea" || field.kind === "multiselect" ? "entity-form-span" : undefined;

  if (field.kind === "checkbox") {
    return (
      <label className="entity-checkbox-field">
        <input defaultChecked={defaultValue === "true"} name={name} type="checkbox" value="true" />
        <span>{field.label}</span>
      </label>
    );
  }

  return (
    <label className={spanClassName}>
      <span>{field.label}</span>
      {renderFieldInput({ campaignId, defaultValue, entityOptions, field, name })}
    </label>
  );
}

function renderFieldInput({
  campaignId,
  defaultValue,
  entityOptions,
  field,
  name,
}: {
  campaignId: string;
  defaultValue: string;
  entityOptions: EntitySummary[];
  field: EntityFieldDefinition;
  name: string;
}) {
  switch (field.kind) {
    case "counter":
    case "number":
      return (
        <input
          defaultValue={defaultValue}
          max={field.max}
          min={field.min}
          name={name}
          step={field.step ?? 1}
          type="number"
        />
      );
    case "entity": {
      const listId = `entity-options-${field.key}`;
      const options = entityOptions.filter((entity) =>
        field.referenceTypes?.includes(entity.type.key),
      );

      return (
        <>
          <input
            defaultValue={readEntityReferenceTarget(defaultValue)}
            list={listId}
            name={name}
            placeholder="Select or enter a name"
            type="text"
          />
          <datalist id={listId}>
            {options.map((entity) => (
              <option key={entity.id} value={entity.title} />
            ))}
          </datalist>
        </>
      );
    }
    case "multiselect":
      return (
        <select defaultValue={splitFieldValues(defaultValue)} multiple name={name}>
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    case "select":
      return (
        <select defaultValue={defaultValue} name={name}>
          <option value="">Not set</option>
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    case "textarea":
      return <WikiTextarea campaignId={campaignId} defaultValue={defaultValue} name={name} rows={4} />;
    case "text":
      return <input defaultValue={defaultValue} name={name} type="text" />;
  }
}

function splitFieldValues(value: string) {
  return value
    .split("\n")
    .map((entry) => entry.trim())
    .filter(Boolean);
}
