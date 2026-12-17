# SDK baseline and migration boundaries

## Primary SDK

.NET 11 is the recommended and main supported workshop path. Root
`global.json` selects stable SDK **11.0.101** with `latestPatch` roll-forward:
newer servicing patches in **11.0.1xx** are accepted, but previews, other
feature bands, and other major versions are not. Both CI jobs install from
that file. Verify with `dotnet --version` from the checkout, not from its
parent directory.

Both dev containers pin a shared multi-platform .NET 11 image digest. Refresh
it deliberately with SDK servicing/baseline updates and verify that
`global.json` still resolves inside the image. The image currently includes
SDK 11.0.100, so the shared `.github/scripts/setup-devcontainer-dotnet.sh`
bootstrap installs the SDK version read from `global.json` before checking
resolution. It modifies only the container's installation, not the host SDK.

Use Visual Studio 2026 **18.12 or later**, or VS Code with C# Dev Kit and the
selected SDK. The [.NET SDK/Visual Studio support matrix](https://learn.microsoft.com/dotnet/core/porting/versioning-sdk-msbuild-vs#targeting-and-support-rules)
distinguishes loading an SDK from supporting its newest target framework.

SDK selection is not a framework migration. Parts 2, 3, 5, 6, and 8, both Part 3
checkpoint verifiers, and the MCP runner now target `net11.0`. The MCP CI job no
longer installs a .NET 10 runtime. Both Part 9 solutions now target `net11.0`
and use Aspire 17.0.1. All three Part 11 GenAiLab projects now target `net11.0`,
as do the pinned Part 4 template variants. No active snapshot requires the
temporary .NET 10 ASP.NET Core runtime bridge, so local setup and dev-container
bootstrap no longer install it. Do not enable major-version runtime roll-forward
as a substitute for installing the selected SDK/runtime.

## Ownership and landing sequence

| Issue | Scope |
| --- | --- |
| [#770](https://github.com/dotnet-presentations/ai-workshop/issues/770) | SDK selection, CI, setup environments, root prerequisites, contributor guidance, and the .NET 10 fallback reference. |
| [#769](https://github.com/dotnet-presentations/ai-workshop/issues/769) | Parts 2, 3, 5, 6, 7, and 8; chat/RAG/MCP/agent snapshots, both Part 3 verification projects, the MCP runner, and matching scaffold/package commands. |
| [#771](https://github.com/dotnet-presentations/ai-workshop/issues/771) | Both Part 9 eShopLite solutions and their Aspire 17 migration. |
| [#772](https://github.com/dotnet-presentations/ai-workshop/issues/772) | Parts 4, 10, and 11 GenAiLab progression, template reconciliation, deployment snapshot, and Aspire 17 migration. |
| [#773](https://github.com/dotnet-presentations/ai-workshop/issues/773) | Integrated attendee walkthrough after the implementation workstreams land. |

Keep all nine CI build entries: Part 2 ChatApp, Part 3 RagChatApp, Part 3
Checkpoints, Part 5 MyMcpServer, Part 6 ContosoOrdersMcpServer, Part 8 AgentApp,
both Part 9 eShopLite solutions, and Part 11 GenAiLab. The separate MCP job also
builds and runs `tests/McpStructuredOutputTests`.

The .NET 11 SDK can build older targets, but unqualified `dotnet new` commands
may now emit different frameworks, packages, or APIs. Module owners must
reconcile those instructions with their snapshots; a green foundation build
does not validate template parity. Complete the sibling migrations and the
integration pass before teaching the updated workshop. Aspire 17's CLI bundle
is a separate requirement, not a .NET workload or an automatic SDK dependency.

Part 9 uses `Microsoft.NET.Sdk` with explicit `Aspire.Hosting.AppHost` and
`Aspire.Hosting.Dotnet` 17.0.1 references and path-based `AddDotnetProject`
registrations. GenAiLab uses the same pattern. Install the matching CLI with the
[shared setup instructions](../../Part%2001%20-%20Setup/README.md#aspire-cli-for-the-workshop).
The Part 9 and Part 11 CI entries install that CLI before restoring/building
the full solutions. Do not rely on an AppHost-only build to compile their resource
projects, or suppress missing-bundle diagnostics. GenAiLab's template,
OpenAI integration, and ingestion versions remain independently documented in
the [template notes](AICHATWEB_TEMPLATE_NOTES.md).

## Dependency and feed policy

Preserve the [dependency policy](DEPENDENCY_POLICY.md), including security
overrides and coordinated/template-bound sets. This SDK foundation does not
change package versions, add preview feeds, or suppress audit/compatibility
warnings.

The repository does not require a private package source. CI uses the normal
public NuGet configuration. Check `dotnet nuget list source` when diagnosing a
local restore: corporate mirrors and offline caches are machine settings, not
additional attendee prerequisites. Do not commit credentials or copy a local
feed configuration into the repository.

For every CI target, restore and build in Release with warnings treated as
errors, then review transitive vulnerabilities:

```powershell
dotnet restore "<solution-or-project>" -warnaserror
dotnet build "<solution-or-project>" -c Release --no-restore -warnaserror
dotnet list "<solution-or-project>" package --vulnerable --include-transitive
```

Also restore/build the MCP runner and run its Release output. Follow
`.github/workflows/dotnet-build.yml` for the authoritative paths and commands,
and the Markdown/link workflows for documentation validation.

## .NET 10 fallback

Attendees whose organizations prohibit .NET 11 should use commit
`9656019a4565e664a09638ff5d98a8fd1781e295` and its own
[catalog](https://github.com/dotnet-presentations/ai-workshop/blob/9656019a4565e664a09638ff5d98a8fd1781e295/README.md)
and [Part 1 setup](https://github.com/dotnet-presentations/ai-workshop/blob/9656019a4565e664a09638ff5d98a8fd1781e295/Part%2001%20-%20Setup/README.md).
The [root fallback instructions](../../README.md#net-10-fallback-for-restricted-environments)
show how to obtain this detached checkout. Do not mix its instructions or
snapshots with `main`, and do not expect it to include the Aspire 17 migration.
This is an immutable reference, not a second maintained target on `main`.

Its [.NET 10 CI run](https://github.com/dotnet-presentations/ai-workshop/actions/runs/49430975483)
passed all nine build entries and the MCP structured-output job. A fresh
isolated check with SDK 10.0.405 also restored and built all nine entries and
the MCP runner with zero warnings, passed the structured-output checks, and
reported no known transitive vulnerabilities.

## Foundation verification

The original .NET 11 foundation passed the same restore, zero-warning Release build,
audit, and MCP checks with SDK 11.0.101. The pinned Linux x64 container image
was exercised with the shared bootstrap: it selected SDK 11.0.101, installed
the .NET 10.0.16 runtime bridge, and listed the SDK-provided `mcpserver`
template. Both container configurations use that same image and bootstrap.
The image manifest also includes Linux arm64, but execution was checked only
on x64. Full Dev Container feature builds and template/snapshot reconciliation
remain part of the integrated workshop validation.

These local audits used the environment's NuGet mirror, whose advisory feed
included an update from December 14, 2026. Direct access to `api.nuget.org`
failed TLS negotiation in that environment; the repository does not require
the mirror. This evidence does not establish a credential-dependent attendee
walkthrough, Azure deployment, or perpetual freedom from vulnerabilities. Recheck advisories and
tool/template availability before teaching the fallback; report newly found
security blockers rather than weakening the protected overrides.
