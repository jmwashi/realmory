"use client";

import { useState } from "react";

import type { EntityTypeSummary } from "@realmory/db";
import {
  entityFieldControlTypes,
  entityFieldGroupKeys,
  slugifyEntityTypeName,
  type EntityFieldDefinition,
} from "@realmory/domain";

type EntityTypeFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  campaignId: string;
  entityType?: EntityTypeSummary;
};

type FieldDraft = {
  group: string;
  key: string;
  kind: string;
  label: string;
  options: string;
  sortOrder: number;
};

const defaultField: FieldDraft = {
  group: "identity",
  key: "",
  kind: "text",
  label: "",
  options: "",
  sortOrder: 0,
};

export function EntityTypeForm({ action, campaignId, entityType }: EntityTypeFormProps) {
  const [name, setName] = useState(entityType?.name ?? "");
  const [description, setDescription] = useState(entityType?.description ?? "");
  const [fields, setFields] = useState<FieldDraft[]>(
    entityType?.fields.map(fieldToFieldDraft) ?? [],
  );

  const generatedKey = slugifyEntityTypeName(name);

  function addField() {
    setFields((prev) => [
      ...prev,
      { ...defaultField, sortOrder: prev.length * 10 },
    ]);
  }

  function removeField(index: number) {
    setFields((prev) => prev.filter((_, i) => i !== index));
  }

  function updateField(index: number, patch: Partial<FieldDraft>) {
    setFields((prev) =>
      prev.map((field, i) => {
        if (i !== index) return field;
        const updated = { ...field, ...patch };
        if (patch.label !== undefined && !entityType) {
          updated.key = slugifyEntityTypeName(patch.label);
        }
        return updated;
      }),
    );
  }

  function handleSubmit(formData: FormData) {
    const fieldDefinitions: EntityFieldDefinition[] = fields
      .filter((f) => f.label.trim() && f.key.trim())
      .map((f, index) => {
        const base: EntityFieldDefinition = {
          group: f.group as EntityFieldDefinition["group"],
          key: f.key,
          kind: f.kind as EntityFieldDefinition["kind"],
          label: f.label,
          sortOrder: index * 10,
        };
        if ((f.kind === "select" || f.kind === "multiselect") && f.options.trim()) {
          base.options = f.options
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => {
              const value = slugifyEntityTypeName(line);
              return { label: line, value: value || line.toLowerCase() };
            });
        }
        return base;
      });

    formData.set("fieldsJson", JSON.stringify(fieldDefinitions));
    void action(formData);
  }

  return (
    <form action={handleSubmit} className="entity-form">
      <input name="campaignId" type="hidden" value={campaignId} />
      {entityType ? <input name="entityTypeId" type="hidden" value={entityType.id} /> : null}

      <div className="entity-form-grid">
        <label className="entity-form-span">
          <span>Type name</span>
          <input
            autoFocus
            name="name"
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Quest, Encounter, Magic School"
            required
            type="text"
            value={name}
          />
        </label>

        {generatedKey && (
          <div className="entity-form-span">
            <span className="entity-type-key-preview">Key: {generatedKey}</span>
          </div>
        )}

        <label className="entity-form-span">
          <span>Description</span>
          <textarea
            name="description"
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What kind of entries does this type hold?"
            rows={3}
            value={description}
          />
        </label>
      </div>

      <section className="entity-form-section">
        <div className="entity-form-section-header">
          <div>
            <p className="section-title">Fields</p>
            <p>Define the data fields for this entity type.</p>
          </div>
          <button
            className="realmory-button realmory-button--secondary"
            onClick={addField}
            type="button"
          >
            Add field
          </button>
        </div>

        {fields.length === 0 && (
          <p className="quiet-copy">
            No fields defined yet. Entities of this type will only have title, summary, and DM
            notes.
          </p>
        )}

        {fields.map((field, index) => (
          <div className="entity-type-field-row" key={index}>
            <label>
              <span>Label</span>
              <input
                onChange={(e) => updateField(index, { label: e.target.value })}
                placeholder="Field label"
                required
                type="text"
                value={field.label}
              />
            </label>

            <label>
              <span>Key</span>
              <input
                onChange={(e) => updateField(index, { key: e.target.value })}
                placeholder="field-key"
                required
                type="text"
                value={field.key}
              />
            </label>

            <label>
              <span>Type</span>
              <select
                onChange={(e) => updateField(index, { kind: e.target.value })}
                value={field.kind}
              >
                {entityFieldControlTypes
                  .filter((t) => t !== "counter" && t !== "entity")
                  .map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
              </select>
            </label>

            <label>
              <span>Group</span>
              <select
                onChange={(e) => updateField(index, { group: e.target.value })}
                value={field.group}
              >
                {entityFieldGroupKeys.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </label>

            {(field.kind === "select" || field.kind === "multiselect") && (
              <label className="entity-form-span">
                <span>Options (one per line)</span>
                <textarea
                  onChange={(e) => updateField(index, { options: e.target.value })}
                  placeholder="Option 1&#10;Option 2&#10;Option 3"
                  rows={3}
                  value={field.options}
                />
              </label>
            )}

            <button
              className="realmory-button realmory-button--ghost"
              onClick={() => removeField(index)}
              type="button"
            >
              Remove
            </button>
          </div>
        ))}
      </section>

      <div className="entity-form-actions">
        <button className="realmory-button realmory-button--primary" type="submit">
          {entityType ? "Save type" : "Create type"}
        </button>
      </div>
    </form>
  );
}

function fieldToFieldDraft(field: EntityFieldDefinition): FieldDraft {
  return {
    group: field.group,
    key: field.key,
    kind: field.kind,
    label: field.label,
    options: field.options?.map((o) => o.label).join("\n") ?? "",
    sortOrder: field.sortOrder,
  };
}
