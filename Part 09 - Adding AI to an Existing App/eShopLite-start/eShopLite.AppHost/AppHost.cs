var builder = DistributedApplication.CreateBuilder(args);

var products = builder.AddDotnetProject("products", "../Products/Products.csproj");

builder.AddDotnetProject("store", "../Store/Store.csproj")
    .WithReference(products)
    .WaitFor(products)
    .WithExternalHttpEndpoints();

builder.Build().Run();
