// IV boundary: finite, plain public data. Never traverse the host Game.
export function check(ok, msg = "invalid input") {
  if (!ok) throw new TypeError(msg);
}
export function num(v, min = -1e12, max = 1e12) {
  check(Number.isFinite(v) && v >= min && v <= max, "number outside range");
  return v;
}
export function nat(v, min = 0, max = 1e9) {
  check(Number.isSafeInteger(v), "expected integer");
  return num(v, min, max);
}
export function unit(v) {
  return num(v, 0, 1);
}
export function id(x) {
  check(
    typeof x === "string" &&
      x.length > 0 &&
      x.length <= 512 &&
      x.trim() === x &&
      !Object.hasOwn(Object.prototype, x) &&
      x !== "prototype",
    "invalid ID",
  );
  return x;
}
export function obj(o) {
  check(
    o &&
      typeof o === "object" &&
      !Array.isArray(o) &&
      Object.getPrototypeOf(o) === Object.prototype,
    "expected JSON object",
  );
  return o;
}
export function keys(o, names) {
  for (const k of Object.keys(obj(o)))
    check(names.includes(k), "unknown field " + k);
  return o;
}
export function list(v, min = 0, max = 10000) {
  check(Array.isArray(v) && v.length >= min && v.length <= max, "list size");
  return v;
}
export function unique(v) {
  check(new Set(v).size === v.length, "duplicate");
  return v;
}
export function one(v, options) {
  check(options.includes(v), "invalid enum " + String(v));
  return v;
}
export function seed(v) {
  return nat(v, 0, 4294967295);
}
export function rng(s) {
  let x = seed(s);
  return () => {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    return x / 4294967296;
  };
}
export function copy(root) {
  let left = 300000;
  function clone(x, d) {
    check(--left >= 0 && d <= 48, "JSON budget");
    if (typeof x === "number")
      return num(x, -Number.MAX_VALUE, Number.MAX_VALUE) || 0;
    if (x === null || typeof x === "boolean" || typeof x === "string") return x;
    const arr = Array.isArray(x),
      out = arr ? [] : {};
    if (arr) list(x, 0, 50000);
    else obj(x);
    const names = Object.keys(x);
    if (arr) check(names.length === x.length, "sparse array");
    for (const [i, k] of names.entries()) {
      check(
        !/^(?:__proto__|prototype|constructor|secret|private|hidden|password|token|credentials|rngState|futureOutcome)$/i.test(
          k,
        ),
        "restricted field",
      );
      if (arr) check(k === String(i), "array key");
      const prop = Object.getOwnPropertyDescriptor(x, k);
      check(prop && Object.hasOwn(prop, "value"), "data property required");
      out[k] = clone(prop.value, d + 1);
    }
    return out;
  }
  return clone(root, 0);
}
export function api(fn) {
  return (input, hooks = {}) => {
    const result = obj(fn(copy(obj(input)), obj(hooks)));
    return copy({ diagnostics: {}, ...result });
  };
}
export const stable = (x) =>
  JSON.stringify(x, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, v[k]]),
        )
      : v,
  );
export const agendas = Object.freeze([
  "legislation",
  "budget",
  "question",
  "foreign",
  "crisis",
]);
