# Part 3: Add RAG by hand (console)

> **⏱️ Estimated Time:** 60-75 minutes

In Part 2 you built a chat app. The problem: the model only knows what it was
trained on. Ask it about *your* product, *your* policies, or anything private and
it will guess. **Retrieval-Augmented Generation (RAG)** fixes that by retrieving
relevant text and injecting it into the prompt.

In this part you build a **minimal** RAG loop by hand first, then replace the
ingestion plumbing with [`Microsoft.Extensions.DataIngestion` (MEDI)](https://learn.microsoft.com/en-us/dotnet/ai/conceptual/data-ingestion). This gives
you the mental model without spending most of your time on
boilerplate.

## What you will build

```mermaid
flowchart LR
  Q[question] --> E[embed]
  E --> S[semantic search over ingested chunks]
  S --> T[top-k context]
  D[document] --> I["read/chunk/embed/store<br/>(manual slice, then MEDI)"]
  I --> T
  T --> A[augment system prompt]
  A --> C[chat model]
  C --> G[grounded answer]
```

1. **`IEmbeddingGenerator`**: turn text into a form the app can compare by meaning
2. **Chunk** the document into smaller pieces the app can search
3. **Embed + store** those chunks (manual in-memory first, then MEDI + vector store)
4. **Cosine similarity search**: rank chunks by how relevant they are to the question
5. **Augment the prompt** with the best matching chunks, then answer

## Prerequisites

- Completed [Part 2](../Part%2002%20-%20Build%20Chat%20App/README.md)
- A [Microsoft Foundry](https://learn.microsoft.com/azure/foundry/what-is-foundry) resource with **`gpt-5-mini`** *and*
  **`text-embedding-3-small`** deployed (see [Part 1 - Setup](../Part%2001%20-%20Setup/README.md))

> [!NOTE]
> The file and package setup steps below include both a command-line route and a
> Visual Studio 2026 route. The C# implementation is identical whichever route
> you choose.

## Step 1: Start from the Part 2 project

Continue in your Part 2 `ChatApp` (or open the [provided project](RagChatApp)).
The embedding client comes from `Microsoft.Extensions.AI.OpenAI`, which you
already reference, so there are no new packages in this step.

Keep the .NET 11 target and exact package versions from Part 2. The manual
reference and both checkpoint verification projects use that same baseline.

### Open the project in Visual Studio 2026

You do not create another console app for this part-the RAG work extends the
Part 2 project.

1. If `ChatApp` is already open from Part 2, keep using it.
1. Otherwise, select **File > Open > Project/Solution** and open your Part 2
   `.sln` or `ChatApp.csproj`.
1. To use the provided project instead, open
   `Part 03 - Add RAG\RagChatApp\RagChatApp.csproj`.
1. If you opened the provided project, right-click `RagChatApp` in Solution
   Explorer, select **Manage User Secrets**, and add the same
   `AzureOpenAI:Endpoint` and `AzureOpenAI:Key` values you used in Part 2.

Create a `sample-docs` folder next to your project file and copy the sample
markdown document into it. Choose the Visual Studio or command-line option
below.

> [!NOTE]
> If you opened the provided `RagChatApp` project, skip the setup options
> below. That project already includes the sample document and its
> copy-to-output setting. These steps are for attendees continuing with their
> own Part 2 `ChatApp` project.

### Option A: Copy in Visual Studio 2026

1. In Solution Explorer, right-click the project and select **Add > New Folder**.
   Name it `sample-docs`.
1. In File Explorer, open the repository's
   `Part 03 - Add RAG\RagChatApp\sample-docs` folder.
1. Drag `contoso-trailblazer-3000.md` from File Explorer onto the `sample-docs`
   folder in Solution Explorer. If Visual Studio does not copy the file when
   you drag it, right-click `sample-docs`, select **Add > Existing Item**, and
   choose the same file.

### Option B: Copy with a guided PowerShell script

Run this from inside your Part 2 project. The script suggests the repository
sample document and the current directory as defaults, but prompts so you can
correct either path. It validates both paths before creating `sample-docs` and
copying the file:

The script finds the workshop repository, checks that the source Markdown file
and destination project folder exist, then copies the document into the
project's `sample-docs` folder. If you already know how to get the Markdown file
into the correct directory, you can also do that on your own instead of using
this script.

```powershell
$workshopRoot = git rev-parse --show-toplevel
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($workshopRoot)) {
  throw "Run this command from a directory inside the workshop repository."
}

$defaultSource = Join-Path $workshopRoot "Part 03 - Add RAG\RagChatApp\sample-docs\contoso-trailblazer-3000.md"
$defaultDestination = (Get-Location).Path

$sourceInput = Read-Host "Source document [$defaultSource]"
$source = if ([string]::IsNullOrWhiteSpace($sourceInput)) { $defaultSource } else { $sourceInput }

$destinationInput = Read-Host "Destination project folder [$defaultDestination]"
$destinationProject = if ([string]::IsNullOrWhiteSpace($destinationInput)) { $defaultDestination } else { $destinationInput }

if (-not (Test-Path -LiteralPath $source -PathType Leaf)) {
  throw "Source document was not found: $source"
}

if (-not (Test-Path -LiteralPath $destinationProject -PathType Container)) {
  throw "Destination project folder was not found: $destinationProject"
}

$sampleDocs = Join-Path $destinationProject "sample-docs"
$destination = Join-Path $sampleDocs (Split-Path $source -Leaf)

Write-Host "Source:      $source"
Write-Host "Destination: $destination"
New-Item -ItemType Directory -Force -Path $sampleDocs | Out-Null
Copy-Item -LiteralPath $source -Destination $destination -Force
Write-Host "Copied sample document successfully."
```

The app reads the document from its output folder at runtime, so the file has to
be copied on build. Select `contoso-trailblazer-3000.md` in Solution Explorer and
set **Copy to Output Directory** to **Copy if newer** in the Properties window,
or add this to your `.csproj` directly:

```xml
<ItemGroup>
  <None Include="sample-docs\**\*" CopyToOutputDirectory="PreserveNewest" />
</ItemGroup>
```

> [!TIP]
> Keep model names in code/config (not secrets). In this part, use a normal
> code default for embeddings: `text-embedding-3-small`.

## Step 2: Minimal manual slice (instructional)

In this step you will type the manual RAG flow into `Program.cs` in small,
testable sections.

### Concepts used in Step 2

Before you start typing, these three concepts are worth understanding:

- **Embedding**: a way to turn text into something the computer can compare by
  meaning instead of exact wording. In this lab, embeddings let the app match a
  user's question with chunks from the document even when the words are not an
  exact string match.

- **Cosine similarity**: the scoring step that answers, "Which chunk feels most
  like this question in meaning?" After both the question and the document
  chunks are embedded, cosine similarity gives each chunk a relevance score so
  you can rank the results.

- **Top-k retrieval**: the step where you keep only the best few matches after
  ranking. With `topK = 3`, the app keeps the three most relevant chunks and
  sends those to the model as context. That keeps the prompt focused and avoids
  dumping the whole document into every request.

### 2.1 Add configuration, models, and Azure clients

Open `Program.cs` and update it with:

```csharp
using Azure;
using Azure.AI.OpenAI;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Configuration;

var config = new ConfigurationBuilder()
  .AddUserSecrets<Program>()
  .Build();

string endpoint = config["AzureOpenAI:Endpoint"]
  ?? throw new InvalidOperationException(
    "Missing 'AzureOpenAI:Endpoint'. Run: dotnet user-secrets set \"AzureOpenAI:Endpoint\" \"https://YOUR-RESOURCE.openai.azure.com/\"");
string key = config["AzureOpenAI:Key"]
  ?? throw new InvalidOperationException(
    "Missing 'AzureOpenAI:Key'. Run: dotnet user-secrets set \"AzureOpenAI:Key\" \"YOUR-KEY\"");

const string chatModel = "gpt-5-mini";
const string embeddingModel = "text-embedding-3-small";

var azureClient = new AzureOpenAIClient(new Uri(endpoint), new AzureKeyCredential(key));
IChatClient chatClient = azureClient.GetChatClient(chatModel).AsIChatClient();
IEmbeddingGenerator<string, Embedding<float>> embeddingGenerator =
  azureClient.GetEmbeddingClient(embeddingModel).AsIEmbeddingGenerator();
```

This is the same secrets-first pattern from Part 2, but now you create both a
chat client and a second client used for search.

### 2.2 Read and chunk the source document

Add this below the client setup:

```csharp
string docPath = Path.Combine(AppContext.BaseDirectory, "sample-docs", "contoso-trailblazer-3000.md");
string document = await File.ReadAllTextAsync(docPath);

string[] chunks = document
  .ReplaceLineEndings("\n")
  .Split("\n\n", StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
  .Where(c => c.Length > 0)
  .ToArray();
```

This splits the document into paragraph-sized chunks so the app can search
smaller pieces instead of treating the whole file as one block of text.

> [!IMPORTANT]
> `ReplaceLineEndings("\n")` is important even though this repo's `.gitattributes`
> forces LF on checkout. On Windows, files created, edited, or copied outside the
> repo can still arrive with CRLF line endings. If the file has CRLF, a blank line
> is `"\r\n\r\n"` and splitting on `"\n\n"` matches nothing. Without normalization
> the whole document comes back as a single chunk and the next step prints
> `Embedding 1 chunks` instead of `Embedding 11 chunks`. The answers still look
> right, because that one chunk is small enough to always be selected, so the bug
> is easy to miss.

### 2.3 Embed chunks and build a simple in-memory store

Add this next:

```csharp
Console.WriteLine($"Embedding {chunks.Length} chunks from the product guide...");

GeneratedEmbeddings<Embedding<float>> embeddings =
  await embeddingGenerator.GenerateAsync(chunks);

var store = new List<(string Text, ReadOnlyMemory<float> Vector)>();
for (int i = 0; i < chunks.Length; i++)
{
  store.Add((chunks[i], embeddings[i].Vector));
}

Console.WriteLine("Knowledge base ready. Ask about the Contoso TrailBlazer 3000 boots.");
Console.WriteLine("(Type 'exit' to quit.)");
Console.WriteLine();
```

This is intentionally simple. You compute the search data once at startup and
keep it in a list.

### 2.4 Use TensorPrimitives.CosineSimilarity

Add the `System.Numerics.Tensors` namespace at the top of `Program.cs` and then use the built-in helper when ranking chunks:

```csharp
using System.Numerics.Tensors;
```

This makes the `TensorPrimitives.CosineSimilarity(...)` API available for the call you add in Step 2.5, where `questionVector` and `item.Vector` are both in scope.

Cosine similarity is a way to measure how aligned two embedding vectors are. The math is `dot(a, b) / (|a| * |b|)`: it compares the direction of the vectors while normalizing for their length. A score near `1` means they point in almost the same direction, near `0` means they are unrelated, and near `-1` means they point in opposite directions.

> [!TIP]
> TL;DR: cosine similarity is the "same vibe detector" for embeddings. It asks, "Are these two vectors pointing roughly in the same direction?" If yes, they are probably talking about the same idea, even if they use different words. It's like judging whether two people are in the same conversation instead of counting how many times they said the word "the" - basically, semantic matching without the awkward small talk.

```mermaid
flowchart LR
  Q[Question vector] -->|similar direction| R[Relevant chunk vector]
  Q -->|different direction| N[Irrelevant chunk vector]
  R --> H[High cosine similarity]
  N --> L[Low cosine similarity]
```

In RAG, the question embedding and a relevant chunk embedding should point in a similar direction, so that chunk gets a higher score and ranks above less relevant chunks.

### 2.5 Add the grounded chat loop

Add the loop below your ingestion code:

```csharp
var history = new List<ChatMessage>();

while (true)
{
  Console.Write("You: ");
  string? input = Console.ReadLine();

  if (string.IsNullOrWhiteSpace(input) ||
    input.Equals("exit", StringComparison.OrdinalIgnoreCase))
  {
    break;
  }

  ReadOnlyMemory<float> questionVector =
    (await embeddingGenerator.GenerateAsync(input)).Vector;

  const int topK = 3;
  var topChunks = store
    .Select(item => (item.Text, Score: TensorPrimitives.CosineSimilarity(questionVector.Span, item.Vector.Span)))
    .OrderByDescending(x => x.Score)
    .Take(topK)
    .Select(x => x.Text)
    .ToArray();

  string context = string.Join("\n\n---\n\n", topChunks);
  var systemPrompt = new ChatMessage(ChatRole.System,
    "You are a product support assistant. Answer the user's question using ONLY " +
    "the context below. If the answer isn't in the context, say you don't know.\n\n" +
    $"Context:\n{context}");

  var messages = new List<ChatMessage> { systemPrompt };
  messages.AddRange(history);
  messages.Add(new ChatMessage(ChatRole.User, input));

  Console.Write("Assistant: ");
  var answer = new System.Text.StringBuilder();
  await foreach (ChatResponseUpdate update in chatClient.GetStreamingResponseAsync(messages))
  {
    Console.Write(update.Text);
    answer.Append(update.Text);
  }
  Console.WriteLine();
  Console.WriteLine();

  history.Add(new ChatMessage(ChatRole.User, input));
  history.Add(new ChatMessage(ChatRole.Assistant, answer.ToString()));
}

Console.WriteLine("Goodbye!");
```

This is the complete manual RAG loop: convert the question into search data,
find the best matching chunks, add them to the prompt, then stream the answer.

### Checkpoint A: Complete manual implementation

This is the completed manual RAG implementation. The provided
`RagChatApp/Program.cs` is a manual reference project, not the final MEDI
implementation for this part.

After typing each section, compare with the reference files:

- [RagChatApp/Program.cs](RagChatApp/Program.cs)
- [checkpoints/manual-program.cs](checkpoints/manual-program.cs)

Both files represent the manual RAG checkpoint. At this checkpoint, your
manual `Program.cs` should match the manual reference.

## Step 3: Replace ingestion plumbing with MEDI (recommended)

Now replace the manual ingestion/chunking/storage code with a MEDI pipeline while
keeping the same search + answer behavior.

### Why use MEDI instead of the naive implementation?

The Step 2 version is intentionally simple for learning, but it has limits:

| Manual naive implementation (Step 2) | MEDI pipeline (Step 3) |
| --- | --- |
| Custom chunking/search code you maintain yourself | Standard reader/chunker/writer components |
| In-memory store only; no persistence by default | Vector store-backed storage (`SqliteVectorStore`) |
| Harder to evolve when sources/formats grow | Easier to swap readers, chunkers, and writers |
| Good for understanding mechanics | Better baseline for real projects and iteration |

Use Step 2 to understand how the pieces work. Use Step 3 to reduce boilerplate
and move toward something you would be more likely to keep in a real app.

### 3.1 Add MEDI packages

#### Option A: Add packages from the command line

```bash
dotnet add package Microsoft.Extensions.DataIngestion --version 10.10.0-preview.1.26459.2
dotnet add package Microsoft.Extensions.DataIngestion.Markdig --version 10.10.0-preview.1.26459.2
dotnet add package Microsoft.Extensions.Logging.Console --version 11.0.1
dotnet add package Microsoft.ML.Tokenizers.Data.O200kBase --version 2.0.1
dotnet add package Microsoft.SemanticKernel.Connectors.SqliteVec --version 1.74.0-preview
dotnet add package Microsoft.Bcl.Memory --version 10.0.12
dotnet add package SQLitePCLRaw.bundle_e_sqlite3 --version 3.0.5
```

Use all the versions shown to match the .NET 11 checkpoint. The ingestion and
SqliteVec packages are tested prereleases; do not select a newer preview just
because its major version matches the framework.
Keep the `Microsoft.Bcl.Memory` and `SQLitePCLRaw.bundle_e_sqlite3` versions:
they are security overrides for the vector-store dependency graph.

#### Option B: Add packages in Visual Studio 2026

1. In Solution Explorer, right-click the console project and select
   **Manage NuGet Packages**.
1. Select the **Browse** tab and check **Include prerelease**.
1. Search for and install:
   - `Microsoft.Extensions.DataIngestion` 10.10.0-preview.1.26459.2
   - `Microsoft.Extensions.DataIngestion.Markdig` 10.10.0-preview.1.26459.2
   - `Microsoft.Extensions.Logging.Console` 11.0.1
   - `Microsoft.ML.Tokenizers.Data.O200kBase` 2.0.1
   - `Microsoft.SemanticKernel.Connectors.SqliteVec` 1.74.0-preview
1. Search for `Microsoft.Bcl.Memory`, select version `10.0.12`, and install it.
1. Search for `SQLitePCLRaw.bundle_e_sqlite3`, select version `3.0.5`, and
   install it.
1. Select **Build > Build Solution**.

For the two DataIngestion packages and the SqliteVec connector, select the
exact prerelease versions shown above.

If you prefer the Package Manager Console inside Visual Studio, open
**Tools > NuGet Package Manager > Package Manager Console**, confirm that your
console app is the **Default project**, and run:

```powershell
Install-Package Microsoft.Extensions.DataIngestion -Version 10.10.0-preview.1.26459.2
Install-Package Microsoft.Extensions.DataIngestion.Markdig -Version 10.10.0-preview.1.26459.2
Install-Package Microsoft.Extensions.Logging.Console -Version 11.0.1
Install-Package Microsoft.ML.Tokenizers.Data.O200kBase -Version 2.0.1
Install-Package Microsoft.SemanticKernel.Connectors.SqliteVec -Version 1.74.0-preview
Install-Package Microsoft.Bcl.Memory -Version 10.0.12
Install-Package SQLitePCLRaw.bundle_e_sqlite3 -Version 3.0.5
```

Three of these are prerelease, so they do not appear in the NuGet package
manager unless **Include prerelease** is checked.

> **Why the last two are pinned**
>
> They are not used by your code. `Microsoft.ML.Tokenizers.Data.O200kBase` and
> `SqliteVec` each drag in a transitive dependency with an open high-severity
> advisory, and without these two lines `dotnet build` reports four `NU1903`
> warnings. Pinning the patched versions directly promotes them out of the way.
> Everything else in this workshop builds warning-free, so this keeps Part 3
> consistent with it.

### 3.2 Add MEDI usings, logger, config, and AI clients

Start by updating the top of `Program.cs`:

```csharp
using Azure;
using Azure.AI.OpenAI;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DataIngestion;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.VectorData;
using Microsoft.Extensions.DataIngestion.Chunkers;
using Microsoft.ML.Tokenizers;
using Microsoft.SemanticKernel.Connectors.SqliteVec;

using ILoggerFactory loggerFactory =
  LoggerFactory.Create(builder => builder.AddSimpleConsole());

IConfigurationRoot config = new ConfigurationBuilder()
  .AddUserSecrets<Program>()
  .Build();

string endpoint = config["AzureOpenAI:Endpoint"]
  ?? throw new InvalidOperationException("Missing AzureOpenAI:Endpoint");
string apiKey = config["AzureOpenAI:Key"]
  ?? throw new InvalidOperationException("Missing AzureOpenAI:Key");
const string chatModel = "gpt-5-mini";
const string embeddingModel = "text-embedding-3-small";

AzureOpenAIClient azureClient = new(new Uri(endpoint), new AzureKeyCredential(apiKey));
IChatClient chatClient = azureClient.GetChatClient(chatModel).AsIChatClient();
IEmbeddingGenerator<string, Embedding<float>> embeddingGenerator =
  azureClient.GetEmbeddingClient(embeddingModel).AsIEmbeddingGenerator();
```

This keeps the same model setup as Step 2, then adds the MEDI and storage
packages needed for a more realistic ingestion path.

### 3.3 Compose the MEDI ingestion pipeline

Add this pipeline setup:

```csharp
IngestionDocumentReader reader = new MarkdownReader();

IngestionChunkerOptions chunkerOptions = new(TiktokenTokenizer.CreateForModel(chatModel))
{
  MaxTokensPerChunk = 1200,
  OverlapTokens = 150
};

IngestionChunker<string> chunker =
  new SemanticSimilarityChunker(embeddingGenerator, chunkerOptions);

using SqliteVectorStore vectorStore = new(
  "Data Source=vectors.db;Pooling=false",
  new()
  {
    EmbeddingGenerator = embeddingGenerator
  });

using VectorStoreWriter<string> writer = new(
  vectorStore,
  dimensionCount: 1536,
  new VectorStoreWriterOptions { CollectionName = "product-docs" });

using IngestionPipeline<string> pipeline =
  new(reader, chunker, writer, loggerFactory: loggerFactory);
```

This replaces your hand-written chunking and in-memory list with reusable
components for reading, splitting, and storing content.

### 3.4 Run ingestion over sample docs

Add the ingestion loop:

```csharp
bool ingestedAnything = false;

await foreach (IngestionResult result in pipeline.ProcessAsync(
  new DirectoryInfo("./sample-docs"),
  searchPattern: "*.md"))
{
  Console.WriteLine($"Completed processing '{result.DocumentId}'. Succeeded: '{result.Succeeded}'.");

  if (result.Succeeded)
  {
    ingestedAnything = true;
  }
  else
  {
    Console.WriteLine($"  {result.Exception?.Message}");
  }
}

if (!ingestedAnything)
{
  Console.WriteLine("No documents were ingested, so there is nothing to search. Check the errors above.");
  return;
}
```

Each markdown file is read, split into smaller pieces, prepared for search, and
written to `vectors.db`.

Ingestion can fail on a source file the reader can't parse or an unreachable
embedding endpoint, and `ProcessAsync` reports that through `Succeeded` instead
of throwing. The guard prints the underlying error and stops. Without it, the
next step throws `InvalidOperationException: The collection has not been
initialized yet` and the real cause is buried.

### 3.5 Keep grounded retrieval and streaming chat

Add retrieval from the vector store and the chat loop:

```csharp
VectorStoreCollection<object, Dictionary<string, object?>> collection = writer.VectorStoreCollection;

var history = new List<ChatMessage>
{
  new(ChatRole.System, "You are a product support assistant for Contoso TrailBlazer 3000 boots.")
};

Console.WriteLine("MEDI-based RAG app ready. Type a question (or 'exit' to quit).");
Console.WriteLine();

while (true)
{
  Console.Write("You: ");
  string? input = Console.ReadLine();

  if (string.IsNullOrWhiteSpace(input) ||
    input.Equals("exit", StringComparison.OrdinalIgnoreCase))
  {
    break;
  }

  var contexts = new List<string>();

  await foreach (VectorSearchResult<Dictionary<string, object?>> result in
    collection.SearchAsync(input, top: 3))
  {
    if (result.Record.TryGetValue("content", out var content) && content is string text)
    {
      contexts.Add(text);
    }
  }

  string context = string.Join("\n\n---\n\n", contexts);
  var systemPrompt = new ChatMessage(ChatRole.System,
    "Answer using ONLY the context below. If the answer is not in context, say you don't know.\n\n" +
    $"Context:\n{context}");

  var messages = new List<ChatMessage> { systemPrompt };
  messages.AddRange(history);
  messages.Add(new ChatMessage(ChatRole.User, input));

  Console.Write("Assistant: ");
  var answer = new System.Text.StringBuilder();

  await foreach (ChatResponseUpdate update in chatClient.GetStreamingResponseAsync(messages))
  {
    Console.Write(update.Text);
    answer.Append(update.Text);
  }

  Console.WriteLine();
  Console.WriteLine();

  history.Add(new ChatMessage(ChatRole.User, input));
  history.Add(new ChatMessage(ChatRole.Assistant, answer.ToString()));
}

Console.WriteLine("Goodbye!");
```

This preserves the same answer flow as Step 2, but the search results now come
from a real vector store instead of an in-memory list.

### Checkpoint B: Complete MEDI implementation

This is the final recommended implementation for Part 3. After typing each
section, compare your MEDI-based `Program.cs` with the MEDI reference:

- [checkpoints/medi-program.cs](checkpoints/medi-program.cs)

Unlike `RagChatApp/Program.cs`, this checkpoint includes the MEDI ingestion
pipeline and SQLite-backed vector store.

## Step 4: See the difference

Run it and ask something only the document knows:

```bash
dotnet run
```

In Visual Studio 2026, press **Ctrl+F5**.

```text
You: How do I dry the boots?
Assistant: Air-dry them away from direct heat. Never place them on a radiator,
as that damages the waterproof membrane.

You: What is the warranty?
Assistant: A 2-year limited warranty covering manufacturing defects...

You: Who won the 2022 World Cup?
Assistant: I don't know. That isn't in the provided context.
```

The last answer is the point: the assistant now answers from your document and
declines when the answer is not there.

## What's next

Step 3 already persists your knowledge base to `vectors.db`, so it survives a
restart - but everything still runs in one console app, ingestion happens on
startup, and there is no UI. In **Part 4** you'll scaffold the **aichatweb
template** and see the same ideas assembled as a web application, with a
server-based vector store (Qdrant), a background ingestion service, and citation
rendering, using the same `IChatClient` and `IEmbeddingGenerator` abstractions
you just used by hand.

**Continue to** → [Part 4: AI Web Chat Template](../Part%2004%20-%20AI%20Web%20Chat%20Template/README.md)

---

Adapted with permission from [Steve Sanderson's dotnet-ai-workshop](https://github.com/SteveSandersonMS/dotnet-ai-workshop) (chapters 2, 3, and 6).

---

📖 **Return to**: [Workshop Overview](../README.md) | 🔄 **Previous**: [Part 2: Build Chat App](../Part%2002%20-%20Build%20Chat%20App/README.md) | ➡️ **Next**: [Part 4: AI Web Chat Template](../Part%2004%20-%20AI%20Web%20Chat%20Template/README.md)
