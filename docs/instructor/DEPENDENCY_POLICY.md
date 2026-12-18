# Dependency version policy

This document is the source of truth for dependency versions that should not be
updated independently. It exists for maintainers and reviewers; attendee READMEs
should still explain any pin that attendees must preserve while completing a lab.

The committed projects use exact package versions so workshop snapshots remain
reproducible. An exact version is not automatically a protected pin. Most package
updates in custom projects are acceptable after the snapshot, its README, and the
affected behavior have been validated together. Template-based labs generally
follow the selected template's dependency baseline instead.

## Template alignment and custom projects

Choose dependency versions according to how attendees create the project, not
only whether a newer package restores or builds.

- **AI Web Chat (Parts 4, 10, and 11):** generally keep packages aligned with the
  selected AI Web Chat template, including its ingestion and provider integrations.
  Prefer updating the template and validating the complete progression over
  independently upgrading generated packages.
- **MCP SDK labs (Parts 5 and 6, plus protocol tests):** generally follow the
  selected `mcpserver` template's package baseline and compatible MCP SDK versions.
  Keep the servers and test client aligned; do not routinely add an SDK upgrade
  step just because a newer release is available.
- **Custom projects (chat, RAG, agents, and eShopLite):** dependencies may advance
  independently of AI Web Chat or MCP template releases. This includes the Part 3
  MEDI checkpoint, even where it reuses template-style ingestion APIs. Preserve
  compatibility boundaries, paired snapshots, and the Parts 2-to-3 progression;
  update README commands and validate the affected behavior.

Template alignment is the default, not an absolute prohibition on overrides.
Security fixes and intentional workshop migrations may require a different
version. Document the reason, affected packages, and validation here and in the
relevant README or instructor template notes. The existing Aspire 17 alignment,
MCP 2.4.1 promotion, and security overrides below are documented exceptions, not
permission to upgrade all other template dependencies.

The same package may therefore have different tested versions in a custom
project and a template-based lab. Do not normalize versions across unrelated
projects solely for consistency.

### Dependabot behavior

The MCP and GenAiLab update units in `.github/dependabot.yml` set
`open-pull-requests-limit: 0` to disable ordinary version-update PRs. Review their
dependencies when refreshing the selected templates, including the documented
exceptions. This setting does not disable Dependabot security-update PRs;
security alerts and updates must remain enabled in the repository settings.
Do not replace it with blanket dependency ignore rules.

Custom-project update units retain weekly grouped version updates and a seven-day
cooldown. Generated PRs still require the policy and validation checks below.
Existing PRs require separate review; this configuration change is not a
disposition or authorization to close them.

## Constraint types

- **Security override:** a direct reference promotes a safe transitive version.
  Keep it until the parent dependency resolves a safe version without the override.
- **Compatibility boundary:** another package or generated API limits the allowed
  version range. Do not cross the boundary without updating the dependent package
  and code together.
- **Coordinated set:** several packages, projects, or workshop parts describe one
  working state. Move the full set together.
- **Template baseline:** the version records the output or APIs of a template used
  by the lab. Re-scaffold and compare before changing it.

## Active constraints

### Security and compatibility overrides

| Dependency | Scope | Why it is direct or constrained | Revisit when |
| --- | --- | --- | --- |
| `Microsoft.Bcl.Memory` 10.0.12 | Part 3 MEDI checkpoint | Promotes the transitive dependency brought in by tokenizer packages above a version with a high-severity advisory. | A restore without the direct reference resolves a non-vulnerable version. A newer safe patch may replace 10.0.10 after affected builds remain warning-free. |
| `Microsoft.Bcl.Memory` 10.0.12 | Part 11 GenAiLab web app | Promotes the transitive dependency brought in by tokenizer packages above a version with a high-severity advisory. | A restore without the direct reference resolves a non-vulnerable version. A newer safe patch may replace 10.0.12 after affected builds remain warning-free. |
| `SQLitePCLRaw.bundle_e_sqlite3` 3.0.5 | Part 3 MEDI checkpoint; both Part 9 Products projects; Part 4 Docker-free instructions | Pins the verified native SQLite baseline for the preview connector and local template paths. Part 9's EF Core 11 already resolves this version; its paired direct references keep the baseline explicit. | The parent packages resolve a non-vulnerable native bundle without the override. A newer safe patch is allowed after local SQLite and vector-search behavior is tested. |
| `Microsoft.Extensions.VectorData.Abstractions` resolved 10.1.0 | Part 3 MEDI checkpoint with SqliteVec 1.74.0-preview | SqliteVec's search implementation requires `VectorSearchOptions<T>.OldFilter`. Promoting the abstractions to 11.0.1 in an experimental combined MEDI/agent graph compiled but threw `MissingMethodException` during search. The separate Part 3 graph passes ingestion and search on 10.1.0. | Update the connector and vector abstractions together and run actual SQLite ingestion/search; do not copy Part 8's transitive vector version into Part 3. |

The versions above are the currently verified safe versions, not permanent maximums.
For a security override, prefer the smallest update that keeps the graph free of
known advisories and preserves the lab behavior.

### Coordinated and template-bound versions

| Dependency set | Scope | Constraint | Revisit procedure |
| --- | --- | --- | --- |
| Aspire 17.0.1 hosting/client packages and CLI; AI template 11.1.0-preview.3.26607.12 | Parts 4, 10, and 11 GenAiLab progression | The .NET 11 template still emits mixed Aspire 13 versions. Explicit hosting packages, the CLI bundle, and path-based AddDotnetProject resources replace the old AppHost SDK. The Azure OpenAI preview is a separately versioned exception below. | Update Part 4, Part 10, the complete Part 11 solution, shared CLI setup/CI, and template notes together. Re-scaffold Qdrant, Search, and Docker-free variants; test orchestration and deployment configuration. |
| `Aspire.Hosting.AppHost` / `Aspire.Hosting.Dotnet` and Aspire CLI 17.0.1 | Part 9 `eShopLite-start` and `eShopLite` | Both AppHosts use `Microsoft.NET.Sdk`, explicit hosting packages, the CLI bundle, and path-based `AddDotnetProject` resources. Keep packages and the documented/CI CLI version aligned. The start and answer projects must remain equivalent before AI changes. | Update both AppHosts, Part 1 CLI setup, Part 9 instructions, and the Part 9 CI installation together. Build both complete solutions and exercise orchestration and AI flows. An AppHost-only build no longer compiles the service projects. |
| ASP.NET Core OpenAPI / EF Core SQLite 11.0.1; Extensions.AI / Http.Resilience / ServiceDiscovery 11.0.1 | Both Part 9 solutions on `net11.0`; AI packages only in the answer key | Shared infrastructure versions remain aligned across start and answer. Keep the starting store free of AI dependencies. | Update the paired projects and Part 9 package commands together; validate catalog seeding, keyword search, vector indexing/search, and grounded answers. |
| `mcpserver` template and `ModelContextProtocol` 2.4.1 | Parts 5 and 6 MCP servers and protocol tests | SDK 11.0.101 emits `net11.0`, Hosting 11.0.1, and MCP 2.1.0. Part 5 explicitly promotes MCP to 2.4.1, matching Part 6 and the `ModelContextProtocol.Core` test client. Packaging and the 2025-10-17 registry schema remain template-derived. | Re-scaffold Part 5 with the SDK template, compare packaging and metadata, then build and exercise both stdio servers with a compatible client. Keep the registry schema tied to the template and registry specification rather than the SDK protocol version. |
| `Microsoft.Extensions.AI` / `.OpenAI` 11.0.1 and `Microsoft.Agents.AI` 1.29.0 | Parts 2, 3, and 8, including both Part 3 verifiers | Agent Framework 1.29.0 requires Extensions.AI 11.0.1. Keep the core and OpenAI adapter aligned across this progression; the adapter resolves OpenAI 2.15.0 alongside Azure.AI.OpenAI 2.1.0. | Evaluate the full dependency graph and compile the README snippets. Exercise streaming, typed summaries, ingestion/retrieval, agent sessions, and tool invocation before changing the set. |
| `Microsoft.Extensions.DataIngestion*` previews | Part 3 MEDI checkpoint and Part 11 GenAiLab | These packages are prerelease. GenAiLab follows the selected AI Web Chat template; the custom Part 3 checkpoint may upgrade independently after validating its ingestion APIs and connector graph. | Re-run the relevant template or checkpoint flow, reconcile API changes, and update instructions and snapshots together. Do not normalize versions across parts solely for consistency. |
| `Aspire.Azure.AI.OpenAI` / transitive `Aspire.OpenAI` 13.6.5-preview.1.26559.7 | Parts 4, 10, and 11 GenAiLab | No 17.x Azure integration is available on the checked feed. This separately released preview restores/builds with the Aspire 17.0.1 hosting/Search/Qdrant set and Extensions.AI 11.1.0; it does not depend on Hosting.AppHost 13.x. | Recheck package metadata and the complete resolved graph before changing either integration. Preserve the named existing-resource connection and validate live AI flows; do not guess a matching 17.x version. |
| `Microsoft.SemanticKernel.Connectors.SqliteVec` preview | Parts 3 and 9 | The workshop relies on prerelease vector-store APIs and on its SQLite transitive graph. | Validate compilation, ingestion/search behavior, and the SQLite security override before changing it. |

Part 3 deliberately retains DataIngestion and Markdig
`10.10.0-preview.1.26459.2`, SqliteVec `1.74.0-preview`, and tokenizer data
`2.0.1` on `net11.0`. Their dependency metadata permits the promoted AI
abstractions, and credential-free ingestion/search with fixture embeddings
passes using the existing reader/chunker/writer APIs. This is not a live Foundry
retrieval test. Do not
equate the package major version with the target framework or adopt a newer
ingestion preview merely to match it. Preserve the Memory and SQLite security
overrides; their removal is not part of this migration. Part 11's ingestion
baseline is now DataIngestion/Markdig/MarkItDown
`11.1.0-preview.1.26607.12`, Extensions.AI and its OpenAI adapter `11.1.0`,
and VectorData.Abstractions resolved `10.8.2`, based on template
`11.1.0-preview.3.26607.12`. The existing ingestion source APIs still compile.
Preserve tokenizer data `2.0.1`, OpenTelemetry `1.21.0`, and the Memory override
through explicit attendee steps rather than silently accepting template
downgrades. Configuration/build/audit validation does not replace live ingestion
or AI checks.

Part 9 retains SqliteVec `1.74.0-preview` and its resolved
`Microsoft.Extensions.VectorData.Abstractions` `10.1.0`; retargeting to `net11.0`
does not require promoting that abstraction. Do not copy a newer vector version
from an unrelated agent graph without testing real SQLite ingestion and search.
Both Products projects retain the explicit SQLite bundle `3.0.5` baseline.
EF Core SQLite `11.0.1` also requires that version transitively, so the direct
reference no longer promotes EF Core's version; it keeps the paired snapshot
baseline explicit alongside the preview vector connector.

The former Part 9 `Microsoft.OpenApi` `2.13.1` override and 2.x boundary were
removed in the .NET 11 migration. `Microsoft.AspNetCore.OpenApi` `11.0.1`
requires `[3.11.0, 4.0.0)` and resolves `Microsoft.OpenApi` `3.11.0` without a
direct override. Review that resolved graph and the generated OpenAPI endpoint
when updating it; do not restore the incompatible 2.x pin. GenAiLab's independent
dependency constraints are unchanged.

## Versions that are not protected pins

Routine exact references such as stable `Microsoft.Extensions.*` packages other
than `Microsoft.Extensions.DataIngestion*`, OpenTelemetry, and patch-level runtime
packages in custom projects generally record the last tested snapshot. They may
be updated, but related packages should stay on compatible versions and every
affected snapshot must continue to build without warnings. In template-based
labs, these packages still follow the template-alignment default above unless
there is a documented exception.

Major updates are never routine in this repository. For example,
`ModelContextProtocol` 1.x to 2.x, `Microsoft.OpenApi` 2.x to 3.x, or an Agent
Framework release with API changes must be isolated and checked against the lab's
code and teaching flow. Do not group unrelated major updates into one pull request.

## Reviewing a dependency change

Use the [dependency update review skill](../../.github/skills/dependency-update-review/SKILL.md)
to apply this checklist consistently to Dependabot and manual package updates.

1. Determine whether the affected project follows a template baseline or is a
   custom project. For template-based labs, compare against the selected template
   and identify any documented exception before proposing an independent upgrade.
1. Classify each update as routine, security override, compatibility boundary,
   coordinated set, or template baseline.
1. Check the affected README for package commands and explanations. Update it when
   the committed snapshot would no longer be produced by following those steps.
1. Keep paired projects aligned, especially Part 9's start and completed snapshots
   and the Parts 4, 10, and 11 GenAiLab progression.
1. Inspect the resolved transitive graph and vulnerability report. Confirm that a
   proposed removal of an override still resolves a safe version.
1. Build every affected CI target in Release with zero warnings. For major,
   prerelease, template, or provider changes, also run the relevant attendee flow.
1. Record why a protected pin changed or was removed in the pull request and update
   this inventory in the same change.
1. After repairing a generated dependency pull request, reconcile its title and
  description with the final diff and resolve review threads only after recording
  the validation evidence.

Use the `workshop-testing` skill when an update requires re-scaffolding a project,
reconciling a snapshot, or exercising the workshop as an attendee.
