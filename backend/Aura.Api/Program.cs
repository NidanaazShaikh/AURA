
using Aura.Api.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddControllers();

// Configure MySQL database
var connectionString = builder.Configuration
    .GetConnectionString("AuraDatabase");

builder.Services.AddDbContext<AuraDbContext>(options =>
    options.UseMySQL(connectionString!));

// Configure CORS for the AURA React frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AURAFrontend", policy =>
    {
        policy
            .WithOrigins(
                "http://localhost:5173",
                "https://nidanaazshaikh.github.io"
            )
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

// OpenAPI
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure HTTP pipeline
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Allow React frontend to communicate with backend
app.UseCors("AURAFrontend");

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

// Database connection test
app.MapGet("/api/database-check", async (AuraDbContext db) =>
{
    try
    {
        await db.Database.OpenConnectionAsync();
        await db.Database.CloseConnectionAsync();

        return Results.Ok(new
        {
            database = "Connected"
        });
    }
    catch (Exception ex)
    {
        return Results.Problem(
            title: "MySQL Connection Failed",
            detail: $"{ex.GetType().Name}: {ex.Message}"
        );
    }
});

app.Run();
