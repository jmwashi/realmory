"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Tag, X } from "lucide-react";

type TagFilterProps = {
  allTags: Array<{ id: string; name: string }>;
  campaignId: string;
};

export function TagFilter({ allTags, campaignId }: TagFilterProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const selectedTags = (searchParams.get("tag") ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  const toggleTag = useCallback(
    (tagName: string) => {
      const params = new URLSearchParams(searchParams.toString());
      const current = new Set(selectedTags);

      if (current.has(tagName)) {
        current.delete(tagName);
      } else {
        current.add(tagName);
      }

      if (current.size > 0) {
        params.set("tag", Array.from(current).join(","));
      } else {
        params.delete("tag");
      }

      const qs = params.toString();
      router.push(`/campaigns/${campaignId}${qs ? `?${qs}` : ""}`);
    },
    [campaignId, router, searchParams, selectedTags],
  );

  const clearAll = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("tag");
    const qs = params.toString();
    router.push(`/campaigns/${campaignId}${qs ? `?${qs}` : ""}`);
  }, [campaignId, router, searchParams]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open]);

  if (allTags.length === 0) return null;

  const sorted = [...allTags].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <div ref={ref} style={{ position: "relative" }}>
      {/* Trigger button */}
      <button
        className="btn ghost sm"
        onClick={() => setOpen((prev) => !prev)}
        type="button"
        style={{ gap: 4 }}
      >
        <Tag size={11} />
        Tags
        {selectedTags.length > 0 && (
          <span
            className="mono"
            style={{
              marginLeft: 2,
              fontSize: 10,
              background: "var(--accent-tint)",
              color: "var(--accent)",
              padding: "0 5px",
              borderRadius: 3,
              fontWeight: 600,
            }}
          >
            {selectedTags.length}
          </span>
        )}
      </button>

      {/* Active tag chips (inline next to button) */}
      {selectedTags.length > 0 && (
        <>
          {selectedTags.slice(0, 3).map((tag) => (
            <button
              key={tag}
              className="chip"
              onClick={() => toggleTag(tag)}
              style={{
                marginLeft: 4,
                background: "var(--accent-tint)",
                borderColor: "var(--accent)",
                color: "var(--accent)",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 3,
              }}
              type="button"
            >
              {tag}
              <X size={9} />
            </button>
          ))}
          {selectedTags.length > 3 && (
            <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-3)", marginLeft: 4 }}>
              +{selectedTags.length - 3}
            </span>
          )}
          <button
            onClick={clearAll}
            style={{
              marginLeft: 4,
              fontSize: 11,
              color: "var(--accent)",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
              fontFamily: "inherit",
            }}
            type="button"
          >
            Clear
          </button>
        </>
      )}

      {/* Popover */}
      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            left: 0,
            zIndex: 100,
            width: 280,
            maxHeight: 280,
            overflowY: "auto",
            background: "var(--panel)",
            border: "1px solid var(--line)",
            borderRadius: 8,
            boxShadow: "var(--shadow)",
            padding: 10,
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
            {sorted.map((tag) => {
              const isActive = selectedTags.includes(tag.name);
              return (
                <button
                  key={tag.id}
                  onClick={() => toggleTag(tag.name)}
                  className="chip"
                  style={{
                    cursor: "pointer",
                    background: isActive ? "var(--accent-tint)" : undefined,
                    borderColor: isActive ? "var(--accent)" : undefined,
                    color: isActive ? "var(--accent)" : undefined,
                    fontWeight: isActive ? 600 : undefined,
                  }}
                  type="button"
                >
                  {tag.name}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
