import { api, nat, list, id, unique, check, stable } from "../core.js";
export const run = api(({ events, budget = 128, seen = [] }) => {
  nat(budget, 0, 4096);
  const done = new Set(unique(list(seen, 0, 20000).map(id))),
    queue = new Map(),
    duplicates = [];
  for (const e of list(events, 0, 4096)) {
    const k = id(e.eventId);
    if (e.parentEventId != null) id(e.parentEventId);
    nat(e.priority ?? 50, 0, 10000);
    if (done.has(k) || queue.has(k)) {
      if (queue.has(k)) check(stable(queue.get(k)) === stable(e), "conflict");
      duplicates.push(k);
    } else queue.set(k, e);
  }
  const ordered = [];
  // Scan only bounded pending rows. Map insertion order breaks ties.
  while (queue.size && ordered.length < budget) {
    let best = null;
    for (const e of queue.values())
      if (
        (e.parentEventId == null || done.has(e.parentEventId)) &&
        (!best || (e.priority ?? 50) < (best.priority ?? 50))
      )
        best = e;
    if (!best) break;
    ordered.push(best);
    queue.delete(best.eventId);
    done.add(best.eventId);
  }
  const remaining = [...queue.values()],
    exhausted = remaining.length > 0 && ordered.length === budget;
  check(done.size <= 20000, "close replay window");
  return {
    ordered,
    remaining,
    seen: [...done],
    diagnostics: {
      duplicates,
      exhausted,
      blocked: exhausted ? [] : [...queue.keys()],
    },
  };
});
