"use client";

import { Plus, Save, Trash2 } from "lucide-react";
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
    setFields((prev) => [...prev, { ...defaultField, sortOrder: prev.length * 10 }]);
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
    <form action={handleSubmit} style={{ display: "grid", gap: 20 }}>
      <input name="campaignId" type="hidden" value={campaignId} />
      {entityType ? <input name="entityTypeId" type="hidden" value={entityType.id} /> : null}

      <div className="panel" style={{ padding: 22 }}>
        <div className="eyebrow" style={{ marginBottom: 14 }}>Type info</div>
        <div style={{ display: "grid", gap: 14 }}>
          <div className="form-group">
            <label className="form-label">Type name</label>
            <input
              autoFocus
              name="name"
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Quest, Encounter, Magic School"
              required
              type="text"
              value={name}
            />
          </div>

          {generatedKey && (
            <div className="mono" style={{ fontSize: 11, color: "var(--ink-3)" }}>
              Key: {generatedKey}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What kind of entries does this type hold?"
              rows={3}
              value={description}
            />
          </div>
        </div>
      </div>

      <div className="panel" style={{ padding: 22 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div className="eyebrow">Fields</div>
          <button className="btn sm" onClick={addField} type="button">
            <Plus size={12} /> Add field
          </button>
        </div>

        {fields.length === 0 && (
          <p style={{ margin: 0, fontSize: 12.5, color: "var(--ink-3)" }}>
            No fields defined yet. Entities of this type will only have title, summary, and DM notes.
          </p>
        )}

        {fields.map((field, index) => (
          <div
            key={index}
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr 1fr auto",
              gap: 10,
              padding: "12px 0",
              borderTop: index > 0 ? "1px solid var(--line)" : "none",
              alignItems: "end",
            }}
          >
            <div className="form-group">
              <label className="form-label">Label</label>
              <input
                onChange={(e) => updateField(index, { label: e.target.value })}
                placeholder="Field label"
                required
                type="text"
                value={field.label}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Key</label>
              <input
                onChange={(e) => updateField(index, { key: e.target.value })}
                placeholder="field-key"
                required
                type="text"
                value={field.key}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Type</label>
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
            </div>

            <div className="form-group">
              <label className="form-label">Group</label>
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
            </div>

            <button
              className="btn ghost sm"
              onClick={() => removeField(index)}
              style={{ color: "var(--rust)" }}
              type="button"
            >
              <Trash2 size={12} />
            </button>

            {(field.kind === "select" || field.kind === "multiselect") && (
              <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                <label className="form-label">Options (one per line)</label>
                <textarea
                  onChange={(e) => updateField(index, { options: e.target.value })}
                  placeholder={"Option 1\nOption 2\nOption 3"}
                  rows={3}
                  value={field.options}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button className="btn primary" type="submit">
          <Save size={12} />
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
