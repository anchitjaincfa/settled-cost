# ADR 0002: origin isolation

Status: accepted.

Simulated, test, and future live origins never aggregate. Origin is server/build-stamped, part of canonical bytes, present in every metric projection and receipt, and visible on pages, print, exports, filenames, and social images.

The public preview schema accepts only `simulated`. Future live data uses a separate project and loader. A mixed-origin batch is rejected rather than filtered.
