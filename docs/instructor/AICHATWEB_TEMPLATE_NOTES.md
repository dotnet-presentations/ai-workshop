# `aichatweb` template notes for instructors

Instructor-facing background for Parts 4 and 11. Attendees don't need any of this,
but it explains why the workshop deviates from the template in a couple of places
and what to say when someone asks.

Verified against `Microsoft.Extensions.AI.Templates`
**11.1.0-preview.3.26607.12** on .NET SDK **11.0.101**, with Aspire CLI
**17.0.1**. The Qdrant/Aspire, Azure AI Search/Aspire, and Docker-free variants
were scaffolded independently and restored/built with warnings treated as errors.
This is configuration/build evidence, not a live ingestion, AI, or Search test.

A fresh scaffold for `--vector-store qdrant --aspire` emits the Qdrant
packages `Aspire.Qdrant.Client` and `CommunityToolkit.VectorData.Qdrant`; this is
the package baseline used by Parts 4 and 10.
`Microsoft.SemanticKernel.Connectors.Qdrant` is stale for this template and
should not be added alongside the CommunityToolkit connector because it creates a
second Qdrant registration path.

## Azure provisioning is the one real deviation

The template's Aspire AppHost declares a **provisionable** Azure OpenAI resource:

```csharp
var openai = builder.AddAzureOpenAI("openai");
openai.AddDeployment(name: "gpt-4o-mini", modelName: "gpt-4o-mini", modelVersion: "2024-07-18");
openai.AddDeployment(name: "text-embedding-3-small", modelName: "text-embedding-3-small", modelVersion: "1");
```

Part 4 has attendees replace that whole block with:

```csharp
var openai = builder.AddConnectionString("openai");
```

Three things to know about why:

1. **Setting `ConnectionStrings:openai` does not make `AddAzureOpenAI` stand down.**
   This was tested directly: with the connection string present in the AppHost
   user secrets, the resource log still read `Provisioning openai...` and the app
   never started. `AddConnectionString` declares no Azure resource at all, so
   there is nothing to provision and the string is simply passed through.

2. **The dashboard's "Enter values" button doesn't help.** It opens a form asking
   for Tenant ID, Subscription ID, Resource group, and Location. There is no field
   for an endpoint or an API key, so an attendee on shared workshop credentials
   has nothing to type into it.

3. **There is no template switch for this.** `--managed-identity` exists but its
   condition is `!UseAspire && VectorStore != "qdrant" && ...`, so it has no effect
   on the Aspire + Qdrant path. Provisioning is baked into that variant.

Anyone who *does* want the template's behavior can keep it, but they need **Owner**
or **User Access Administrator** on the subscription, because provisioning also
creates role assignments (there's an `openai-roles` resource in the model).

## Model names

The template hardcodes `gpt-4o-mini` in both `AppHost.cs` and `Program.cs`. Part 4
has attendees change `AddChatClient` to `gpt-5-mini` to match the workshop
resource. It's worth pausing on: that string is a **deployment** name, not a model
name, and it's the same coupling Part 10 works around.

`dotnet new aichatweb` does accept `-C/--ChatModel` and `-E/--EmbeddingModel`, and
they substitute correctly - but `modelVersion` in `AddDeployment` stays pinned at
`2024-07-18` regardless, so `--ChatModel gpt-5-mini` generates a gpt-5-mini
deployment carrying a gpt-4o-mini version string. Doesn't matter for the workshop
since the deployment block is removed anyway. The deliberate choice is to have
attendees edit it by hand.

## The template needs an explicit Aspire 17 migration

The pinned template defaults to .NET 11 but still emits AppHost SDK and
integrations at 13.0.0, Hosting.AppHost at 13.6.5, and the OpenAI integration
at 13.0.0-preview.1.25560.3. Part 4 replaces the generated AppHost SDK and typed
project resource with the same CLI-bundle approach as Part 9:

- `Microsoft.NET.Sdk` plus `IsAspireHost=true`
- explicit `Aspire.Hosting.AppHost` and `Aspire.Hosting.Dotnet` 17.0.1 references
- `AddDotnetProject("aichatweb-app", "../GenAiLab.Web/GenAiLab.Web.csproj")`
  instead of a generated `Projects.*` type and AppHost-to-web project reference

Install the matching [CLI bundle](../../Part%2001%20-%20Setup/README.md#aspire-cli-for-the-workshop)
before restore/build, including in CI and deployment environments. Build the
complete solution: AppHost-only builds no longer compile the web project.
Do not restore the former `AspireUseCliBundle=false` or `ASPIRE010` suppression.

The coordinated package matrix is:

| Area | Workshop version |
| --- | --- |
| Hosting.AppHost, Hosting.Dotnet, Hosting.Qdrant, Qdrant.Client, Hosting.Azure.Search, Azure.Search.Documents | Aspire 17.0.1, as applicable to the variant |
| Aspire.Azure.AI.OpenAI and its transitive Aspire.OpenAI | 13.6.5-preview.1.26559.7 |
| Extensions.AI and Extensions.AI.OpenAI | 11.1.0, from the pinned template |
| DataIngestion, Markdig, MarkItDown | 11.1.0-preview.1.26607.12, from the pinned template |
| Http.Resilience and ServiceDiscovery | 11.1.0, from the pinned template |
| CommunityToolkit Qdrant / AzureAISearch connectors | 1.0.1 |
| Tokenizer data packages | 2.0.1, preserved from the snapshot |
| OpenTelemetry packages | 1.21.0, preserved from the snapshot |
| Microsoft.Bcl.Memory | 10.0.12 security override |

There is no 17.x `Aspire.Azure.AI.OpenAI` package on the checked feed. Its
13.6.5 preview has minimum dependency versions rather than a Hosting.AppHost
13.x constraint. The restored graph resolves Azure.AI.OpenAI 2.9.0-beta.1,
OpenAI 2.15.0, and VectorData.Abstractions 10.8.2 without compatibility
warnings. Keep this explicit exception; do not guess a 17.x package version
or promote its transitive Aspire.OpenAI independently.

The newer ingestion preview retains the existing reader/chunker/writer source
APIs, so no pipeline rewrite was required. This does not establish runtime
connector compatibility; that remains for the live attendee pass.

The Docker-free variant has its own version of this: a transitive
`SQLitePCLRaw.lib.e_sqlite3` 2.1.10 reference with the same advisory as
[issue #564](https://github.com/dotnet-presentations/ai-workshop/issues/564).
Part 4 documents the `SQLitePCLRaw.bundle_e_sqlite3` 3.0.5 pin that clears it.

## The Docker-free path is a different app

`--vector-store local` is not "the Aspire one minus the containers":

| | Aspire path | Docker-free path |
| --- | --- | --- |
| Projects | Three | One |
| Vector store | Qdrant container | SQLite via `AddSqliteVectorStore` |
| PDF reading | `mcp/markitdown` container | `PdfPig`, in-process |
| Chat API | `AddChatClient(...)` | `GetResponsesClient().AsIChatClient(...)` |
| Auth (default) | connection string | Entra ID via `Azure.Identity` |

Pass `--managed-identity false` for this variant. Left at its default it wants the
attendee's signed-in identity to hold the **Azure AI Developer** role on the Azure
OpenAI resource, which won't be true for shared workshop credentials. Turning it
off produces `AzureOpenAI:Endpoint` and `AzureOpenAI:Key` user secrets - the same
two names Parts 2 and 3 already use.

The pinned template registers and requests the local collection with a `Guid`
key, matching `IngestedChunk.Key`. Qdrant also retains `Guid`. The generated
Azure AI Search variant needs **both** corrections in Part 10: a `string`
`IngestedChunk.Key` and `VectorStoreCollection<string, IngestedChunk>` in
`SemanticSearch`. Changing only the constructor leaves inconsistent record
metadata even though the solution compiles.

## Generated frontend assets

The template's `ChatMessageList.razor` now catches `JSDisconnectedException`
around module import. Carry that change into the snapshot: .NET 11 reports
`BL0016` for the older unguarded interop call. Auto-scroll and auto-resize
JavaScript modules must remain present.

Other JavaScript differences were signing-block refreshes, not executable-code
changes, and the snapshot retains those existing signed files.

### DOMPurify limitation and maintainer follow-up

The pinned template and committed Part 11 snapshot both use DOMPurify **3.4.13**,
retaining its upstream license. Attendees keep the bundled asset: there is no
separate download, npm installation, or sanitizer-update lab step.

In 3.4.13, an allowed-attribute rewrite unconditionally pops
`DOMPurify.removed`, even when that rewrite did not first remove an attribute.
This can lose an unrelated removal record and skip detached-subtree cleanup
with `IN_PLACE`. The chat app sanitizes HTML strings with `KEEP_CONTENT: false`;
it does not use `IN_PLACE` or read the removal records. No attendee-facing failure
or unsafe chat output from this defect has been demonstrated. This is a scoped
deferral, not a blanket security guarantee for the bundled version.

Focused browser probes reproduced the bookkeeping and subtree-cleanup failures
against 3.4.13 and passed against upstream 3.4.18. The workshop deliberately
defers that vendor fix to a template update rather than maintaining a separate
sanitizer override, test harness, and CI job. The validation report preserves
the investigation results; this does not mean the underlying defect is fixed.

**Maintainer follow-up:** when a newer AI template is published, inspect its
bundled sanitizer and verify that allowed-attribute rewriting preserves earlier
removal records and that `IN_PLACE` cleanup neutralizes detached subtrees, with
named-property isolation enabled and disabled. Also check the chat app's string
sanitization. Once the fix is verified, reconcile the Qdrant, Search, and
Docker-free variants and advance the coordinated template pin across the
workshop. The exact pin does not update automatically; do not assume a future
template includes the fix without checking its generated module.

## Deployment configuration evidence

With azd 1.40.1 and CLI 17.0.1, `azd init --from-code` and
`azd infra generate` work in a disposable copy without provisioning.
The generated infrastructure includes Search and its role assignments, the
Container Apps hosting environment, and an `@secure()` OpenAI connection
parameter. The expected **limited mode** message means azd manages the hosting
infrastructure; it is not a missing-bundle error.

Keep the established azd workflow rather than adding a second Aspire-native
deployment path. `azure.yaml`, `.azure/`, generated infrastructure, and
`next-steps.md` are runtime output, not snapshot files. Configuration generation
does not validate Azure permissions, image publication, AI calls, or an actual
deployment. The focused validation report records the exact coverage.

## Ingestion changed shape

Older versions of the template read PDFs in-process with `PdfPig` through a
`PDFDirectorySource`. The current one uses `Microsoft.Extensions.DataIngestion`
with a reader/chunker/writer pipeline, dispatching PDFs to an `mcp/markitdown`
container over MCP and Markdown to an in-process Markdig reader. Chunking is
`SemanticSimilarityChunker`, which splits where meaning shifts rather than at fixed
lengths.

Two consequences for the room:

- **The first question is slow.** Ingestion is lazy - `SemanticSearch.LoadDocumentsAsync()`
  runs it on the first search, not at startup. The UI shows "Loading relevant
  documents (this will take a minute)". Later questions are fast. Warn people
  before they think it's broken.
- **`azd` deploys markitdown too.** It becomes a third container app alongside the
  web app and Qdrant.

## Azure AI Search provisioning can return an opaque conflict

When creating a Search service manually for workshop preparation, Azure may fail
with `409 Conflict`, an `Unknown` error code, and only "An internal error has
occurred." The deployment operation, provider registration, regional SKU quota,
and name-availability check can all look valid.

Before changing regions or opening a support request, retry with a globally
distinctive service name such as `<event>-<owner>-search`. A September 2026 test
failed with the generic-looking `azure-ai-search` name even though Azure's
name-availability check returned `true`, then succeeded immediately with
`azure-ai-search-workshop-jongalloway`.

This applies to manual instructor setup. Part 11 normally lets Aspire and `azd`
generate the Search infrastructure and should not require attendees to choose a
service name.

## Things that go wrong in the room

| Symptom | Cause |
| --- | --- |
| Dashboard shows an "Azure provisioning" banner and resources stay in Starting | `AddAzureOpenAI` still in `AppHost.cs`; the swap to `AddConnectionString` was missed |
| 404 or "deployment not found" on the first chat message | `AddChatClient` still says `gpt-4o-mini` |
| Manual Search creation fails with `409 Conflict` and `Unknown` | Retry with a globally distinctive service name before changing regions |
| First question hangs for a minute | Expected - lazy ingestion, including the PDF round-trip through markitdown |
| Qdrant or markitdown never start | Docker Desktop isn't running |
| `NU1903` on restore | Package bump step skipped |
