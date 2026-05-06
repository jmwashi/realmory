"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";

import type { EntityPreview } from "@realmory/db";

import { getEntityPreviewAction } from "./actions";

type WikiLinkWithPreviewProps = {
  campaignId: string;
  children: React.ReactNode;
  entityId: string;
  href: string;
};

const previewCache = new Map<string, EntityPreview>();

export function WikiLinkWithPreview({
  campaignId,
  children,
  entityId,
  href,
}: WikiLinkWithPreviewProps) {
  const [preview, setPreview] = useState<EntityPreview | null>(null);
  const [visible, setVisible] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = useCallback(() => {
    timerRef.current = setTimeout(() => {
      const cached = previewCache.get(entityId);

      if (cached) {
        setPreview(cached);
        setVisible(true);
        return;
      }

      void getEntityPreviewAction(entityId, campaignId).then((data) => {
        if (data) {
          previewCache.set(entityId, data);
          setPreview(data);
          setVisible(true);
        }
      });
    }, 200);
  }, [campaignId, entityId]);

  const handleMouseLeave = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setVisible(false);
  }, []);

  return (
    <span
      className="wiki-link-wrapper"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link className="wiki-link wiki-link--resolved" href={href}>
        {children}
      </Link>
      {visible && preview && <EntityPreviewCard preview={preview} />}
    </span>
  );
}

function EntityPreviewCard({ preview }: { preview: EntityPreview }) {
  const summarySnippet = preview.summary
    ? preview.summary.length > 120
      ? `${preview.summary.slice(0, 120)}...`
      : preview.summary
    : "No summary.";

  return (
    <div className="entity-preview-card">
      <span className="entity-type-pill">{preview.typeName}</span>
      <strong className="entity-preview-title">{preview.title}</strong>
      <p className="entity-preview-summary">{summarySnippet}</p>
      {preview.tags.length > 0 && (
        <span className="entity-preview-tags">
          {preview.tags.slice(0, 3).map((tag) => `#${tag}`).join(" ")}
        </span>
      )}
    </div>
  );
}
