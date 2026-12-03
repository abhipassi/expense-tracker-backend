// Escapes regex metacharacters so user-supplied search text always matches
// as a literal substring. Without this, a crafted pattern like `(a+)+$`
// passed straight into `new RegExp(search)` causes catastrophic
// backtracking — verified locally: a single ~35-character payload hung
// Node's regex engine for well over 15 seconds on one call. Since both
// Node (if ever tested client-side) and MongoDB's own regex engine (which
// actually evaluates `$regex` during the real query) are vulnerable to
// this independently, this is the single place that must never be skipped
// wherever user input reaches `new RegExp(...)`.
export function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
