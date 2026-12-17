# Workshop Test Report - 2026-12-16 Integrated Attendee Journey

## Environment

- Scope: issue [#773](https://github.com/dotnet-presentations/ai-workshop/issues/773),
  Parts 1-11, including bonus MCP checks and available alternative paths.
- Tested source: `70d14084dbffc63b84fd2712d27eae6db4cb0bed`, the integrated merge
  of [#786](https://github.com/dotnet-presentations/ai-workshop/pull/786).
  The worktree was fast-forwarded after the user confirmed #772 was merged.
  Subsequent repository changes are this report, its index entry, and the
  Part 7 Docker-context documentation fix; no snapshot implementation changed.
- OS: Windows x64, reported as `Microsoft Windows 10.0.26300`.
- Selected SDK: **11.0.101**, through root `global.json`.
  Installed SDKs: 9.0.200, 9.0.321, 10.0.116, 10.0.405, 11.0.100, 11.0.101.
- Host runtime inventory includes 8.0.34, 9.0.2/9.0.23, 10.0.15/10.0.16,
  and 11.0.0/11.0.1. This was not a clean, .NET-11-only Windows installation.
- Aspire CLI: exact **17.0.1** bundle, task-local; the shared 13.5.3 installation
  was left unchanged. CLI update notices were not treated as an instruction to
  advance the coordinated workshop pin.
- AI template: **Microsoft.Extensions.AI.Templates 11.1.0-preview.3.26607.12**,
  installed in a private template hive. The older shared template was untouched.
- Docker Desktop: client/server 29.9.3, `desktop-linux`; started for this run.
  The Part 7 Linux image reported only `Microsoft.NETCore.App 11.0.1`.
- Azure Developer CLI: **1.39.1**. Local generation succeeded with this installed
  version; this does not rerun deployment with the README's checked 1.40.1.
- IDE inventory only: Visual Studio Enterprise 2026 18.13.12511.8; VS Code
  1.146.0, Copilot 1.288.0, Copilot Chat 0.25.1. C#/C# Dev Kit did not appear in
  the VS Code extension inventory. No interactive IDE workflow is claimed.
- Model deployments: **gpt-5-mini** and **text-embedding-3-small**, with real
  Foundry requests and 1536-dimensional embeddings.
- NuGet sources: the existing `packagefeedproxy.microsoft.io` mirror and Visual
  Studio offline packages. Public nuget.org was disabled on the host.
- Automated browser interaction used the integrated browser, not Playwright.
  WSL had only Docker Desktop's distribution, not an attendee Linux environment.

Existing credentials/model quota and isolated local containers were authorized.
Cloud resource changes, managed Search index writes, deployment, and package/image
publication were not. No bulk credential setup or global tooling update was run
on this shared machine. Working credentials were reused without changing existing
secret stores; keys and dashboard tokens are omitted here.

This run reconstructed the continuous **Parts 2 to 3** and **Parts 4 to 10 to 11**
projects rather than substituting independently passing answer snapshots.
Part 9 began with a scratch copy of its intended starting application.

## Results

| Part | Status | Time | Notes |
| --- | --- | --- | --- |
| 1 - Setup | Pass with issues | Not measured | Exact SDK/CLI/template verified in isolation; existing-machine check, not fresh installation or IDE setup |
| 2 - Build Chat App | Pass | Not measured | Real streaming, retained nickname, typed summary, clean exit |
| 3 - Add RAG | Pass | Not measured | Same console project; manual and MEDI paths, real embeddings, grounded facts and refusal |
| 4 - AI Web Chat Template | Pass with issues | Not measured | Qdrant/markitdown and Docker-free SQLite browser chat work; stale local credential corrected without changing secrets |
| 5 - MCP Server Basics | Pass with issues | Not measured | SDK scaffold, actual discovery/calls and schemas pass; interactive Copilot discovery/approval skipped |
| 6 - Enhanced MCP Server | Pass with issues | Not measured | Existing business snapshot exercised through real stdio protocol; IDE workflow skipped |
| 7 - MCP Publishing | Pass with issues | Not measured | Seven packages inspected; adapted Linux container build/protocol pass; literal public-feed build failed; no publication |
| 8 - Agent Framework Basics | Pass | Not measured | Real local order tools/session context and optional model-driven MCP bridge verified |
| 9 - Adding AI to an Existing App | Pass with issues | Not measured | Starting and answer AppHosts, reconstructed Steps 1-2, retrieval/grounding/no-match pass; local model unavailable |
| 10 - Choosing Providers and Services | Pass with issues | Not measured | Actual Part 4 conversion and direct Search scaffold build/audit; Qdrant fallback retained; managed Search runtime skipped |
| 11 - Deployment | Pass with issues | Not measured | Search/fallback configuration, manifests and azd generation pass; real deployment intentionally skipped |

Status uses Pass / Pass with issues / Fail / Skipped. Qualified rows must not be
read as passes for their excluded subpaths. There is no unqualified all-platform,
IDE, managed-Search, or deployment sign-off.

Human workshop pacing was not measured. Automated command durations, diagnosis,
tool installation, and interruptions are not attendee completion times. The
catalog's part ordering and budgets were not changed.

## Part detail

### Part 1 - Setup and isolation

All work happened in the named, ignored `test-workspace/integrated-773` directory;
original committed snapshots were not built in place. An archive of the exact
source SHA supplied build copies, the intended Part 9 starting point, and the
Part 6 exploration snapshot. New taught projects used `dotnet new`.

The shared credential setup script was deliberately not executed: it can persist
user-scoped configuration. Two previously configured secret sets returned HTTP
401. Reusing the already-validated Part 2 credentials through process-local
configuration resolved the Part 8 and GenAiLab requests. This was a local credential
problem, not evidence that package migration or the service registration failed.

### Parts 2 and 3 - One console/RAG progression

Scaffolded ChatApp, applied the README package commands and extracted source, and
built Release with warnings as errors. Live streaming retained the supplied
nickname `CopperFinch` across turns, produced the typed Topic/Sentiment/Follow-ups
summary, and exited normally.

Continued the same console project through both Part 3 implementations. The
manual path loaded 11 chunks from the supplied Trailblazer guide. Both manual
and MEDI paths used real embeddings, answered the two-year manufacturing-defect
warranty and air-drying-away-from-radiators questions, and refused the unrelated
2022 World Cup question. The checkpoint verifier also built successfully.

README-extracted console/agent source and RAG reference variants reconciled with
their intended snapshots/checkpoints. The final console project intentionally
contains the later RAG dependencies rather than remaining a Part 2-only project.

### Part 4 - GenAiLab, Qdrant and Docker-free SQLite

Installed the pinned template in isolation and scaffolded the exact documented
Azure OpenAI/Qdrant/Aspire options. Applied the existing-connection, model,
path-based project resource, and package-alignment steps before launching.
No Azure OpenAI account was provisioned.

The web app, Qdrant and markitdown became healthy. Ingestion logs reported
`Succeeded: True` for the supplied PDF and Markdown documents. Browser chat
returned the portable water filter and water purification tablets with PDF
citations. Navigating the citation opened the actual PDF viewer and relevant
document text, not merely a successful HTTP status.

After a controlled Qdrant restart, the collection still contained **19 points**.
A read-only query using a persisted point's vector returned an exact-neighbour
score above 0.99. This establishes retained searchable vectors; a new browser
chat after restart was not separately measured.

Independently scaffolded the documented Docker-free/API-key variant, retained
its SQLite 3.0.5 override and Guid keys, and ran its actual Responses API path.
In-process PDF/Markdown ingestion succeeded. Browser chat returned the same
grounded filter/tablet facts and source links without Qdrant or markitdown.
The task's HTTP-only, no-launch-profile run emitted an HTTPS-redirection warning;
this is not a zero-runtime-warning claim.

For agent-operated Aspire apps, the executed lifecycle was:

```powershell
aspire start --apphost <AppHost.csproj> --isolated --non-interactive --format Json
aspire wait <web-resource> --non-interactive
aspire describe --non-interactive --format Json
aspire stop --non-interactive
```

These are deliberate isolated automation equivalents, not literal execution of
the READMEs' AppHost `dotnet run` commands or IDE launch profiles. Resource URLs
were discovered from Aspire rather than assuming fixed ports. A task-owned
checkpoint preserved the completed Qdrant source before converting the main app.

### Parts 5 and 6 - Real MCP protocol, not idle processes

Generated MyMcpServer with the SDK's `mcpserver` template, kept RandomNumberTools,
and added the README's weather implementation/package versions.

Ran the unchanged `tests/McpStructuredOutputTests` against the generated Part 5
server and the copied Part 6 business server. It passed actual `tools/list` and
`tools/call` assertions for output schemas, Celsius weather, five-day forecasts,
scalar random output, order/customer/product searches, inventory, cross-tool
consistency, and missing-record cases.

The initial Windows subprocess failure was diagnosed as this machine's
**8,420-character inherited PATH exceeding cmd.exe's 8,191-character limit**.
The runner passed with a short, process-local PATH containing the needed tools.
Earlier tentative attribution to dropped PATH forwarding was incorrect.
Experimental runner edits were reverted; no runner fix is part of this change.

The Part 6 README's business-tool guidance was reviewed alongside its snapshot.
VS Code/Visual Studio registration, discovery, trust/approval prompts and
debugging remain untested; programmatic protocol calls are not proxies for them.

### Part 7 - Packaging and container distribution

Reviewed publishing guidance and performed local-only checks. `dotnet pack -c
Release` produced the base package plus the six documented RID packages.
Inspection confirmed the README, `.mcp/server.json`, DotnetToolSettings, and both
`DotnetTool`/`McpServer` package types. No global installation, registry upload,
package publication, or RID-by-RID executable validation was performed.

The README-derived Dockerfile's literal build failed reaching public NuGet
because of TLS in this environment. It also sent **1.35 GB** of build context
after packing. A task-only mirror configuration and `.dockerignore` allowed the
build to complete. The repository feed configuration and taught Dockerfile were
not changed to accommodate this machine.

The resulting image completed MCP initialization, discovered three tools and
returned structured Seattle weather through a real `tools/call`. Its runtime
inventory contained only **Microsoft.NETCore.App 11.0.1** on Linux; no older
runtime or major-version roll-forward was used for that execution.

The bounded documentation fix adds `bin/` and `obj/` to a taught `.dockerignore`
beside the Dockerfile. This prevents pack/build output from being uploaded as
context or overwriting container restore output during `COPY . .`.
The same exclusions were used in the successful build and subsequent rebuild.
The adapted result does not turn the initial literal-feed failure into a pass.

### Part 8 - Actual local tools and MCP bridge

Reconstructed AgentApp from its README. Scratch-only tool tracing showed actual
GetOrderStatus execution for ORD-1001, ORD-1002 and ORD-9999. The agent returned
shipped/processing/missing-order results and remembered the earlier ID across
session turns.

Also scaffolded a separate optional MCP client using the documented stdio
transport/list-tools/agent pattern and the generated Part 5 server. A scratch-only
chat-client observer recorded the model selecting `get_current_weather` and the
actual structured MCP result being consumed before the final Seattle response.
The server's weather is simulated; the model/tool exchange was real.
Tracing did not enter committed snapshots.

### Part 9 - Starting store, reconstruction, and answer key

Ran the unmodified starting store first: 12 catalog products, three keyword
matches for `water`, and none for `warm at night`. Applied README Steps 1-2 to
that same copy and rebuilt, rather than replacing it with the answer key.

The semantic route ranked Four Season Sleeping Bag first for `warm at night`,
returned three candidates, and rejected `socket wrench` with zero matches.
Browser Ask returned a grounded sleeping-bag/base-layer answer with its product
sources. The no-match request showed the fixed no-stock sentence and no product
cards. Service logs recorded grounding from three candidate products.

Stopped the reconstructed AppHost and launched the untouched answer-key AppHost
separately. Its browser Ask also returned a sourced answer and the correct
no-match response, exercising service discovery in both applications.

The optional local endpoint already configured on the machine was unavailable.
No model was downloaded or provider installed. Step 3 local inference, warm
latency and Operations summaries are **Skipped**, not inferred from cloud chat.

### Parts 10 and 11 - Actual continuation, configuration only in Azure

Converted the retained Part 4 project using the README's package replacement,
`AddAzureSearch("search")`, references, web registrations, and both string-key
corrections. Added the documented external web endpoints. The full solution
restored/built without warnings and its transitive NuGet audit was clean on the
configured sources.

Separately scaffolded the direct Azure AI Search alternative, applied shared
Part 4 alignment and Search pins/key corrections, and built/audited it.
AppHost, Web and ServiceDefaults direct-package sets match the Part 11 snapshot
on both reconstruction paths. Source reconciliation retained ingestion, shared
services, both chat JavaScript modules, and bundled static assets.

The preserved Qdrant checkpoint also built. Added Part 11 external ingress to
that task-owned fallback before generating its deployment configuration.
For both Search and Qdrant, ran locally:

```powershell
azd init --from-code --environment <task-environment> --no-prompt
azd infra generate --no-prompt
dotnet .\GenAiLab.AppHost\bin\Release\net11.0\GenAiLab.AppHost.dll `
    --publisher manifest --output-path <task-manifest.json>
```

When regenerating existing task outputs, used `azd infra generate --no-prompt
--force`. The expected limited-mode notice means azd owns hosting infrastructure.
Inspected the generated registry/hosting infrastructure, Search service and
role assignments, `@secure()` OpenAI parameter, secret references, external web
ingress, internal markitdown port 3001, and Qdrant fallback container wiring.
No generated Azure OpenAI account was introduced.

A diagnostic `aspire publish ... -- --publisher manifest` probe used the native
pipeline and produced Bicep/no-compute-environment warnings, not the desired
legacy JSON manifest. The direct-assembly export above provided the manifest
evidence; no deployment integration or AppHost workaround was added.

Managed Search was not launched: its local-provisioning/ingestion path can change
cloud resources/indexes, outside authorization. String-key behavior against the
live connector, Azure identity/permissions/quotas, interactive secured-parameter
prompts, image pushes, deployed runtime and cloud teardown are **Skipped**.
Foundry Local/Ollama provider alternatives were not installed or downloaded.

## Build and audit validation

The nine matrix entries in
[dotnet-build.yml](../../.github/workflows/dotnet-build.yml) passed Release restore
and build with warnings as errors in task-owned copies:

| Matrix target | Result |
| --- | --- |
| Part 2 ChatApp | Pass |
| Part 3 RagChatApp | Pass |
| Part 3 checkpoint Checkpoints.slnx | Pass |
| Part 5 MyMcpServer | Pass |
| Part 6 ContosoOrdersMcpServer | Pass |
| Part 8 AgentApp | Pass |
| Part 9 eShopLite-start solution | Pass |
| Part 9 eShopLite answer solution | Pass |
| Part 11 GenAiLab solution | Pass |

For each applicable target, used:

```powershell
dotnet restore <target> -warnaserror
dotnet build <target> -c Release --no-restore -warnaserror
dotnet list <target> package --vulnerable --include-transitive
```

Also built the reconstructed applications/alternatives and ran:

```powershell
dotnet run --project tests\McpStructuredOutputTests\McpStructuredOutputTests.csproj `
    --configuration Release --no-build
```

Audits reported no known transitive NuGet vulnerabilities on the configured
sources. This is not a guarantee about future advisories, other sources, or
vendored JavaScript. No protected dependency override was weakened.

The bundled **DOMPurify 3.4.13 limitation remains deferred**, as documented in the
[template notes](../instructor/AICHATWEB_TEMPLATE_NOTES.md#dompurify-limitation-and-maintainer-follow-up).
This run did not repair or security-certify that JavaScript dependency.

## Snapshot reconciliation

| Snapshot | Differences found | Resolution |
| --- | --- | --- |
| Part 2 ChatApp | README source matched; later RAG packages intentionally added during continuation | No snapshot update |
| Part 3 RagChatApp/checkpoints | Both taught source paths reconciled; both checkpoint graphs built | No snapshot update |
| Part 5 MyMcpServer | Weather/host/project matched; RandomNumberTools namespace-comment placement/indentation differs; snapshot has extra solution/client config and authored README | Nonfunctional/scaffold-support differences; no snapshot update |
| Part 6 ContosoOrdersMcpServer | Existing exploration snapshot, not an independently authored business application | Protocol/build coverage only; no snapshot update |
| Part 8 AgentApp | Uninstrumented README source matched; scratch observer/tracing added only to prove calls | No snapshot update |
| Part 9 eShopLite-start | Intended non-AI baseline ran before modifications; infrastructure/package files retained | No snapshot update |
| Part 9 eShopLite answer | Reconstructed core differs by comments/formatting and intentionally omitted optional Step 3 telemetry, Operations page/assistant and keyed local client | Expected scope differences, not missing core steps |
| Part 11 GenAiLab | Both paths match direct packages and executable app behavior/configuration; differences are comments/formatting, package ordering, random secrets/solution IDs, generated ports and authored README | Preserved snapshot IDs/launch settings; no snapshot update |

The GenAiLab comparison covered all 65 tracked files per path. JavaScript
signature-only differences were excluded from executable-content comparisons.
The Part 9 comparison covered all 93 answer-key files; the optional Operations
files were classified explicitly rather than silently copied into core Step 2.
Part 5's eight tracked files were compared against the SDK-generated project.

## Issues and recommended documentation improvements

1. **Fixed: Part 7 build context.** Follow local packing with Docker build in the
   same project directory. Expected: source-only context. Actual: 1.35 GB including
   `bin`/`obj`. The Container Distribution section now teaches `.dockerignore`;
   the successful build used those exclusions. No package or service behavior
   changed, so no snapshot or dependency changes were needed.
2. **Environment adaptations, not README defects.** Public NuGet TLS failed in the
   Docker build; two stored credential sets returned 401; Windows PATH exceeded
   cmd's limit. Task-only mirror/PATH/credential selection resolved the available
   flows. No global feed, secret, or PATH fix was committed. An initially
   over-short test PATH omitted Git needed by azd; corrected the helper and reran
   initialization successfully.
3. **Interactive and clean-platform coverage:**
   [#787](https://github.com/dotnet-presentations/ai-workshop/issues/787)
   records exact IDE/discovery/approval/debugging, fresh setup, Linux/macOS,
   Dev Container and human-pacing follow-up. Linux MCP execution is not a
   complete Linux attendee walkthrough.
4. **Managed Search/deployment coverage:**
   [#788](https://github.com/dotnet-presentations/ai-workshop/issues/788)
   requires new explicit cloud-change/publication authorization, live ingestion,
   identity/permission checks, deployed browser verification and verified cleanup.
   Configuration success cannot close that runtime gap.

## Documentation checks and cleanup

Workflow-equivalent full-repository Markdown lint, all three changed-file link
checks, and `git diff --check` passed:

```powershell
markdownlint '**/*.md' --ignore 'node_modules' --ignore 'src' --ignore '**/bin/**' --ignore '**/obj/**' --ignore '**/lib/**' --ignore '**/GenAiLab/**'
markdown-link-check --config .markdown-link-check.json --quiet --retry 'Part 07 - MCP Publishing\README.md' 'docs\README.md' 'docs\testing\workshop-test-report-2026-12-16-integrated.md'
git diff --check
```

Stopped all task-owned AppHosts using Aspire and stopped the Docker-free web
helper. Verified the task AppHosts no longer appeared in `aspire ps`. Removed
only the identified task Qdrant container/volume, local MCP image, and named
`test-workspace/integrated-773` directory. Pre-existing stopped containers,
their volumes, shared Docker Desktop, existing credentials and shared tooling
were preserved. Downloaded shared image/build caches were not broadly pruned.
Generated deployment state, archives, build/pack outputs and private template
hive were not committed. Sanitized command/source-comparison evidence remains
in the session artifacts, not in the repository.

## Summary

The integrated revision supports the exercised Windows automated attendee
progression, including real Foundry, RAG, browser ingestion/citations, actual MCP
and agent calls, both Part 9 AppHosts, and local deployment-configuration generation.
The only repository fix from this run is the bounded Part 7 Docker-context step.

This is stronger evidence than independent builds, but **not full baseline
sign-off**. IDE/clean-platform coverage, unavailable local inference, managed
Search runtime and actual Azure deployment remain explicitly unverified.
The linked follow-ups retain the material gaps for
epic [#768](https://github.com/dotnet-presentations/ai-workshop/issues/768).

Earlier reports are historical context, not rerun evidence:
[console/MCP/agents](workshop-test-report-2026-12-14-net11.md),
[Part 9](workshop-test-report-2026-12-16-part9.md), and
[GenAiLab migration](workshop-test-report-2026-12-16-genailab.md).
