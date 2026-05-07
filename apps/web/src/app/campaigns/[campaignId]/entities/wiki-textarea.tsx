"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { searchEntitiesAction } from "./actions";

type WikiTextareaProps = {
  campaignId: string;
  defaultValue?: string | undefined;
  name: string;
  onValueChange?: ((value: string) => void) | undefined;
  placeholder?: string | undefined;
  rows?: number | undefined;
  value?: string | undefined;
};

type SearchResult = {
  id: string;
  title: string;
  typeName: string;
};

/**
 * Scans backward from the cursor to find an open `[[` that hasn't been closed.
 * Returns the query text after `[[`, or null if no open bracket is found.
 */
function getOpenWikiLink(text: string, cursorPos: number): string | null {
  const before = text.slice(0, cursorPos);
  const openIndex = before.lastIndexOf("[[");

  if (openIndex === -1) return null;

  // Check there's no closing ]] between the [[ and cursor
  const between = before.slice(openIndex + 2);
  if (between.includes("]]")) return null;

  // Don't trigger on newlines within the link
  if (between.includes("\n")) return null;

  return between;
}

export function WikiTextarea({
  campaignId,
  defaultValue,
  name,
  onValueChange,
  placeholder,
  rows,
  value,
}: WikiTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [results, setResults] = useState<SearchResult[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const close = useCallback(() => {
    setOpen(false);
    setResults([]);
    setActiveIndex(0);
    setQuery("");
  }, []);

  // Search when query changes
  useEffect(() => {
    if (!query) {
      setResults([]);
      return;
    }

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      void searchEntitiesAction(campaignId, query).then((data) => {
        setResults(data);
        setActiveIndex(0);
      });
    }, 200);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [campaignId, query]);

  function insertSelection(title: string) {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const cursorPos = textarea.selectionStart;
    const text = textarea.value;
    const openIndex = text.lastIndexOf("[[", cursorPos - 1);

    if (openIndex === -1) return;

    const before = text.slice(0, openIndex);
    const after = text.slice(cursorPos);
    const inserted = `[[${title}]]`;
    const newValue = before + inserted + after;

    // Update textarea value and cursor position
    textarea.value = newValue;
    onValueChange?.(newValue);
    const newCursorPos = before.length + inserted.length;
    textarea.selectionStart = newCursorPos;
    textarea.selectionEnd = newCursorPos;
    textarea.focus();

    // Trigger a native input event so React/form state picks up the change
    textarea.dispatchEvent(new Event("input", { bubbles: true }));

    close();
  }

  function handleInput(e: React.FormEvent<HTMLTextAreaElement>) {
    const textarea = e.currentTarget;
    onValueChange?.(textarea.value);
    if (!textarea) return;

    const linkQuery = getOpenWikiLink(textarea.value, textarea.selectionStart);

    if (linkQuery !== null) {
      setOpen(true);
      setQuery(linkQuery);
    } else {
      close();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (!open || results.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % results.length);
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
        break;
      case "Enter": {
        const selected = results[activeIndex];
        if (selected) {
          e.preventDefault();
          insertSelection(selected.title);
        }
        break;
      }
      case "Escape":
        e.preventDefault();
        close();
        break;
    }
  }

  // Scroll active item into view
  useEffect(() => {
    if (!open || !dropdownRef.current) return;
    const activeEl = dropdownRef.current.querySelector(".wiki-autocomplete-item--active");
    if (activeEl) {
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, open]);

  return (
    <div className="wiki-textarea-wrapper">
      <textarea
        ref={textareaRef}
        defaultValue={value === undefined ? defaultValue : undefined}
        name={name}
        onBlur={() => {
          // Delay close so click on dropdown item registers first
          setTimeout(close, 150);
        }}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={rows}
        value={value}
      />
      {open && (
        <div ref={dropdownRef} className="wiki-autocomplete">
          {results.length > 0
            ? results.map((result, index) => (
                <button
                  className={
                    index === activeIndex
                      ? "wiki-autocomplete-item wiki-autocomplete-item--active"
                      : "wiki-autocomplete-item"
                  }
                  key={result.id}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    insertSelection(result.title);
                  }}
                  type="button"
                >
                  <span>{result.title}</span>
                  <span className="entity-type-pill">{result.typeName}</span>
                </button>
              ))
            : query.length > 0 && (
                <p className="wiki-autocomplete-empty">No matching entities</p>
              )}
        </div>
      )}
    </div>
  );
}
