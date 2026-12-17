# Workshop Test Report - 2026-12-16 - Part 9

## Environment

- Scope: issue #771, both Part 9 snapshots and the core README exercise.
- Windows x64 with .NET SDK `11.0.101`, selected by root `global.json`.
- Additional build/audit check: disposable Linux x64 container based on
  `mcr.microsoft.com/devcontainers/dotnet:11.0`, with SDK `11.0.101` installed.
- Aspire CLI, `Aspire.Hosting.AppHost`, and `Aspire.Hosting.Dotnet`: `17.0.1`.
- No application containers were required or started. Docker was used only for
  the separate Linux build check, not for running the store.
- Existing user secrets supplied the live Azure OpenAI-compatible chat and
  embedding configuration. No secrets were printed or committed, no user-secret
  values were changed, and no Azure resources were provisioned.
- Local-model endpoint/model secrets were not configured. The optional local
  assistant was not exercised.
- No application templates were changed. Part 9 begins with the supplied
  starting store, rather than a newly generated application.

## Results

| Area | Status | Evidence |
| --- | --- | --- |
| Both full solutions, Windows | Pass | Restore and Release build with warnings as errors; zero warnings/errors; no known transitive vulnerabilities reported. |
| Both full solutions, Linux | Pass | Same SDK and CLI baseline; pinned Linux CLI installer succeeded; zero-warning Release builds and clean vulnerability reports. |
| Starting store | Pass | Twelve seeded products; `water` returns three; `warm at night` returns none; storefront renders catalog through service discovery. |
| AppHost profiles and topology | Pass | Both snapshots run with default HTTPS and explicit HTTP profiles; resource names, service ports, references, and waits preserved. |
| Resource lifecycle | Pass | Starting Products resource Restart and Rebuild both succeeded; restarting preserved twelve catalog rows. |
| OpenAPI | Pass | Starting API exposes three paths and completed API four; both serve generated OpenAPI 3.2.0 documents. |
| Real SQLite/vector operations with fixture embeddings | Pass | EF Core 11 seed/LIKE, 1536-dimensional SqliteVec upsert/search, ranked retrieval, distance rejection, and empty-result chat bypass. |
| Completed application, live AI | Pass | Embedding/index startup, semantic queries, grounded answer with retrieved products, telemetry, and rejected-query chat bypass. |
| README Steps 1-2 reconstruction | Pass | Package commands and C#/Razor snippets applied to a fresh starting-store copy; zero-warning Release build; matching direct package references, live semantic queries, and rendered Ask page. |
| Optional Step 3 local model | Skipped | No preconfigured local endpoint/model; no model was installed or downloaded. |
| Other workshop parts and Azure deployment | Skipped | Owned by separate migration/integration workstreams. |

These are focused migration checks, not a full workshop certification or an
independent security assessment.

## Part detail

### Build and dependency checks

Both snapshots were copied without generated output into the gitignored
`test-workspace/part09-net11/` directory. From each solution directory:

```powershell
dotnet restore eShopLite.slnx -warnaserror
dotnet build eShopLite.slnx -c Release --no-restore -warnaserror
dotnet list eShopLite.slnx package --vulnerable --include-transitive
```

The Linux check copied the source read-only into a disposable container, installed
SDK `11.0.101`, and used the same pinned CLI installer command as CI:

```bash
bash aspire-install.sh --version 17.0.1 --install-path /tmp/aspire-cli --skip-path
```

Both environments used the public package-feed proxy configured for this
validation environment. The repository and CI were not changed to require that
mirror. Audits reported no known vulnerabilities in any of the five projects in
either solution, against the advisory data available from that source.

| Dependency | Resolved decision |
| --- | --- |
| ASP.NET Core OpenAPI / EF Core SQLite | Both Products projects use `11.0.1`. |
| Extensions.AI and its OpenAI adapter | Answer-key Products and Store use `11.0.1`; starting projects remain AI-free. |
| Http.Resilience / ServiceDiscovery | Both ServiceDefaults projects use `11.0.1`. |
| Microsoft.OpenApi | Removed the direct `2.13.1` override; ASP.NET Core 11 requires `[3.11.0, 4.0.0)` and resolves `3.11.0`. |
| SQLitePCLRaw.bundle_e_sqlite3 | Retained explicit `3.0.5` in both Products projects; EF Core 11 now also resolves this version without promotion. |
| SqliteVec / VectorData abstractions | Retained `1.74.0-preview` / resolved `10.1.0`; actual upsert and search succeeded. |
| Azure.AI.OpenAI / OpenAI | Retained `2.1.0`; Extensions.AI.OpenAI resolves OpenAI `2.15.0`. |
| OpenTelemetry packages | Retained `1.21.0`. |

### Orchestration and runtime

Ran both AppHosts sequentially, avoiding their intentionally identical ports:

```powershell
dotnet run --project eShopLite.AppHost
dotnet run --project eShopLite.AppHost --no-build --launch-profile http
```

The default dashboard responded on `https://localhost:17211`; the HTTP profile
responded on `http://localhost:15104`. Resource inspection confirmed `products`
and `store`, Products ports `5297`/`7071`, Store ports `5043`/`7003`, the matching
child launch profiles, and Store's `Reference`/`WaitFor` relationships to Products.
The storefront rendered product data through the existing `https+http://products`
service-discovery client.

The starting store was exercised before any AI changes: twelve seed rows,
three `water` keyword matches, and no `warm at night` keyword matches.
Restarting Products did not duplicate the seed catalog. The supported Rebuild
resource command recompiled Products with zero warnings and restarted it.

Live completed-app retrieval for `warm at night` returned Four Season Sleeping
Bag first, followed by Insulated Water Bottle and Merino Base Layer.
`socket wrench` returned no products. A live call through the compiled
`ProductDiscovery` service answered the camping question using retrieved
Four Season Sleeping Bag and Two Person Tent details. The source list also
contained Head Torch. The no-match case returned the fixed rejection message
without a second chat call, and both queries were recorded in search telemetry.

A separate scratch verifier exercised the compiled production search and
discovery classes with deterministic embeddings/chat, but real native SQLite
and SqliteVec. This checks connector/API compatibility, source identity,
distance gating, and the empty-result short circuit; fixture responses are
not evidence of model quality.

The Products and Ask pages were fetched successfully. Browser clicking,
IDE debugging, and interactive visual review were not part of this check.

### README reconstruction and snapshot comparison

Applied the exact documented package versions and the Steps 1-2 C#/Razor
snippets to a separate fresh copy of the migrated starting store. The resulting
solution restored and built in Release with zero warnings. Products and Store
direct package references matched the answer key exactly. Optional Step 3 was
not added because no local model was configured.

The reconstructed AppHost also ran successfully: `warm at night` ranked Four
Season Sleeping Bag first and the Ask page rendered. The live grounding verifier
then used that reconstructed API for candidate retrieval and passed the
grounded-answer and empty-result checks.

Common-file comparison found only the expected AI-related differences:
Products/Store package references and startup code, the semantic endpoint,
the storefront HTTP client, and navigation. AppHost code/project/profile files,
ServiceDefaults project versions, DataEntities framework, and complete solution
membership were identical between starting and completed snapshots.

## Issues and documentation improvements

1. Aspire 17 requires explicit permission for the local HTTP-only AppHost
   profile. Without it, startup rejected `applicationUrl`. Added
   `ASPIRE_ALLOW_UNSECURED_TRANSPORT=true` only to that profile in both snapshots;
   the default HTTPS profile and all existing ports remain unchanged.
1. The initial `dotnet run -c Release --no-build` experiment used the CLI run
   hook, which attempted to launch a Debug AppHost executable. The documented
   ordinary `dotnet run` path and subsequent Debug `--no-build` runs worked.
   Release builds were checked separately; no workaround or warning suppression
   was added to the projects.
1. Updated package/version instructions and made command blocks return to the
   solution directory, avoiding ambiguous `cd Products`/`cd Store` transitions.
1. Shared setup now documents the pinned Aspire CLI bundle. The dev containers
   still require that explicit installation step; they are not described as
   having preinstalled Aspire 17. Part 11 retains its separate .NET 10 runtime
   requirement.

## Summary

Both Part 9 solutions use the supported Aspire 17.0.1 project-resource/CLI-bundle
model on .NET 11. The Docker-free starting application and completed cloud AI
flows work with the selected dependency graph. Local-model execution remains
explicitly untested; Parts 4, 10, and 11 and the integrated workshop pass remain
outside this report.
