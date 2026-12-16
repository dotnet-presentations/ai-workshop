# Part 6 (Optional / bonus): Enhanced MCP Server with Business Tools

> **⏱️ Estimated Time:** 45-60 minutes
>
> **Prerequisites**: Complete [Part 5: MCP Server Basics](../Part%2005%20-%20MCP%20Server%20Basics/README.md) to understand MCP fundamentals before building business tools.

## Overview

Building on the MCP fundamentals from Part 5, you'll now create a sophisticated MCP server that connects AI agents to **business systems and data**. This part demonstrates how MCP can bridge AI assistants with real-world business scenarios like order management, inventory tracking, and customer service.

## Learning Objectives

By the end of this part, you will:

- ✅ Understand how MCP enables AI access to business systems
- ✅ Implement realistic business tools with ContosoOrders data
- ✅ Handle complex data structures and business logic in MCP tools
- ✅ Test business scenarios with GitHub Copilot
- ✅ Apply security and validation principles for business data

## Business Context: ContosoOrders System

**ContosoOrders** is a simulated outdoor gear e-commerce system that manages:

- 📦 **Order Management**: Track orders, statuses, and delivery information
- 👥 **Customer Data**: Customer profiles, order history, and preferences  
- 📊 **Inventory System**: Product availability, pricing, and categorization
- 🚚 **Shipping Integration**: Tracking numbers and delivery status

### Why Business MCP Tools Matter

Traditional AI assistants can only work with their training data, but with MCP business tools, they can:

- **Access live business data** instead of outdated information
- **Perform real-time operations** like order lookups and inventory checks
- **Integrate with existing systems** without requiring API knowledge
- **Provide contextual business insights** based on current data

## Step 1: Explore the Enhanced MCP Server

Navigate to `Part 06 - Enhanced MCP Server` and examine the `ContosoOrdersMcpServer` project:

Use the .NET 11 SDK selected by the repository's `global.json`. This snapshot
targets `net11.0` and uses `Microsoft.Extensions.Hosting` 11.0.1 and
`ModelContextProtocol` 2.4.1, the same versions as Part 5.

```text
ContosoOrdersMcpServer/
├── Program.cs                       # MCP server with business tools
├── Tools/
│   └── ContosoOrdersTools.cs       # Business data access tools
├── .mcp/
│   └── server.json                 # Business server metadata
└── ContosoOrdersMcpServer.csproj   # Project with business dependencies
```

## Step 2: Understanding Business MCP Tools

Open `ContosoOrdersMcpServer/Tools/ContosoOrdersTools.cs` and examine the four business tools:

### Tool 1: Order Details Lookup

```csharp
[McpServerTool(UseStructuredContent = true)]
[Description("Retrieves order information from the Contoso business system.")]
public OrderLookupResult GetOrderDetails(
    [Description("The order ID to look up")] string orderId)
```

**Business Value**: Customer service agents can instantly access complete order information including shipping addresses, tracking numbers, and order status.

### Tool 2: Customer Order Search  

```csharp
[McpServerTool(UseStructuredContent = true)]
[Description("Searches for orders by customer name.")]
public CustomerOrderSearchResult SearchOrdersByCustomer(
    [Description("Customer name to search for")] string customerName)
```

**Business Value**: Support teams can quickly find all orders for a customer to resolve issues or provide order history.

### Tool 3: Product Order Search

```csharp
[McpServerTool(UseStructuredContent = true)]
[Description("Searches order history for orders containing a product.")]
public ProductOrderSearchResult SearchOrdersByProduct(
    [Description("Product name to search for in order items")] string productName)
```

**Business Value**: Managers can find orders containing a product without
already knowing the customer or order ID.

### Tool 4: Product Inventory Status

```csharp
[McpServerTool(UseStructuredContent = true)]
[Description("Gets inventory status for a specific product.")]
public ProductInventoryResult GetProductInventory(
    [Description("Product name or SKU to check inventory for")] string productName)
```

**Business Value**: Sales teams can check real-time inventory before making commitments to customers.

## Step 3: Examine Business Data Structures

The ContosoOrders tools return typed business records. Setting
`UseStructuredContent = true` makes the SDK publish an output schema for each
tool and return its result as MCP structured content.

### Order Data Example

```json
{
  "found": true,
  "orderId": "12345",
  "order": {
    "customer": "John Doe",
    "total": "$150.00",
    "status": "Shipped",
    "items": ["Camping Tent", "Sleeping Bag"],
    "shippingAddress": "123 Adventure Lane, Outdoor City, OC 12345",
    "orderDate": "2025-07-25",
    "trackingNumber": "1Z999AA1012345675"
  }
}
```

### Customer Orders Example  

```json
{
  "found": true,
  "customer": "John Doe",
  "orders": [
    {
      "orderId": "12345",
      "total": "$150.00",
      "status": "Shipped",
      "date": "2025-07-25"
    }
  ]
}
```

### Product Orders Example

```json
{
  "found": true,
  "product": "Camping Tent",
  "orders": [
    {
      "orderId": "12345",
      "customer": "John Doe",
      "total": "$150.00",
      "status": "Shipped",
      "date": "2025-07-25",
      "matchingItems": ["Camping Tent"]
    }
  ]
}
```

### Inventory Data Example

```json
{
  "found": true,
  "product": "Camping Tent",
  "details": {
    "sku": "CT-001",
    "inStock": 15,
    "price": "$89.99",
    "category": "Shelter"
  }
}
```

## Step 4: Build and Configure the Business MCP Server

1. **Build the ContosoOrders server**:

   ```powershell
   cd "Part 06 - Enhanced MCP Server\ContosoOrdersMcpServer"
   dotnet build
   ```

2. **Update your MCP configuration** to include both servers.

   **For VS Code** - Update `.vscode/mcp.json` to run both weather and business servers:

   ```json
   {
     "servers": {
       "MyMcpServer": {
         "type": "stdio",
         "command": "dotnet",
         "args": [
           "run",
           "--project", 
           "Part 05 - MCP Server Basics/MyMcpServer"
         ]
       },
       "ContosoOrdersMcpServer": {
         "type": "stdio",
         "command": "dotnet",
         "args": [
           "run",
           "--project",
           "Part 06 - Enhanced MCP Server/ContosoOrdersMcpServer"
         ]
       }
     }
   }
   ```

   **For Visual Studio 2026** - Update `.mcp.json` in your solution directory:

   ```json
   {
     "servers": {
       "MyMcpServer": {
         "type": "stdio",
         "command": "dotnet",
         "args": [
           "run",
           "--project",
           "../../Part 05 - MCP Server Basics/MyMcpServer"
         ]
       },
       "ContosoOrdersMcpServer": {
         "type": "stdio",
         "command": "dotnet",
         "args": [
           "run",
           "--project",
           "../../Part 06 - Enhanced MCP Server/ContosoOrdersMcpServer"
         ]
       }
     }
   }
   ```

3. **Restart your IDE** (VS Code or Visual Studio 2026) to load the new business server configuration.

## Step 5: Test Business Scenarios with GitHub Copilot

Now test realistic business scenarios that demonstrate the power of MCP business tools.

### Scenario 1: Customer Service Order Lookup

**Customer Call**: "Hi, I'm calling about my order 12345. Can you tell me the status?"

**Ask Copilot**:

```text
A customer is asking about order 12345. Can you look up the details and provide a summary of the order status?
```

**Expected Result**: Copilot will use `GetOrderDetails` and provide comprehensive order information including shipping status and tracking number.

### Scenario 2: Customer Order History

**Customer Request**: "I can't remember all my recent orders. Can you help me find them?"

**Ask Copilot**:

```text
Can you find all orders for customer "Jane Smith" and summarize her recent order activity?
```

**Expected Result**: Copilot will use `SearchOrdersByCustomer` to find and summarize all orders for that customer.

### Scenario 3: Inventory Management

**Sales Question**: "A customer wants to buy hiking boots. Do we have them in stock?"

**Ask Copilot**:

```text
Check our inventory for hiking boots. Do we have them available and what's the current price?
```

**Expected Result**: Copilot will use `GetProductInventory` to provide real-time stock levels and pricing.

### Scenario 4: Complex Business Analysis

**Manager Request**: "I need a summary of our camping gear inventory and any recent orders for those products."

**Ask Copilot**:

```text
Check inventory for camping tents and sleeping bags, then find any recent orders that included these items. Provide a business summary.
```

**Expected Result**: Copilot will use `GetProductInventory` and
`SearchOrdersByProduct` for each product, then summarize stock levels, pricing,
and the matching orders.

## Step 6: Understanding Tool Composition

One of MCP's powerful features is **tool composition** - AI agents can use multiple tools together to solve complex problems.

### Example: Customer Issue Resolution

**Complex Scenario**: "Customer John Doe called saying his tent order is late, and he wants to know about our other tents in stock."

**Ask Copilot**:

```text
Help resolve a customer issue: John Doe says his tent order is delayed. Can you:
1. Find his recent orders 
2. Check current tent inventory
3. Suggest next steps for customer service
```

**What Happens**:

1. Copilot calls `SearchOrdersByCustomer` for "John Doe"
2. Copilot calls `SearchOrdersByProduct` for "Camping Tent" to confirm which
   orders included one
3. Copilot calls `GetProductInventory` for "Camping Tent"
4. Copilot analyzes the data and provides actionable recommendations

## Step 7: Security and Validation Considerations

> **📚 Note**: This step provides **educational content** about security best practices. The code examples below demonstrate concepts you should consider when building production MCP servers. **You don't need to modify the ContosoOrdersMcpServer project** - these are examples to learn from for your own future projects.

When building business MCP tools, consider these important aspects:

### Data Validation

```csharp
public OrderLookupResult GetOrderDetails(string orderId)
{
    // Validate input parameters
    if (string.IsNullOrWhiteSpace(orderId))
    throw new ArgumentException("Order ID is required", nameof(orderId));
    
    // Sanitize inputs to prevent injection attacks
    orderId = orderId.Trim();
    
    // Check authorization (in real scenarios)
    // if (!HasPermission(currentUser, orderId))
    //     return "Error: Access denied";
}
```

### Error Handling

```csharp
try 
{
    // Business logic here
  return result;
}
catch (Exception ex)
{
    // Log errors securely (don't expose sensitive data)
  var referenceId = Guid.NewGuid();
  _logger.LogError(ex, "Request failed. Reference ID: {ReferenceId}", referenceId);
  throw new InvalidOperationException($"Unable to process request. Reference ID: {referenceId}");
}
```

### Best Practices for Business Tools

- ✅ **Validate all inputs** before processing
- ✅ **Implement proper error handling** with safe error messages
- ✅ **Log operations** for audit trails
- ✅ **Apply security constraints** based on user roles
- ✅ **Rate limit tool usage** to prevent abuse
- ✅ **Sanitize outputs** to prevent data leakage

## Step 8: Advanced Business Scenarios

> **📚 Note**: This step shows **example patterns** for advanced business scenarios. These code examples demonstrate how you could extend MCP servers beyond the basic ContosoOrdersMcpServer. **You don't need to implement these** - they're provided as inspiration for building your own advanced MCP tools.

### Multi-System Integration

Real business MCP servers often integrate with multiple systems:

```csharp
[McpServerTool(UseStructuredContent = true)]
[Description("Process a return request with inventory and accounting updates.")]
public async Task<ReturnResult> ProcessReturn(string orderId, string reason)
{
    // 1. Look up order details
    var order = await GetOrderFromDatabase(orderId);
    
    // 2. Update inventory levels
    await UpdateInventoryForReturn(order.Items);
    
    // 3. Process refund
    await ProcessRefund(order.Total, order.PaymentMethod);
    
    // 4. Generate return label
    var label = await GenerateReturnLabel(order.ShippingAddress);
    
    return new ReturnResult(Guid.NewGuid(), order.Total, label.TrackingNumber);
}
```

### Configuration-Driven Tools

Make tools flexible with configuration:

```csharp
public class ContosoOrdersTools 
{
    private readonly IConfiguration _config;
    
    public ContosoOrdersTools(IConfiguration config)
    {
        _config = config;
    }
    
    [McpServerTool(UseStructuredContent = true)]
    public async Task<OrderLookupResult> GetOrderDetails(string orderId)
    {
        var connectionString = _config["ContosoDb:ConnectionString"];
        var maxResults = _config.GetValue<int>("Orders:MaxResults", 100);
        
        // Use configuration in tool logic
    }
}
```

## Step 9: Performance and Scalability

> **📚 Note**: This step demonstrates **performance optimization techniques** for production MCP servers. These are **example patterns** showing how to improve scalability - you don't need to add them to ContosoOrdersMcpServer. Use these concepts when building high-performance MCP servers in the future.

### Caching Strategies

```csharp
private static readonly MemoryCache _cache = new MemoryCache(new MemoryCacheOptions());

[McpServerTool(UseStructuredContent = true)]
public async Task<ProductInventoryResult> GetProductInventory(string productName)
{
    var cacheKey = $"inventory_{productName}";
    
    if (_cache.TryGetValue(cacheKey, out ProductInventoryResult? cachedResult) && cachedResult is not null)
        return cachedResult;
    
    // Fetch fresh data
    var result = await FetchInventoryData(productName);
    
    // Cache for 5 minutes
    _cache.Set(cacheKey, result, TimeSpan.FromMinutes(5));
    
    return result;
}
```

### Async Operations

```csharp
[McpServerTool(UseStructuredContent = true)]
public async Task<CustomerOrderSummary> GetCustomerOrderSummary(string customerId)
{
    // Run multiple operations in parallel
    var orderTask = GetCustomerOrders(customerId);
    var profileTask = GetCustomerProfile(customerId);
    var preferencesTask = GetCustomerPreferences(customerId);
    
    await Task.WhenAll(orderTask, profileTask, preferencesTask);
    
    return new CustomerOrderSummary(
      orderTask.Result,
      profileTask.Result,
      preferencesTask.Result);
}
```

## Step 10: Monitoring and Observability

> **📚 Note**: This step presents **monitoring and logging best practices** for production MCP servers. These are **example implementations** to guide your future work - you don't need to add this code to ContosoOrdersMcpServer. Consider these patterns when deploying MCP servers to production environments.

### Tool Usage Logging

```csharp
[McpServerTool(UseStructuredContent = true)]
public async Task<OrderLookupResult> GetOrderDetails(string orderId)
{
    var stopwatch = Stopwatch.StartNew();
    
    try 
    {
        var result = await ProcessOrderLookup(orderId);
        
        // Log successful operation
        _logger.LogInformation("Order lookup completed for {OrderId} in {Duration}ms", 
            orderId, stopwatch.ElapsedMilliseconds);
            
        return result;
    }
    catch (Exception ex)
    {
        _logger.LogError(ex, "Order lookup failed for {OrderId}", orderId);
        throw;
    }
}
```

## Step 11: Testing Business Logic

> **📚 Note**: This step illustrates **unit testing patterns** for MCP tools. These are **example test cases** showing how to validate business logic - you don't need to add tests to ContosoOrdersMcpServer for this workshop. Use these patterns when building production MCP servers that require comprehensive testing.

### Unit Testing MCP Tools

```csharp
[Test]
public void GetOrderDetails_ValidOrder_ReturnsOrderData()
{
    // Arrange
    var tools = new ContosoOrdersTools();
    var orderId = "12345";
    
    // Act
    var result = tools.GetOrderDetails(orderId);
    
    // Assert
    Assert.That(result, Is.Not.Null);
    Assert.That(result.Found, Is.True);
    Assert.That(result.Order?.Customer, Is.EqualTo("John Doe"));
}

[Test] 
public void GetOrderDetails_InvalidOrder_ReturnsNotFound()
{
    // Arrange
    var tools = new ContosoOrdersTools();
    var orderId = "99999";
    
    // Act
    var result = tools.GetOrderDetails(orderId);
    
    // Assert
    Assert.That(result.Found, Is.False);
    Assert.That(result.Order, Is.Null);
    Assert.That(result.Message, Does.Contain("not found"));
}
```

## Key Concepts Learned

### Business Integration Patterns

- **Data Access**: Connecting MCP tools to business databases and APIs
- **Tool Composition**: AI agents using multiple tools to solve complex problems
- **Error Handling**: Graceful failure handling in business scenarios
- **Security**: Implementing proper validation and authorization

### Advanced MCP Features

- **Configuration Management**: Making tools flexible and environment-aware
- **Performance Optimization**: Caching and async operations for scalability
- **Monitoring**: Logging and observability for production systems
- **Testing**: Unit testing business logic in MCP tools

### Business Value

- **Customer Service**: Instant access to order and customer information
- **Sales Support**: Real-time inventory and pricing data
- **Business Analytics**: AI-powered analysis of business data
- **Process Automation**: Streamlining business operations through AI

## Real-World Applications

### Industry Examples

**E-Commerce**: Order management, inventory tracking, customer service automation
**Healthcare**: Patient record lookup, appointment scheduling, lab result queries  
**Finance**: Account balance checks, transaction history, fraud detection
**Manufacturing**: Production status, quality metrics, supply chain tracking
**Education**: Student record management, grade tracking, course scheduling

### Integration Possibilities

- **CRM Systems**: Salesforce, HubSpot, Microsoft Dynamics
- **ERP Systems**: SAP, Oracle, NetSuite
- **Databases**: SQL Server, PostgreSQL, MongoDB
- **APIs**: REST services, GraphQL endpoints, microservices
- **Cloud Services**: Azure, AWS, Google Cloud Platform

## Additional Resources

- 📖 [Official MCP Documentation](https://modelcontextprotocol.io/)
- 🔐 [MCP Specification](https://github.com/modelcontextprotocol/modelcontextprotocol) - Protocol source, including the security sections
- 📊 [Reference MCP Servers](https://github.com/modelcontextprotocol/servers) - Patterns to borrow for your own tools
- 🧪 [MCP Inspector](https://github.com/modelcontextprotocol/inspector) - Test and debug your server interactively

---

## Summary

In Part 6, you applied advanced MCP concepts and built a business-ready MCP server. You now know how to:

- ✅ Design MCP tools that solve real business problems
- ✅ Handle complex business data and operations
- ✅ Implement security and validation for business systems
- ✅ Apply performance optimization and monitoring
- ✅ Test business logic in MCP tools

These patterns can be used to connect AI agents to business systems for automation and operational workflows.

## What's next

You've built a business-focused MCP server. If you're continuing the optional
track, **Part 7** covers the rest of the lifecycle: packaging the server,
publishing it to NuGet with proper metadata, and documenting it for other
developers.

**Optional next** → [Part 7: MCP Publishing](../Part%2007%20-%20MCP%20Publishing/README.md)

---

📖 **Return to**: [Workshop Overview](../README.md) | 🔄 **Previous**: [Part 5: MCP Server Basics](../Part%2005%20-%20MCP%20Server%20Basics/README.md) | ➡️ **Next**: [Part 7: MCP Publishing](../Part%2007%20-%20MCP%20Publishing/README.md)
