# Workshop Test Report - GenAiLab .NET 11 and Aspire 17

## Environment

- OS: Windows x64.
- SDK: 11.0.101, selected by root `global.json`.
- AI template: `Microsoft.Extensions.AI.Templates`
  `11.1.0-preview.3.26607.12`, installed in an isolated template hive.
- Aspire CLI: 17.0.1, installed in an isolated directory and placed first on
  the validation process's PATH. The pre-existing shared CLI was 17.0.0.
- Azure Developer CLI: 1.40.1.
- Docker server: 29.10.1 was available, but no container-based attendee flow
  was validated.
- Package sources: the machine's configured public NuGet mirror
  (`packagefeedproxy.microsoft.io`) and Visual Studio offline packages.
  No repository feed configuration was added.
- Scope: issue [#772](https://github.com/dotnet-presentations/ai-workshop/issues/772),
  Parts 4, 10, and 11 plus directly related setup and CI.

The user explicitly limited this migration's validation to configuration and
builds. Live AI, Azure AI Search access, ingestion/search runtime, local
orchestration, and real deployment are deferred. No Azure provisioning or
deployment command was run, and no credentials were requested.

## Results

| Area | Status | Evidence |
| --- | --- | --- |
| Part 4 Qdrant + Aspire | Pass, configuration/build only | Independently scaffolded, aligned, restored and built in Release with zero warnings; audit reported no known vulnerabilities |
| Part 4 Docker-free SQLite | Pass, configuration/build only | Independently scaffolded with API-key auth, SQLite override applied, restored/built with zero warnings; audit clean |
| Part 10 Qdrant-to-Search conversion | Pass, configuration/build only | Continued the Part 4 scaffold through the documented package, AppHost, registration, and key changes; full solution build and audit passed |
| Direct Search scaffold | Pass, configuration/build only | Independently scaffolded and aligned; full solution build and audit passed |
| Part 11 snapshot | Pass, configuration/build only | Scratch copy restored/built with zero warnings; audit clean; package sets match both Search reconstruction paths |
| azd Search configuration | Pass | Initialization and infrastructure generation succeeded; Search, role assignments, hosting infrastructure, and secure OpenAI parameter inspected |
| azd Qdrant fallback configuration | Pass | Initialization and infrastructure generation succeeded; manifest preserves Qdrant and markitdown containers and existing OpenAI parameter |
| Documentation | Pass | Workflow-equivalent Markdown lint, changed-file link checks, and whitespace checks |
| Shared setup | Pass, static checks only | All 21 tracked projects target net11.0; obsolete runtime bridge removed; shell syntax checked; CI retains all nine matrix entries |
| Live attendee flows / deployment | Skipped by request | No runtime or deployment success inferred from builds or manifests |

## Part detail

### Part 4 - AI Web Chat Template

Scaffolded the documented Qdrant/Aspire and local/API-key variants using the
pinned template with SDK 11.0.101 in task-owned `test-workspace` directories.
The template's default framework is `net11.0`; its help text and all three
vector-store choices were inspected.

The Aspire output still uses an Aspire 13 AppHost SDK, typed project resources,
and mixed integration versions. Applied the documented explicit hosting packages,
`IsAspireHost`, CLI bundle, and `AddDotnetProject` migration. Retained all three
projects in the solution rather than relying on an AppHost project reference.

The Docker-free output uses SQLite, in-process PdfPig, the Responses API,
and `AzureOpenAI:Endpoint` / `AzureOpenAI:Key`, not the Aspire connection-string
path. Preserved `SQLitePCLRaw.bundle_e_sqlite3` 3.0.5. Its resolved
VectorData.Abstractions version is 10.7.0; this is intentionally not normalized
to the Aspire variants' 10.8.2 graph.

### Part 10 - Choosing Providers and Services

Validated two routes to the production configuration:

1. Copy the completed scratch Part 4 project and apply the README's Qdrant
   package/resource/registration replacement steps.
2. Independently scaffold the Search variant, apply the shared Part 4 changes,
   then correct its collection keys.

Both routes restore/build cleanly and match the snapshot's complete direct-package
sets for AppHost, Web, and ServiceDefaults. Azure AI Search requires the record's
`Key` property and `SemanticSearch` collection dependency to both use `string`;
the template's `Guid` record is retained only for Qdrant and SQLite.

### Part 11 - Deployment

Built a scratch copy of the complete snapshot with:

```powershell
dotnet restore GenAiLab.sln -warnaserror
dotnet build GenAiLab.sln -c Release --no-restore -warnaserror
dotnet list GenAiLab.sln package --vulnerable --include-transitive
```

Ran equivalent commands for all documented variants and the carried-forward
Search conversion. All final restores/builds completed with zero warnings;
all audits reported no known vulnerabilities using the configured sources.
This is not a guarantee about future advisories or other advisory sources.

In disposable Search and Qdrant project directories, ran:

```powershell
azd init --from-code --environment <scratch-environment> --no-prompt
azd infra generate --no-prompt
```

Both succeeded without authentication or provisioning. The expected Aspire
**limited mode** notice means azd owns the Container Apps hosting infrastructure.
Search infrastructure contains `Microsoft.Search/searchServices`, role
assignments, a registry, the hosting environment, and an `@secure()` OpenAI
connection parameter. No Azure OpenAI account is declared for provisioning.

Exported configuration manifests directly from the built AppHost assembly:

```powershell
dotnet .\GenAiLab.AppHost\bin\Release\net11.0\GenAiLab.AppHost.dll `
    --publisher manifest --output-path <scratch-manifest.json>
```

Manifest inspection confirmed `project.v0` web resources, external HTTP/HTTPS
bindings on the Part 11 configurations, reference-based OpenAI/Search
configuration, markitdown endpoint injection, and the secret OpenAI parameter.
The Qdrant fallback instead contains `vectordb` and its generated key parameter.

An initial legacy `dotnet run ... -- --publisher manifest` probe was rejected
by Aspire 17's CLI run hook, despite writing a manifest. It is not counted as
a passing check; the direct-assembly export above succeeded without that hook.
No task-owned service processes remained afterward.

Generated `azure.yaml`, `.azure/`, Bicep, manifests, `next-steps.md`, and scratch
build outputs are not committed.

## Dependency decisions

| Set | Decision and evidence |
| --- | --- |
| Hosting, Dotnet, Qdrant and Search Aspire packages | Align applicable packages and CLI to 17.0.1, matching Part 9 |
| Aspire.Azure.AI.OpenAI / Aspire.OpenAI | Retain 13.6.5-preview.1.26559.7; the checked feed has no 17.x Azure integration, and dependency metadata has no Hosting.AppHost 13.x constraint |
| Extensions.AI and adapter | Adopt template 11.1.0; graph resolves OpenAI 2.15.0 and Azure.AI.OpenAI 2.9.0-beta.1 without compatibility warnings |
| DataIngestion family | Adopt template 11.1.0-preview.1.26607.12; existing reader/chunker/writer code compiles unchanged |
| Tokenizer data / OpenTelemetry | Preserve snapshot 2.0.1 / 1.21.0 through explicit README package steps rather than downgrading to template defaults |
| Microsoft.Bcl.Memory | Retain direct 10.0.12 security override |
| SQLite native bundle | Retain direct 3.0.5 override for the Docker-free variant; no removal proposed |

No protected override was removed and no unrelated workshop dependency graph
was upgraded.

## Snapshot reconciliation

| Difference | Resolution |
| --- | --- |
| Framework / AppHost generation | Reconciled all three projects to net11.0 and the documented Aspire 17 CLI/project-resource approach |
| Existing OpenAI connection, model name, Search and ingress | Preserved as explicit workshop deviations from raw template output |
| Search key type | Corrected both record metadata and collection dependency; live connector behavior remains untested |
| Reader, ingestion pipeline and ServiceDefaults source | Match the new template, ignoring encoding/newline differences |
| Blazor JS interop | Adopted the new template's JSDisconnectedException guard; the older code failed the .NET 11 warning-as-error build with BL0016 |
| DOMPurify | Retain template-supplied 3.4.13; the reviewed defect is explicitly deferred to a verified template update, as described below |
| Other JavaScript | Compared executable contents after excluding signature blocks; existing signed app, chat modules and marked distribution retained because drift was signing-only |
| Launch settings / secrets identifiers / solution IDs | Preserved existing snapshot values rather than copying random scaffold identifiers or ports |

The dependency policy, template notes, attendee READMEs, shared setup links,
dev-container template pins, and CI CLI installation now describe this same
configuration. The old Part 1 CLI anchor is retained for existing Part 9 links.

### Review follow-up: DOMPurify removal bookkeeping

PR review identified a defect in the template's DOMPurify 3.4.13:
allowed-attribute rewriting could pop an unrelated entry from `DOMPurify.removed`.
During in-place sanitization this could also prevent neutralization of a removed
subtree. The chat app uses string sanitization, not `IN_PLACE`; no app-specific
exploit was established.

Initially tested an unmodified upstream 3.4.18 replacement. The npm archive's
SHA-512 integrity matched registry metadata, and a CDN download produced an
identical module. That repair and its attendee update step were subsequently
removed because a separately maintained sanitizer upgrade is outside the
workshop's teaching goals and the affected in-place cleanup path is not used.

Attendees and the snapshot now both keep the template's bundled 3.4.13 module,
version README, and license. No separate vendor override, DOMPurify test harness,
or dedicated CI job remains. This defers the known defect; it does not fix it or
establish that the bundled version is safe for every use. The
[instructor notes](../instructor/AICHATWEB_TEMPLATE_NOTES.md#dompurify-limitation-and-maintainer-follow-up)
document the known limitation and the follow-up to verify a corrected template's
generated module before advancing the coordinated pin. No attendee-facing failure
from the specific defect was demonstrated. No new template release or live AI
validation is implied.

During the investigation, ran
`node --test tests/DomPurifyTests/dompurify.test.mjs` with headless Edge.
The three bookkeeping/subtree regression cases failed against 3.4.13 and passed
against 3.4.18, including named-property isolation enabled and disabled. A fourth
case checked that the chat app's `KEEP_CONTENT: false` string-sanitization path
preserved formatting and stripped unsafe content with 3.4.18. These are historical
investigation results, not passing regression claims for the retained 3.4.13
module. The temporary test files and CI job were removed with the override.
The trial patched snapshot also restored and built in Release with zero warnings
in a fresh scratch copy, and its transitive NuGet audit reported no known
vulnerabilities on the configured sources. That NuGet audit does not assess the
vendored JavaScript defect. The original template-aligned snapshot's build
evidence is recorded above.

The temporary test runner had no npm dependencies; npm installation was unavailable due
to the configured feed's remote-package restriction and a public-registry TLS
failure. These local DOM checks do not expand the deferred AI/deployment scope.

## Issues and limitations

The original mixed template baseline, Search key mismatch, missing CLI setup
for Part 11 CI, and BL0016 build failure are addressed. The temporary .NET 10
runtime bridge is no longer needed by any tracked project.

Still unverified, by the agreed scope:

- Local Aspire dashboard, Qdrant persistence, and markitdown operation.
- SQLite/Qdrant/Search ingestion, embeddings, retrieval, citations, and AI calls.
- Azure identity, subscription permissions, quotas, image publication,
  provisioning, deployment, and cleanup.
- Linux execution and complete Dev Container builds after the shared setup change.
- Visual Studio's template UI and interactive azd prompts.

## Summary

The scaffold-to-deployment configuration is consistent on .NET 11 and Aspire
17.0.1, and its documented variants build and audit cleanly. This is not a
completed live attendee walkthrough. Issue
[#773](https://github.com/dotnet-presentations/ai-workshop/issues/773) should cover
the deferred runtime checks; any real deployment still requires explicit approval.
