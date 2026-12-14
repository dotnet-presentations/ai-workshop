# Workshop Test Report - 2026-12-14

## Environment

- .NET SDK: 10.0.405, selected with a scratch `global.json`
- OS: Windows
- Docker: Linux containers, server 29.10.1
- Template: `Microsoft.Extensions.AI.Templates` 10.11.0-preview.3.26513.7
- Scope: Parts 4, 9, 10, and 11; Part 11 configuration only
- AI credentials: not available for this run

## Results

| Part | Status | Notes |
| --- | --- | --- |
| 4 - AI Web Chat Template | Pass with issues | Qdrant and local variants built and audited; AI and ingestion not run |
| 9 - Adding AI to an Existing App | Pass with issues | Both snapshots built and audited; starting store and keyword search ran; AI flows not run |
| 10 - Choosing Providers and Services | Pass with issues | Migrated Qdrant and direct Search variants built and audited; Search not provisioned |
| 11 - Deployment | Pass with issues | Snapshot built and audited; configuration inspected, deployment not run |

Other parts were outside this focused run.

## Part detail

### Part 4

- **What was run:** Scaffolded Qdrant, direct Search, and Docker-free variants
  with `dotnet new aichatweb`. Applied the relevant configuration and package
  steps in scratch. Restored, audited transitive packages, and built the Qdrant
  and Docker-free variants in Release with warnings as errors.
- **Result:** Builds succeeded with zero warnings and no vulnerable packages
  reported. AI, Qdrant ingestion, and document-reader behavior were not run
  without credentials.
- **Documentation clarity:** The template emits mixed Aspire versions; the
  updated instructions align the orchestration set. The local variant now
  generates matching `Guid` collection keys.
- **Snapshot comparison:** Generated non-Aspire package versions differ from the
  Part 11 snapshot, which retains its previously verified versions.
- **Snapshot updated:** Aspire packages were aligned in the Part 11 snapshot;
  unrelated template-generated dependencies were retained.

### Part 9

- **What was run:** Restored, audited and built scratch copies of both solutions
  with `dotnet restore`, `dotnet list package --vulnerable --include-transitive`,
  and `dotnet build -c Release --no-restore -warnaserror`. Ran the starting
  AppHost using the HTTP launch profile with local unsecured transport enabled.
  Queried the product API and the store HTTP endpoint.
- **Result:** Both builds had zero warnings and their audits found no vulnerable
  packages. The store returned HTTP 200; `water` returned three products and
  `warm at night` returned none. Completed AI flows were not run without
  credentials.
- **Documentation clarity:** Removed an extra `cd ..` that moved attendees out
  of the starting solution before running the AppHost.
- **Snapshot comparison:** Both AppHosts use SDK 13.6.5 and packaged orchestration.
- **Snapshot updated:** Both AppHost projects were updated together.

### Parts 10 and 11

- **What was run:** Applied the Qdrant-to-Azure AI Search package and code changes
  in scratch, and separately configured a direct Search scaffold. Restored,
  audited and built both in Release with warnings as errors. Restored, audited
  and built a scratch copy of the Part 11 solution. Inspected its existing
  connection string, Azure AI Search and external endpoint declarations.
- **Result:** All builds had zero warnings and the audits found no vulnerable
  packages. No Azure service was provisioned and no deployment was attempted.
- **Documentation clarity:** The direct Search scaffold also requires the
  collection key change; the instructions now call that out.
- **Snapshot comparison:** The snapshot and generated projects use the same
  coordinated Aspire set, but retain differing non-Aspire template dependencies.
- **Snapshot updated:** The Part 11 AppHost and web Aspire references were updated.

## Snapshot reconciliation

| Snapshot | Differences found | Resolution |
| --- | --- | --- |
| Part 9 start and completed | AppHost SDK previously 13.4.6 | Both moved to 13.6.5 |
| Part 11 GenAiLab | Aspire references previously 13.4.6; unrelated package versions differ from the current template | Aspire set moved to 13.6.5; other pins retained |

## Issues

Live model calls, ingestion, Azure AI Search provisioning, and deployment remain
unverified in this run because the required credentials and resources were not
available. An HTTP-only Aspire launch requires
`ASPIRE_ALLOW_UNSECURED_TRANSPORT=true`; this was set only for the local test.

## Summary

The affected builds and vulnerability audits passed. Repeat the AI and ingestion
flows with workshop credentials before relying on this as an end-to-end test.
