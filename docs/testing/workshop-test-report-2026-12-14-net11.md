# Workshop Test Report - 2026-12-14 (.NET 11 labs)

## Environment

- OS: Windows x64.
- Selected .NET SDK: 11.0.101, resolved from the checkout using `global.json`.
- Installed SDKs: 10.0.405 and 11.0.101.
- MCP template: SDK-provided `mcpserver` in 11.0.101; local stdio transport,
  default target `net11.0`.
- NuGet sources: the machine's public package-feed proxy and Visual Studio
  offline packages. No repository feed configuration was added or changed.
- Docker/Podman: not used; the optional container example's publish command was
  checked, but no container image was built or run.
- AI Web Chat template: not used; the GenAiLab/Aspire migration is outside this scope.
- Scope: issue [#769](https://github.com/dotnet-presentations/ai-workshop/issues/769),
  Parts 2, 3, 5-8, both Part 3 verifiers, and the MCP runner.
- Attendee projects were generated under gitignored `test-workspace/`.
  The initial December 14 checks did not read credentials or call models.
  The authorized December 16 follow-up used locally configured Foundry user
  secrets and made live calls, as detailed below. No package publication,
  global tool installation, or Azure provisioning occurred.

## Results

| Part | Status | Notes |
| --- | --- | --- |
| 1 - Setup | Skipped | Existing SDK resolution was checked; no full setup walkthrough. |
| 2 - Build Chat App | Pass | README source/package parity and Release build pass. December 16 live streaming, conversation history, and typed summaries pass. |
| 3 - Add RAG | Pass | Manual/MEDI source parity, verification builds, and fixture checks pass. December 16 real embeddings, SQLite ingestion/search, grounded answers, and out-of-context refusal pass. |
| 4 - AI Web Chat Template | Skipped | Owned by the GenAiLab migration. |
| 5 - MCP Server Basics | Pass with issues | Fresh scaffold, source/package parity, real stdio discovery/calls, and seven-package validation pass. IDE UI integration was not exercised. |
| 6 - Enhanced MCP Server | Pass with issues | Migrated snapshot and isolated scratch copy pass real business-tool protocol checks. IDE UI integration was not exercised. |
| 7 - MCP Publishing | Pass with issues | Local packing, package contents, and framework-dependent container publish pass. Publishing and actual container execution were intentionally skipped. |
| 8 - Agent Framework Basics | Pass | README source/package parity and scripted checks pass. December 16 live order-tool calls, session context, missing-order handling, and optional MCP tool selection pass. |
| 9 - Adding AI to an Existing App | Skipped | Separate migration. |
| 10 - Choosing Providers and Services | Skipped | Separate migration. |
| 11 - Deployment | Skipped | Separate migration; no deployment attempted. |

Status: Pass / Pass with issues / Fail / Skipped. Here, "Pass with issues"
includes explicitly unperformed validation, not just observed defects.

## Part detail

### Parts 2 and 3 - Console and RAG

- **What was run:** fresh `dotnet new console` scaffolds; exact CLI package
  commands extracted from the READMEs; builds of generated README code; restore,
  Release builds, and transitive audits of ChatApp, RagChatApp, and
  `checkpoints/verify/Checkpoints.slnx`.
- **Result:** all four snapshot projects and generated code compile without
  warnings. README source comparison, excluding comments and whitespace,
  matches the completed chat app and both checkpoint source files. Package
  references from the README commands match their snapshots.
- **Runtime check:** on the exact MEDI checkpoint package graph, a credential-free
  fixture ingested `contoso-trailblazer-3000.md` through `MarkdownReader`,
  `TiktokenTokenizer`, `SemanticSimilarityChunker`, and `VectorStoreWriter`.
  SQLite vector search returned one nonempty content result. The fixture used
  1,536-dimensional deterministic vectors, not real embeddings; this checks
  binary/native compatibility and pipeline execution, not semantic quality.
- **Documentation clarity:** Part 2 now selects .NET 11 in Visual Studio and
  pins Azure.AI.OpenAI as well as the Extensions packages. Part 3 no longer asks
  attendees to install whichever ingestion/SqliteVec prerelease is latest.
- **Snapshot updated:** yes, framework and supporting AI/configuration/logging
  packages. No changes to the teaching code or credential configuration were needed.

### Parts 5 and 6 - MCP servers

- **What was run:** SDK template help and a fresh `dotnet new mcpserver`
  scaffold; README tool/host additions and package commands; Release builds;
  `tests/McpStructuredOutputTests` against both committed servers and a separate
  scratch progression.
- **Result:** real stdio tool discovery, advertised input/output schemas, random
  number boundaries, Celsius weather, five-day forecasts, business searches,
  order consistency, and missing-record behavior pass. No major-version runtime
  roll-forward is needed.
- **Snapshot comparison:** the SDK template still has a global-namespace
  `RandomNumberTools` class without structured output. The README's namespace,
  structured-content attribute, weather tool, and host additions reproduce the
  snapshot sources. The manifest matches unchanged.
- **Snapshot updated:** both targets are `net11.0` and Hosting is 11.0.1.
  MCP remains 2.4.1 in both servers and the Core client runner. Part 6 keeps its
  framework-dependent packaging and drops `RollForward=Major`.
- **CI:** all nine matrix entries remain. Only the now-unneeded .NET 10 runtime
  installation in the MCP verification job was removed.

### Part 7 - Publishing

- **What was run:** `dotnet pack -c Release -warnaserror` on the generated Part 5
  project, followed by ZIP/nuspec inspection.
- **Result:** seven packages: one base package and six RID packages
  (`win-x64`, `win-arm64`, `osx-arm64`, `linux-x64`, `linux-arm64`,
  `linux-musl-x64`). The base contains `.mcp/server.json`, `README.md`, and
  `tools/any/any/DotnetToolSettings.xml`, with both `DotnetTool` and `McpServer`
  package types. Each RID package contains its server executable. Only Windows
  x64 server execution was tested.
- **Documentation clarity:** the manifest schema stays at 2025-10-17; it is not
  the MCP SDK version. Runtime requirements now distinguish .NET 11 SDK tooling
  from self-contained executables. Container tags use .NET 11, and publishing
  explicitly disables self-contained/single-file output for the DLL entry point.
- **Container publish:** the documented framework-dependent command succeeds;
  its runtime configuration names `net11.0` and `Microsoft.NETCore.App` 11.0.0.
  This does not establish that the full Dockerfile builds or runs.
- **Snapshot updated:** no new Part 7 snapshot. No package was published.

### Part 8 - Agents

- **What was run:** fresh console scaffold, README package commands and full
  program compilation; a scripted `IChatClient` fixture around `AsAIAgent`,
  `CreateSessionAsync`, and `RunAsync`; the optional MCP bridge with the real
  Part 5 server and a client that rejects model calls.
- **Result:** the scripted agent invoked the order tool once, consumed its
  result, and retained the first user message for a follow-up session turn.
  The MCP excerpt discovered three tools, created an agent with `tools:
  [.. mcpTools]`, and called the weather tool over stdio. These initial scripted
  checks did not establish real model tool selection; the live follow-up below
  now covers that path.
- **Snapshot updated:** target .NET 11, Agent Framework 1.29.0, Extensions.AI and
  its OpenAI adapter 11.0.1, and UserSecrets 11.0.1. The standalone sample still
  uses its local order tool; MCP remains optional.

## Live Foundry follow-up - 2026-12-16

The user configured the bulk credential script and authorized live validation.
Fresh attendee projects were generated again from the README commands and code,
then built in Release with warnings treated as errors. All builds passed with
zero warnings and errors. The model deployments were `gpt-5-mini` and
`text-embedding-3-small`; embeddings used 1,536 dimensions.

The scratch builds used `-p:UserSecretsId=<matching-snapshot-id>` to read the
existing Part 2, Part 3, or Part 8 user secrets in place. No credentials were
copied into scratch projects, command arguments, or committed evidence.
Captured session-local output was sanitized before saving. Teaching source and
package versions did not need further changes.

| Flow | Live assertions and observed result |
| --- | --- |
| Part 2 streaming and history | Two turns through the sample's streaming API both returned the supplied nickname `CopperFinch`, including the follow-up without repeating the nickname in the question. |
| Part 2 typed summary | The `summary` command returned nonempty Topic, Sentiment, and Follow-ups fields through the typed response path; the app exited cleanly. |
| Part 3 manual RAG | Embedded all 11 guide chunks. Answers identified the 2-year manufacturing-defect warranty and air-drying away from heat/radiators. A 2022 World Cup question was declined rather than answered from general knowledge. |
| Part 3 MEDI RAG | Real Markdown ingestion, semantic chunking, SQLite vector writing/search, and model answers succeeded on the isolated MEDI dependency graph. The same warranty, drying, and out-of-context checks passed; ingestion reported `Succeeded: 'True'`. |
| Part 8 local order tool | Four session turns covered ORD-1001 shipped status, a follow-up recalling its ID, ORD-1002 processing status, and missing ORD-9999. Test-only stderr tracing in the scratch tool confirmed actual model-driven invocation for all three order IDs. |
| Part 8 optional MCP bridge | A scratch client discovered three Part 5 tools and passed them to `AsAIAgent`. A forwarding chat-client observer recorded the model's `get_current_weather` call for Seattle and consumption of the stdio result. The final answer matched the returned mock weather: 3 degrees Celsius and Heavy Rain. |

These are focused live correctness checks, not a model-quality benchmark or a
performance measurement. The MCP server still returns simulated weather; only
the Foundry model and MCP protocol/tool-selection path were live. Interactive
IDE workflows, Linux/macOS, full container execution, and an integrated
all-parts attendee walkthrough remain outside the completed checks.

## Snapshot reconciliation

| Snapshot | Differences found | Resolution |
| --- | --- | --- |
| Part 2 ChatApp | .NET 10 target, older AI/support packages, unpinned provider command | .NET 11 and exact documented package set; source unchanged. |
| Part 3 RagChatApp and manual verifier | Same older baseline as Part 2 | Coordinated with Part 2; linked checkpoint source retained. |
| Part 3 MEDI verifier | Newer latest previews would not reproduce the pinned checkpoint | Pin README commands to the tested previews and retain protected overrides. |
| Part 5 MyMcpServer | Fresh template uses Hosting 11.0.1 and MCP 2.1.0 | Keep template layout; explicitly promote MCP to tested 2.4.1. |
| Part 6 ContosoOrdersMcpServer | .NET 10, old Hosting, major runtime roll-forward | .NET 11/Hosting 11.0.1 without roll-forward workaround; preserve business tools. |
| Part 8 AgentApp | New framework package requires AI 11.0.1 | Align core/adapter and README routes together; source unchanged. |
| MCP verifier | .NET 10 executable target | .NET 11; existing protocol assertions pass unchanged. |

## Dependency decisions

| Set | Classification | Decision and evidence |
| --- | --- | --- |
| .NET 11 scaffold and Hosting 11.0.1 | Template baseline | Matches SDK 11.0.101 output; both real servers and local packing pass. |
| AI/core adapter 11.0.1 and Agent Framework 1.29.0 | Coordinated set; AI major upgrade | Nuspec metadata requires the promoted AI set; adapter resolves OpenAI 2.15.0. Generated programs compile; scripted runtime and December 16 live chat/RAG/agent/MCP checks pass. |
| UserSecrets/Logging.Console 11.0.1 | Coordinated set; major upgrade | Align with the .NET 11 support-package family; all affected generated and committed programs build warning-free. |
| Azure.AI.OpenAI 2.1.0 | Coordinated set | Retained and now explicitly documented; compatible restore with the selected adapter. |
| MCP server/Core client 2.4.1 | Template baseline | Retained as one server/client set; real protocol checks pass. |
| DataIngestion/Markdig 10.10.0-preview.1.26459.2 and SqliteVec 1.74.0-preview | Coordinated set; prereleases | Retained tested reader/chunker/writer APIs and exact package graph; isolated native ingestion/search passes. |
| VectorData abstractions resolved 10.1.0 | Compatibility boundary | Required by the retained SqliteVec binary; see the failed combined-graph experiment below. |
| Memory 10.0.12 and SQLite bundle 3.0.5 | Security overrides | Retained. No override-removal experiment or policy relaxation. |

All eight migrated projects reported no known vulnerable packages, including
transitive dependencies, using the configured sources at validation time.
This is not a guarantee against later advisories or a verification of direct
nuget.org access.

## Issues

1. **Do not combine the MEDI and agent dependency graphs just to share a test
   harness.** An initial fixture combined their references and promoted
   VectorData abstractions to 11.0.1 through Agent Framework. Ingestion compiled
   and wrote data, but search threw `MissingMethodException` for
   `VectorSearchOptions<T>.get_OldFilter()`. Repeating ingestion/search with the
   actual separate MEDI graph, which resolves VectorData 10.1.0, passed. No
   production project combines those graphs. The compatibility boundary is now
   recorded in `docs/instructor/DEPENDENCY_POLICY.md`; do not independently
   promote that transitive package in Part 3.
1. **Initial live-AI gap closed on December 16.** The initial pass deliberately
   skipped credentials and model quota while authorization was unavailable.
   The authorized follow-up above now verifies chat streaming, typed summaries,
   real embeddings/grounding, and model-driven local/MCP tool selection.
1. **IDE and cross-platform checks remain limited.** No interactive Visual Studio
   or VS Code walkthrough, Linux/macOS execution, or full container build was
   performed. Real protocol checks validate the server contracts, not IDE
   discovery or approval UX.

## Validation commands

For each affected CI target, plus the MCP runner:

```powershell
dotnet restore "<project-or-solution>" -warnaserror --verbosity quiet
dotnet build "<project-or-solution>" -c Release --no-restore -warnaserror --verbosity quiet
dotnet list "<project-or-solution>" package --vulnerable --include-transitive
```

Targets: Part 2 ChatApp, Part 3 RagChatApp, Part 3 Checkpoints.slnx (two projects),
Part 5 MyMcpServer, Part 6 ContosoOrdersMcpServer, Part 8 AgentApp, and
tests/McpStructuredOutputTests.

Additional checks:

```powershell
dotnet run --project tests\McpStructuredOutputTests -c Release --no-build
dotnet pack "test-workspace\attendee\Part 05 - MCP Server Basics\MyMcpServer" -c Release -warnaserror --verbosity quiet
dotnet publish "test-workspace\attendee\Part 05 - MCP Server Basics\MyMcpServer\MyMcpServer.csproj" -c Release -o test-workspace\container-publish --self-contained false -p:PublishSingleFile=false -warnaserror --verbosity quiet
markdownlint <changed-markdown-files>
markdown-link-check --config .markdown-link-check.json --quiet --retry <changed-markdown-files>
git diff --check
```

The same MCP verifier also ran from the scratch progression's root against its
generated servers. README code/package extraction, fixture source, and package
inspection were session-local checks rather than new repository tooling.

For the live follow-up, each generated console project was rebuilt with the
corresponding snapshot's user-secrets identity, then executed from its own
project directory so `sample-docs` and SQLite paths matched the README:

```powershell
dotnet build "<scratch-project>" -c Release --no-restore -warnaserror "-p:UserSecretsId=<matching-snapshot-id>" --verbosity quiet
dotnet "<scratch-project-directory>\bin\Release\net11.0\<assembly-name>.dll"
```

Inputs and assertions are listed in the live-results table. The order-tool
trace and forwarding MCP observer existed only in scratch validation code.
Endpoint/key values were not printed or included in this report.

## Recommended documentation improvements

The framework selections, exact package commands, MCP template provenance,
Part 7 requirements/container publish settings, dependency-policy boundaries,
and transition guidance were updated in this change. Preserve the remaining
.NET 10 web-runtime bridge until the sibling migrations land.

## Summary

The .NET 11 console/RAG/MCP/agent migration passes the affected warning-free
builds, current-source audits, README scaffold/source parity, MCP protocol and
package checks, and credential-free agent/MEDI runtime checks. The December 16
follow-up also passes live Foundry streaming, typed summaries, both RAG paths,
order-agent sessions/tools, and the optional MCP bridge. This is not a completed
all-parts attendee walkthrough; IDE, cross-platform, and container limitations
remain for the integration pass.
