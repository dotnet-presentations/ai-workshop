# Development Container Options

[![Open in Dev Containers](https://img.shields.io/static/v1?label=Dev%20Containers&message=Open&color=blue&logo=visualstudiocode)](https://vscode.dev/redirect?url=vscode://ms-vscode-remote.remote-containers/cloneInVolume?url=https://github.com/dotnet-presentations/ai-workshop)

This workshop provides two development container configurations to suit different needs:

## 🌐 **Standard Container** (`devcontainer.json`)

**Best for:** Most users following the standard workshop path

**Includes:**

- .NET 11 SDK (selected by the repository's `global.json`)
- Temporary .NET 10 ASP.NET Core runtime for snapshots not yet retargeted
- Docker-in-Docker (for Qdrant vector database)
- Azure CLI and Azure Developer CLI
- GitHub CLI
- AI Web Chat template installed by the setup command

**Use this if you:**

- Plan to use Azure OpenAI
- Want to follow the workshop as designed

## 🤖 **Ollama Container** (`Ollama/devcontainer.json`)

**Best for:** Developers who want to work offline or use local models

**Includes everything from Standard Container, plus:**

- Ollama for running local LLMs
- Pre-pulled models: `llama3.2`, `phi4-mini`, `all-minilm`

**Use this if you:**

- Want to work completely offline
- Prefer using local models for privacy/security
- Want to experiment with different models

## 🚀 **Getting Started**

[![Open in Dev Containers](https://img.shields.io/static/v1?label=Dev%20Containers&message=Open&color=blue&logo=visualstudiocode)](https://vscode.dev/redirect?url=vscode://ms-vscode-remote.remote-containers/cloneInVolume?url=https://github.com/dotnet-presentations/ai-workshop)

1. **Open in Dev Container:** Use the "Dev Containers: Reopen in Container" command in VS Code
2. **Choose your option:** VS Code will ask which devcontainer to use
3. **Wait for setup:** The container will install all dependencies automatically
4. **Start building:** Follow the [workshop instructions](../../Part%2001%20-%20Setup/README.md)!

Both configurations pin the same multi-platform .NET 11 image digest so a
floating image update cannot silently change the SDK feature band. Update
that digest alongside SDK baseline changes. The image may lag SDK servicing:
both configurations run `.github/scripts/setup-devcontainer-dotnet.sh` to
install the exact SDK version from `global.json` inside the container.

From a terminal inside the checkout, run `dotnet --version`. It must report
`11.0.101` or a newer servicing patch in the `11.0.1xx` feature band. If setup
failed, resolve the reported download/installation error and rerun
`bash .github/scripts/setup-devcontainer-dotnet.sh` before continuing; do not
remove the selection file.

The setup command also installs the .NET 10 ASP.NET Core runtime while the
committed snapshots still target `net10.0`. This is not a .NET 10 SDK fallback.
Attendees prohibited from using .NET 11 should use the
[fixed .NET 10 workshop revision](../../README.md#net-10-fallback-for-restricted-environments)
with its matching container configuration and instructions.

Aspire is not a .NET workload. These configurations do not install the Aspire
17 CLI bundle. Before running Part 9, install CLI 17.0.1 inside the container
using the [macOS/Linux command in Part 1](../../Part%2001%20-%20Setup/README.md#aspire-cli-for-part-9).
Part 9 now targets .NET 11; the temporary .NET 10 runtime remains for Part 11.
The Parts 4, 10, and 11 template/CLI migration is separate. Follow the relevant lab
instructions rather than running `dotnet workload update` to obtain Aspire.
See the [migration boundaries](../../docs/instructor/SDK_BASELINE.md).

## 💡 **Switching Between Options**

You can easily switch between containers by:

1. Reopening the folder in VS Code
2. Selecting "Dev Containers: Reopen in Container"
3. Choosing the other devcontainer option

The workshop code works with both configurations - just update your AI provider settings as needed!
