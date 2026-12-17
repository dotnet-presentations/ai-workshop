dompurify version 3.4.18
https://github.com/cure53/DOMPurify
License: Apache 2.0 and Mozilla Public License 2.0

To update, replace the `dist/purify.es.mjs` file with an updated version from https://www.npmjs.com/package/dompurify.

This is the unmodified upstream npm distribution. It intentionally supersedes
the template's 3.4.13 module: allowed-attribute rewriting must not discard an
unrelated removal record or skip detached-subtree cleanup during in-place
sanitization. The upstream fix pairs removal bookkeeping with recreated named
properties.

From the repository root, run the focused browser regressions with
`node --test tests/DomPurifyTests/dompurify.test.mjs`.
