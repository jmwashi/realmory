"use client";

import { PlusCircle, Save } from "lucide-react";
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
  const initialCombatReady = entity?.type.key === "character"
    ? (fieldValueByKey.get("combatReady") ?? "false") === "true"
    : false;
  const [combatReady, setCombatReady] = useState(initialCombatReady);
  const isCharacter = selectedTypeKey === "character";
  const groupedFields = selectedType ? groupFields(selectedType.fields, isCharacter && !combatReady) : [];

  return (
    <form action={action} style={{ display: "grid", gap: 20 }}>
      <input name="campaignId" type="hidden" value={campaignId} />
      {entity ? <input name="entityId" type="hidden" value={entity.id} /> : null}

      <div className="panel" style={{ padding: 22 }}>
        <div className="eyebrow" style={{ marginBottom: 14 }}>Basic info</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div className="form-group" style={{ gridColumn: "1 / -1" }}>
            <label className="form-label">Title</label>
            <input
              autoFocus={!entity}
              defaultValue={entity?.title ?? initialTitle}
              name="title"
              placeholder="e.g. Captain Vale"
              required
              type="text"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Type</label>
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
          </div>

          <div className="form-group" style={{ gridColumn: "1 / -1" }}>
            <label className="form-label">Summary</label>
            <WikiTextarea
              campaignId={campaignId}
              defaultValue={entity?.summary}
              name="summary"
              placeholder="Public-facing campaign memory for the DM side. Wiki-link with [[Brass Gate]]."
              rows={4}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Aliases</label>
            <textarea
              defaultValue={entity?.aliases.join("\n")}
              name="aliases"
              placeholder="One per line"
              rows={4}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Tags</label>
            <textarea
              defaultValue={entity?.tags.join(", ")}
              name="tags"
              placeholder="npc, mystery"
              rows={4}
            />
          </div>
        </div>
      </div>

      {selectedType ? (
        <div className="panel" style={{ padding: 22 }} key={selectedType.key}>
          <div className="eyebrow" style={{ marginBottom: 4 }}>{selectedType.name} fields</div>
          <p style={{ margin: "0 0 16px", fontSize: 12.5, color: "var(--ink-3)" }}>{selectedType.description}</p>

          {groupedFields.map((group) => {
            const open = isGroupOpenByDefault(group.key, isEdit);

            return (
              <details key={group.key} open={open || undefined} style={{ marginBottom: 14, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
                <summary style={{ cursor: "pointer", fontSize: 13, fontWeight: 600, marginBottom: 10, display: "flex", alignItems: "center", gap: 8 }}>
                  {group.name}
                  <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-4)", fontWeight: 400 }}>
                    {group.fields.length} {group.fields.length === 1 ? "field" : "fields"}
                  </span>
                </summary>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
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
                        onCheckboxChange={
                          field.key === "combatReady" && isCharacter
                            ? (checked) => setCombatReady(checked)
                            : undefined
                        }
                      />
                    );
                  })}
                </div>
              </details>
            );
          })}
        </div>
      ) : null}

      <div className="panel" style={{ padding: 22 }}>
        <div className="form-group">
          <label className="form-label">Private DM notes</label>
          <WikiTextarea
            campaignId={campaignId}
            defaultValue={entity?.dmNotes}
            name="dmNotes"
            placeholder="Secrets, prep, reminders, and links only DMs can see."
            rows={7}
          />
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button className="btn primary" type="submit">
          {entity ? (
            <Save aria-hidden="true" size={12} />
          ) : (
            <PlusCircle aria-hidden="true" size={12} />
          )}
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

const combatHiddenGroups: ReadonlySet<EntityFieldGroupKey> = new Set(["combat"]);

function groupFields(fields: readonly EntityFieldDefinition[], hideCombat: boolean = false) {
  return entityFieldGroups
    .filter((group) => !(hideCombat && combatHiddenGroups.has(group.key)))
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
  onCheckboxChange,
}: {
  campaignId: string;
  defaultValue: string;
  entityOptions: EntitySummary[];
  field: EntityFieldDefinition;
  onCheckboxChange?: ((checked: boolean) => void) | undefined;
}) {
  const name = `field:${field.key}`;
  const spanStyle =
    field.kind === "textarea" || field.kind === "multiselect" ? { gridColumn: "1 / -1" } : undefined;

  if (field.kind === "checkbox") {
    return (
      <div className="form-group" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input
          defaultChecked={defaultValue === "true"}
          name={name}
          onChange={onCheckboxChange ? (e) => onCheckboxChange(e.target.checked) : undefined}
          type="checkbox"
          value="true"
          style={{ width: "auto" }}
        />
        <label className="form-label" style={{ margin: 0 }}>{field.label}</label>
      </div>
    );
  }

  return (
    <div className="form-group" style={spanStyle}>
      <label className="form-label">{field.label}</label>
      {renderFieldInput({ campaignId, defaultValue, entityOptions, field, name })}
    </div>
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
      return (
        <WikiTextarea campaignId={campaignId} defaultValue={defaultValue} name={name} rows={4} />
      );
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
