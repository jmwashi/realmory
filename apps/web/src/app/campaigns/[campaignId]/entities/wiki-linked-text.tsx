import { normalizeEntityLookupKey } from "@realmory/domain";
import Link from "next/link";

import { WikiLinkWithPreview } from "./wiki-link-preview";

type ResolvedLinkInfo = {
  entityId: string;
  title: string;
};

type WikiLinkedTextProps = {
  campaignId: string;
  resolvedLinks: Map<string, ResolvedLinkInfo>;
  text: string;
};

const wikiLinkPattern = /\[\[([^\]\n|]+?)(?:\|([^\]\n]+?))?\]\]/g;

export function WikiLinkedText({ campaignId, resolvedLinks, text }: WikiLinkedTextProps) {
  if (!text || !text.includes("[[")) {
    return <>{text}</>;
  }

  const segments: Array<{ key: string; node: React.ReactNode }> = [];
  let lastIndex = 0;

  for (const match of text.matchAll(wikiLinkPattern)) {
    const matchStart = match.index ?? 0;
    const matchEnd = matchStart + match[0].length;
    const target = match[1]?.trim() ?? "";
    const label = match[2]?.trim() || target;
    const lookupKey = normalizeEntityLookupKey(target);

    if (matchStart > lastIndex) {
      const before = text.slice(lastIndex, matchStart);
      segments.push({ key: `text-${lastIndex}`, node: before });
    }

    const resolved = resolvedLinks.get(lookupKey);

    if (resolved) {
      const href = `/campaigns/${campaignId}/entities/${resolved.entityId}`;
      segments.push({
        key: `link-${matchStart}`,
        node: (
          <WikiLinkWithPreview
            campaignId={campaignId}
            entityId={resolved.entityId}
            href={href}
          >
            {label}
          </WikiLinkWithPreview>
        ),
      });
    } else {
      segments.push({
        key: `unresolved-${matchStart}`,
        node: (
          <Link
            className="wiki-link wiki-link--unresolved"
            href={`/campaigns/${campaignId}/entities/new?title=${encodeURIComponent(target)}`}
            title={`Create "${target}"`}
          >
            {label}
          </Link>
        ),
      });
    }

    lastIndex = matchEnd;
  }

  if (lastIndex < text.length) {
    segments.push({ key: `text-${lastIndex}`, node: text.slice(lastIndex) });
  }

  return (
    <span className="wiki-linked-text">
      {segments.map((segment) => (
        <span key={segment.key}>{segment.node}</span>
      ))}
    </span>
  );
}

export function buildResolvedLinksMap(
  outboundLinks: Array<{
    isResolved: boolean;
    targetEntityId: string | null;
    targetLookupKey: string;
    targetText: string;
  }>,
): Map<string, ResolvedLinkInfo> {
  const map = new Map<string, ResolvedLinkInfo>();

  for (const link of outboundLinks) {
    if (link.isResolved && link.targetEntityId) {
      map.set(link.targetLookupKey, {
        entityId: link.targetEntityId,
        title: link.targetText,
      });
    }
  }

  return map;
}
