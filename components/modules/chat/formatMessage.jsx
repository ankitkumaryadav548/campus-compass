// components/modules/chat/formatMessage.jsx
// Safe markdown renderer for assistant responses.
// Converts paragraphs, bullet lists, numbered lists, fenced code blocks,
// inline `code`, and **bold** into safe React elements. Never uses dangerouslySetInnerHTML.

import React from "react";

/**
 * Parses inline bold (**text**) and inline code (`text`) into safe React elements.
 *
 * @param {string} text
 * @returns {React.ReactNode[]}
 */
export function renderInlineFormattedText(text) {
  if (!text || typeof text !== "string") return "";

  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong
          key={index}
          className="font-semibold text-slate-900 dark:text-white"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={index}
          className="px-1.5 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-900 dark:text-sky-200 font-mono text-[12px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

/**
 * Parses structured markdown text into ordered block descriptors so callers can
 * render directly or reveal blocks sequentially.
 *
 * @param {string} text
 * @returns {Array<{ type: "p" | "ul" | "ol" | "code", content?: string, items?: string[], lang?: string }>}
 */
export function parseFormattedBlocks(text) {
  if (!text || typeof text !== "string") return [];

  const rawLines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];

  let currentList = null;
  let currentCode = null;

  function flushList() {
    if (!currentList) return;
    blocks.push(currentList);
    currentList = null;
  }

  for (let i = 0; i < rawLines.length; i++) {
    const rawLine = rawLines[i];
    const line = rawLine.trim();

    if (currentCode !== null) {
      if (line.startsWith("```")) {
        blocks.push({
          type: "code",
          lang: currentCode.lang,
          content: currentCode.lines.join("\n"),
        });
        currentCode = null;
      } else {
        currentCode.lines.push(rawLine);
      }
      continue;
    }

    if (line.startsWith("```")) {
      flushList();
      currentCode = {
        lang: line.slice(3).trim(),
        lines: [],
      };
      continue;
    }

    if (!line) {
      flushList();
      continue;
    }

    const numberedMatch = line.match(/^(\d+)[.)]\s+(.+)$/);
    if (numberedMatch) {
      if (currentList && currentList.type !== "ol") flushList();
      if (!currentList) currentList = { type: "ol", items: [] };
      currentList.items.push(numberedMatch[2]);
      continue;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (currentList && currentList.type !== "ul") flushList();
      if (!currentList) currentList = { type: "ul", items: [] };
      currentList.items.push(bulletMatch[1]);
      continue;
    }

    flushList();
    blocks.push({ type: "p", content: line });
  }

  flushList();

  if (currentCode !== null) {
    blocks.push({
      type: "code",
      lang: currentCode.lang,
      content: currentCode.lines.join("\n"),
    });
  }

  return blocks;
}

export function renderFormattedBlock(block, index) {
  if (!block) return null;

  if (block.type === "code") {
    return (
      <div
        key={`code-${index}`}
        className="my-2 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900 text-slate-100"
      >
        {block.lang && (
          <div className="px-3 py-1 text-[10px] uppercase tracking-wider font-semibold text-slate-400 border-b border-slate-800 bg-slate-950/60">
            {block.lang}
          </div>
        )}
        <pre className="p-3 text-xs font-mono overflow-x-auto leading-relaxed">
          <code>{block.content}</code>
        </pre>
      </div>
    );
  }

  if (block.type === "ul" || block.type === "ol") {
    const ListTag = block.type;
    const listClasses =
      block.type === "ol"
        ? "list-decimal pl-5 space-y-1.5 my-2 text-slate-800 dark:text-slate-200"
        : "list-disc pl-5 space-y-1.5 my-2 text-slate-800 dark:text-slate-200";

    return (
      <ListTag key={`list-${index}`} className={listClasses}>
        {block.items.map((item, idx) => (
          <li key={idx} className="leading-relaxed">
            {renderInlineFormattedText(item)}
          </li>
        ))}
      </ListTag>
    );
  }

  return (
    <p
      key={`p-${index}`}
      className="mb-2.5 last:mb-0 leading-relaxed text-slate-800 dark:text-slate-200"
    >
      {renderInlineFormattedText(block.content)}
    </p>
  );
}

/**
 * Parses structured markdown text into safe React elements.
 *
 * @param {string} text
 * @returns {React.ReactNode}
 */
export default function FormatMessage({ text }) {
  const blocks = parseFormattedBlocks(text);
  if (blocks.length === 0) return null;

  return (
    <div className="space-y-1">
      {blocks.map((block, index) => renderFormattedBlock(block, index))}
    </div>
  );
}
