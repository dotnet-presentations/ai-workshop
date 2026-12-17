# DOMPurify regression tests

From the repository root, run:

```powershell
node --test tests/DomPurifyTests/dompurify.test.mjs
```

Requires Node.js 24 or newer and an installed Edge, Chrome, or Chromium browser.
No npm packages or live AI services are needed. The runner detects common browser
locations; set `BROWSER_PATH` to an executable if yours is elsewhere.

The runner serves only the test cases and the actual vendored module over a
loopback HTTP server, runs a headless browser with a temporary profile, and
removes the profile afterward.

The cases cover allowed-attribute rewriting after an attribute removal, detached
subtree cleanup with and without named-property isolation, and the chat app's
string-sanitization options. The first three cases fail against DOMPurify 3.4.13
and pass against the unmodified upstream 3.4.18 distribution.
