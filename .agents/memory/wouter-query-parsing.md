---
name: Wouter query parsing
description: Router query-string behavior in the root ToolBox artifact
---

When initializing page state from a query string, use `window.location.search` rather than relying only on the string returned by Wouter's `useLocation()`.

**Why:** In the root artifact preview, Wouter's location value did not consistently include the browser query string on the first render, which caused direct links such as `/tools?q=pdf` to display the full catalog instead of the filtered result.

**How to apply:** Keep the router location as the reactive navigation dependency, but read current query parameters from `window.location.search` when deriving initial or synchronized search/category state.