# .NET AI Workshop

Teaching repository for a one-day, 11-part .NET AI workshop. The active workshop
content is in zero-padded `Part NN - <Name>/` folders; prose and headings use the
unpadded "Part N" form. Some parts deliberately continue work from earlier parts.

The primary SDK baseline is **.NET 11**, selected by root `global.json`, with
**Microsoft Foundry (Azure OpenAI)** as the default provider. Snapshots temporarily
target `net10.0` pending the coordinated lab migrations; do not confuse SDK
selection with target-framework migration. See
`docs/instructor/SDK_BASELINE.md` for ownership and the immutable .NET 10 fallback.

## Repository invariants

- Treat the root `README.md` as the workshop catalog and pacing authority.
- Keep attendee instructions and their committed code snapshots in sync.
- Scaffold projects with `dotnet new`; do not hand-author project files that the
  workshop teaches attendees to generate.
- Never commit secrets or generated output such as `bin/`, `obj/`, `.vs/`, or
  `.azure/`.
- Preserve a zero-warning restore and build. Use
  `.github/workflows/dotnet-build.yml` for the build matrix and root `global.json`
  for SDK selection in local builds and CI.
- Use `.github/workflows/markdownlint.yml` and `.github/workflows/link-check.yml`
  as the authorities for documentation validation.

## Working in this repository

- Read the nearest part README before changing a lab or snapshot.
- Read `docs/instructor/DEPENDENCY_POLICY.md` before changing or recommending
  dependency versions. AI Web Chat and MCP labs generally follow their selected
  template baselines; custom projects may upgrade independently within the
  documented compatibility and validation constraints. Use the
  `dependency-update-review` skill for dependency reviews and upgrades.
- Prefer plain, direct, attendee-facing prose. Keep time estimates and the root
  schedule aligned when a part's length changes.
- Follow the path-specific instructions in `.github/instructions/` for workshop
  prose, snapshot code, and the shared GenAiLab progression.
- Use the `workshop-testing` skill for attendee-style walkthroughs, snapshot
  reconciliation, or workshop test reports.
- Consult `docs/instructor/` for volatile template behavior and instructor-only
  implementation context instead of duplicating those details here.
