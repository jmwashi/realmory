import Link from "next/link";
import type { ReactNode } from "react";

type MarkdownTextProps = {
  campaignId?: string;
  className?: string;
  text: string;
};

export function MarkdownText({ campaignId, className, text }: MarkdownTextProps) {
  if (!text.trim()) return null;

  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let listItems: string[] = [];

  function flushList(key: string) {
    if (listItems.length === 0) return;
    blocks.push(
      <ul key={key}>
        {listItems.map((item, index) => (
          <li key={`${key}-${index}`}>{renderInline(item, campaignId)}</li>
        ))}
      </ul>,
    );
    listItems = [];
  }

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    if (!trimmed) {
      flushList(`list-${index}`);
      return;
    }

    const bullet = trimmed.match(/^[-*]\s+(.+)$/);
    if (bullet?.[1]) {
      listItems.push(bullet[1]);
      return;
    }

    flushList(`list-${index}`);

    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (heading?.[1] && heading[2]) {
      const level = heading[1].length;
      const HeadingTag = (`h${Math.min(level + 2, 5)}`) as "h3" | "h4" | "h5";
      blocks.push(<HeadingTag key={`heading-${index}`}>{renderInline(heading[2], campaignId)}</HeadingTag>);
      return;
    }

    blocks.push(<p key={`p-${index}`}>{renderInline(trimmed, campaignId)}</p>);
  });

  flushList("list-end");

  return <div className={`markdown-text ${className ?? ""}`}>{blocks}</div>;
}

function renderInline(text: string, campaignId?: string) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[\[[^\]\n|]+(?:\|[^\]\n]+)?\]\])/g);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }

    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={index}>{part.slice(1, -1)}</code>;
    }

    if (part.startsWith("[[") && part.endsWith("]]")) {
      const body = part.slice(2, -2);
      const [target, label = target] = body.split("|").map((value) => value.trim());
      if (campaignId && target) {
        return (
          <Link
            className="wiki-link"
            href={`/campaigns/${campaignId}?q=${encodeURIComponent(target)}`}
            key={index}
          >
            {label}
          </Link>
        );
      }
      return (
        <span className="wiki-link wiki-link--unresolved" key={index}>
          {label}
        </span>
      );
    }

    return part;
  });
}
