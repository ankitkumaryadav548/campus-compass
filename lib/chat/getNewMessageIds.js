// lib/chat/getNewMessageIds.js
// Pure detector returning only message IDs that newly arrived after initial load.

function extractEntryId(entry) {
  if (entry == null) return "";
  if (typeof entry === "string" || typeof entry === "number") return String(entry);
  return String(entry._id || entry.id || entry.clientId || "");
}

function extractClientId(entry) {
  if (entry && typeof entry === "object" && entry.clientId) {
    return String(entry.clientId);
  }
  return "";
}

export function getNewMessageIds(previousIds = [], nextIds = [], isInitialLoad = false) {
  if (isInitialLoad || !Array.isArray(nextIds) || nextIds.length === 0) {
    return [];
  }

  const prevList = Array.isArray(previousIds) ? previousIds : [];
  const prevIdList = prevList.map(extractEntryId).filter(Boolean);
  const prevSet = new Set(prevIdList);
  const prevClientSet = new Set(prevList.map(extractClientId).filter(Boolean));
  const nextIdList = nextIds.map(extractEntryId).filter(Boolean);
  const nextSet = new Set(nextIdList);

  // An existing ID disappearing indicates a pending/retry bubble replaced in place by its saved copy
  const hasRemovedPreviousId = prevIdList.some((id) => !nextSet.has(id));
  if (hasRemovedPreviousId && nextIdList.length <= prevIdList.length) {
    return [];
  }

  // Anchor after the last persistent previous ID so prepended older messages never animate
  let lastKnownIndex = -1;
  for (let i = nextIdList.length - 1; i >= 0; i--) {
    if (prevSet.has(nextIdList[i])) {
      lastKnownIndex = i;
      break;
    }
  }

  const newIds = [];
  for (let i = 0; i < nextIds.length; i++) {
    const id = nextIdList[i];
    if (!id || prevSet.has(id)) continue;

    const clientId = extractClientId(nextIds[i]);
    if (clientId && (prevSet.has(clientId) || prevClientSet.has(clientId))) {
      continue;
    }

    // Ignore entries inserted ahead of existing messages (e.g. "Load older messages")
    if (lastKnownIndex !== -1 && i < lastKnownIndex) {
      continue;
    }

    // Ignore in-place replacement of a pending item that sits right at the tail
    if (hasRemovedPreviousId && i < prevIdList.length) {
      continue;
    }

    newIds.push(id);
  }

  return newIds;
}
