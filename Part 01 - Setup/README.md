# Part 1: Setup

> **⏱️ Estimated Time:** 15-20 minutes

## In this workshop

In this workshop, you will set up your development environment for building AI applications with .NET. You'll install the required tools and configure your environment to work with the workshop materials.

## Prerequisites

Before starting, ensure you have:

- **.NET 11 SDK 11.0.101**, or a newer servicing patch in the **11.0.1xx** feature band
- **Visual Studio 2026 18.12 or later** (with the Web & Cloud workload) **or** Visual Studio Code with the **C# Dev Kit** extension
- [Docker Desktop](https://www.docker.com/products/docker-desktop) or [Podman](https://podman.io/) for the recommended Qdrant + Aspire path in Part 4 and the markitdown document reader in Part 11
- **An Azure subscription with access to [Microsoft Foundry](https://learn.microsoft.com/azure/foundry/what-is-foundry) (Azure OpenAI)**, the primary AI provider for this workshop
- GitHub Copilot subscription (recommended; used later for the MCP and GitHub Copilot SDK units)
- (Optional) A GitHub account (recommended for contributor workflows such as cloning, branching, and pull requests)

> [!IMPORTANT]
> .NET 11 is the recommended and main supported path. If your organization
> prohibits installing it, use the [fixed .NET 10 fallback checkout and its matching instructions](../README.md#net-10-fallback-for-restricted-environments)
> instead of combining older tools with the current labs.

<!-- -->

> [!NOTE]
> Part 11 still targets `net10.0` during its separate migration. Also install the
> [.NET 10 ASP.NET Core Runtime](https://dotnet.microsoft.com/download/dotnet/10.0)
> if you will run that snapshot. Part 9 now targets .NET 11.
> This does not require the .NET 10 SDK.
> The [instructor baseline notes](../docs/instructor/SDK_BASELINE.md) track this
> temporary requirement.

<!-- -->

> [!TIP]
> **No Azure access? Local fallback:** you can run local models with **Foundry Local** or **Ollama** for the chat exercises. See the [Development Container Options](./../.github/.devcontainer/README.md). Note that the full retrieval-augmented generation (RAG) exercise also needs an embedding model.

<!-- -->

> [!NOTE]
> **No Docker or Podman?** You can complete Parts 1-3, use the local SQLite vector-store option in Part 4, and continue with Parts 5-10. Part 11 also needs a container runtime to run its markitdown document reader locally; see the [workshop overview](../README.md#when-docker-is-required) for details.

## Before the workshop: provision [Microsoft Foundry](https://learn.microsoft.com/azure/foundry/what-is-foundry) ⏳

> [!IMPORTANT]
> Complete this **before** the workshop. Creating the resource and deploying models takes a little time, and model quota sometimes requires a request that isn't instant. Arriving with this done means you can start building right away.

You'll need an **[Microsoft Foundry](https://learn.microsoft.com/azure/foundry/what-is-foundry) (Azure OpenAI)** resource with **two** models deployed:

1. **Create the resource**
   - Go to the [Microsoft Foundry portal](https://ai.azure.com) and sign in with your Azure account.
   - Create (or select) a project. If prompted, create a new resource group such as `rg-aiworkshop`.

1. **Deploy the chat model**
   - Open **Deployments** → **+ Deploy model** → **Deploy base model**.
   - Deploy **`gpt-5-mini`** (leave the default deployment name).

1. **Deploy the embedding model** (required for the RAG exercises)
   - Deploy **`text-embedding-3-small`** (leave the default deployment name).

1. **Confirm quota**
   - If a deployment is blocked by quota, request quota for that model/region. This can take time, so do it early.

1. **Capture your endpoint and key**
   - From a deployment, copy the resource **endpoint** (it looks like `https://YOUR_RESOURCE_NAME.openai.azure.com/`) and an **API key**.
   - Keep these handy for Part 2. If your instructor provided a pre-provisioned resource, use the endpoint and key they gave you.

> [!CAUTION]
> **Never hardcode your key or connection string in source code.** In Part 2 you'll store it with .NET **user secrets** *before* wiring the AI provider. Treat the key like a password, and do not paste it into files you might commit.

### Verify your setup

Confirm the .NET SDK is installed:

```powershell
dotnet --list-sdks        # should include 11.0.101 or a newer 11.0.1xx patch
```

## Clone the Repository

First, clone the workshop repository to get all the necessary files:

```powershell
git clone https://github.com/dotnet-presentations/ai-workshop.git
cd ai-workshop
dotnet --version         # should report 11.0.101 or a newer 11.0.1xx patch
```

Run the second check from inside the checkout: `global.json` selects the SDK
there. It rejects preview SDKs and does not roll forward to another feature
band or major version. Installing only a newer feature band is not sufficient.

> [!NOTE]
> When deploying to Azure, you may need to create resources in a specific resource group (e.g., "rg-mygenaiapp"). If you are following this workshop in a managed environment, use the resource group provided by your instructor or organization. Otherwise, you can create your own resource group as needed.

## Step 1: Install Required Tools

> [!IMPORTANT]
> If you are using a managed or pre-configured environment, some prerequisites may already be installed for you.

1. **Install Visual Studio 2026 or VS Code:**
   - Visual Studio 2026: download **18.12 or later** from [https://visualstudio.microsoft.com/downloads/](https://visualstudio.microsoft.com/downloads/) and select the "Web & Cloud" workload during installation. This is the [minimum Visual Studio version supporting `net11.0`](https://learn.microsoft.com/dotnet/core/porting/versioning-sdk-msbuild-vs#targeting-and-support-rules).
   - Or Visual Studio Code with the [C# Dev Kit](https://marketplace.visualstudio.com/items?itemName=ms-dotnettools.csdevkit) extension.
   - Install the [.NET 11 SDK 11.0.101](https://dotnet.microsoft.com/download/dotnet/11.0), or a newer **11.0.1xx** servicing patch, even if your editor includes a different SDK.

1. **Verify core tooling:**
    - Open a terminal or command prompt.
    - Run the following commands:

       ```powershell
       dotnet --version
       ```

      - From the repository directory, you should see `11.0.101` or a newer `11.0.1xx` servicing patch.
      - If the requested SDK cannot be found, install that feature band, reopen your terminal, and retry. Do not delete `global.json` to bypass the prerequisite.
      - If you plan to use Qdrant + Aspire in Part 4, also run `docker --version` or `podman --version` and confirm the container runtime is available.

> [!NOTE]
> The AI Web Chat template (`dotnet new aichatweb`) is installed and validated later, in the module where it is first used.

### Aspire CLI for Part 9

Part 9 requires the **Aspire CLI 17.0.1 bundle** in addition to the .NET SDK.
It supplies the dashboard and orchestration tools even though this lab does not
use containers. Aspire is not a .NET workload.

On Windows, run in PowerShell:

```powershell
Invoke-WebRequest https://aspire.dev/install.ps1 -OutFile "$env:TEMP\aspire-install.ps1"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$env:TEMP\aspire-install.ps1" -Version 17.0.1
```

The execution-policy override applies only to the installer process; it does not
change your saved PowerShell policy.

On macOS or Linux:

```bash
curl -fsSL https://aspire.dev/install.sh | bash -s -- --version 17.0.1
```

Reopen your terminal, then verify:

```text
aspire --version
```

The version should start with `17.0.1`; a `+` commit suffix is normal.
The first AppHost build/run may download the matching bundle components, so
complete this setup with internet access before the workshop. If bundle setup
fails, resolve the reported installation/download error rather than disabling
the bundle or suppressing Aspire warnings.
See the [official CLI installation guide](https://aspire.dev/get-started/install-cli/)
for other installation options.

## Step 2: (Optional) Create a GitHub Account

If you plan to contribute updates back to this repository, create a GitHub account:

1. **Create a GitHub account:**
   - Go to [https://github.com/signup](https://github.com/signup)
   - Enter your email address and create a password
   - Choose a username
   - Complete the account creation process by following the on-screen instructions
   - Verify your email address (GitHub will send you a verification email)

## What's next

In **Part 2** you'll build a minimal console chat app by hand and see exactly how
a .NET app talks to a model:

- 🚀 Build a minimal console-based AI chat app
- ⚙️ Configure [Microsoft Foundry](https://learn.microsoft.com/azure/foundry/what-is-foundry) (Azure OpenAI) for AI services
- 🔧 Store secrets securely with .NET user secrets
- 🧪 Test your first AI-powered application

**Continue to** → [Part 2: Build Chat App](../Part%2002%20-%20Build%20Chat%20App/README.md)

---

📖 **Return to**: [Workshop Overview](../README.md) | ➡️ **Next**: [Part 2: Build Chat App](../Part%2002%20-%20Build%20Chat%20App/README.md)
