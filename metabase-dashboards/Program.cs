using Hangfire;
using Hangfire.PostgreSql;
using MetabaseApi.Models.Etl;
using MetabaseApi.Services;
using MetabaseApi.Services.Etl;
using MetabaseApi.Services.Interfaces;
using Npgsql;
using RabbitMQ.Client;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);

// Metabase embed service
builder.Services.AddSingleton<IMetabaseEmbedService, MetabaseEmbedService>();

// ETL settings
var etlSettings = builder.Configuration.GetSection("Etl").Get<EtlSettings>() ?? new EtlSettings();

// Merge code-defined source queries with connection strings from appsettings
// appsettings DatabaseSources has only ConnectionString (no Name) — Name comes from EtlSourceDefinitions
var sourceNames = EtlSourceDefinitions.SourceQueries.Keys.ToList();
for (var i = 0; i < sourceNames.Count; i++)
{
    var name = sourceNames[i];
    var query = EtlSourceDefinitions.SourceQueries[name];

    if (i < etlSettings.DatabaseSources.Count)
    {
        var source = etlSettings.DatabaseSources[i];
        if (string.IsNullOrEmpty(source.Name))
            source.Name = name;
        if (string.IsNullOrEmpty(source.Query))
            source.Query = query;
    }
    else
    {
        // Resolve from SourceDatabase mapping
        var connStr = string.Empty;
        if (EtlSourceDefinitions.SourceDatabase.TryGetValue(name, out var dbName))
        {
            // Find any existing source with same database
            var match = etlSettings.DatabaseSources.FirstOrDefault(s =>
                s.ConnectionString.Contains($"Database={dbName};", StringComparison.OrdinalIgnoreCase));
            if (match != null)
                connStr = match.ConnectionString;
        }

        if (!string.IsNullOrEmpty(connStr))
            etlSettings.DatabaseSources.Add(new DatabaseSource { Name = name, ConnectionString = connStr, Query = query });
    }
}

builder.Services.AddSingleton(etlSettings);

// ETL services
builder.Services.AddSingleton<DataExtractorService>();
builder.Services.AddSingleton<DataTransformerService>();
builder.Services.AddSingleton<DataLoaderService>();
builder.Services.AddSingleton<AnalyticsDbInitializer>();
builder.Services.AddSingleton<IEtlOrchestrator, EtlOrchestrator>();

// Hangfire uses softclinic_analytics DB under its own "hangfire" schema — no separate DB needed.
// EnsureDatabaseAsync auto-creates softclinic_analytics on first run (on-prem deployments).
var analyticsConnStr = etlSettings.AnalyticsConnectionString;
if (!string.IsNullOrEmpty(analyticsConnStr))
{
    await EnsureDatabaseAsync(analyticsConnStr);

    builder.Services.AddHangfire(config => config
        .SetDataCompatibilityLevel(CompatibilityLevel.Version_180)
        .UseSimpleAssemblyNameTypeSerializer()
        .UseRecommendedSerializerSettings()
        .UsePostgreSqlStorage(c => c.UseNpgsqlConnection(analyticsConnStr),
            new PostgreSqlStorageOptions { SchemaName = "hangfire" }));
    builder.Services.AddHangfireServer();
}

// Redis
var redisSection = builder.Configuration.GetSection("Redis");
var redisEndpoint = $"{redisSection["Host"] ?? "localhost"}:{redisSection["Port"] ?? "6379"}";
try
{
    builder.Services.AddSingleton<IConnectionMultiplexer>(
        ConnectionMultiplexer.Connect(redisEndpoint));
}
catch (Exception ex)
{
    Console.WriteLine($"[WARNING] Redis connection failed ({redisEndpoint}): {ex.Message}");
}

// Rds — DB creation using connection info from config (same pattern as other GenX services)
var rdsHost = builder.Configuration["Rds:Host"];
var rdsDatabase = builder.Configuration["Rds:Database"];
var rdsUserName = builder.Configuration["Rds:UserName"];
var rdsPassword = builder.Configuration["Rds:Password"];
var rdsDbScriptExecute = builder.Configuration["Rds:DbScriptExecute"];

if (rdsDbScriptExecute == "True" && !string.IsNullOrEmpty(rdsHost) && !string.IsNullOrEmpty(rdsDatabase))
{
    try
    {
        var rdsConnStr = $"Host={rdsHost};Port=5432;Database={rdsDatabase};Username={rdsUserName};Password={rdsPassword}";
        await EnsureDatabaseAsync(rdsConnStr);
        Console.WriteLine($"[RDS] Database '{rdsDatabase}' ensured on '{rdsHost}'.");
    }
    catch (Exception ex)
    {
        Console.WriteLine($"[WARNING] RDS DbCreate failed (non-blocking): {ex.Message}");
    }
}

// RabbitMQ
var rabbitSection = builder.Configuration.GetSection("RabbitMq");
var queueTime = long.TryParse(rabbitSection["QueueTime"], out var ttl) ? ttl : 86400000;
try
{
    var rabbitFactory = new ConnectionFactory
    {
        HostName = rabbitSection["QueueHost"] ?? "localhost",
        Port     = int.TryParse(rabbitSection["QueuePort"], out var rabbitPort) ? rabbitPort : 5672,
        UserName = rabbitSection["QueueUserName"] ?? "guest",
        Password = rabbitSection["QueuePassword"] ?? "guest"
    };
    builder.Services.AddSingleton<IConnection>(_ => rabbitFactory.CreateConnection());
    builder.Services.AddSingleton(new MetabaseApi.Services.RabbitMqOptions
    {
        InputQueueName = rabbitSection["InputQueueName"] ?? "metabase-dashboards-api-input",
        ErrorQueueName = rabbitSection["ErrorQueueName"] ?? "metabase-dashboards-api-error",
        QueueTime = queueTime
    });
}
catch (Exception ex)
{
    Console.WriteLine($"[WARNING] RabbitMQ connection failed: {ex.Message}");
}

builder.Services.AddSingleton<MetabaseApi.Services.RabbitMqPublisher>();

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var allowedOrigins = builder.Configuration.GetSection("AllowedOrigins").Get<string[]>() ?? [];

builder.Services.AddCors(options =>
{
    options.AddPolicy("AngularLocal", policy =>
    {
        if (allowedOrigins.Length > 0)
            policy.WithOrigins(allowedOrigins)
                  .AllowAnyHeader()
                  .AllowAnyMethod();
        else
            policy.AllowAnyOrigin()
                  .AllowAnyHeader()
                  .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors("AngularLocal");

app.UseSwagger();
app.UseSwaggerUI();
app.UseAuthorization();

if (!string.IsNullOrEmpty(analyticsConnStr))
{
    app.UseHangfireDashboard("/hangfire");

    RecurringJob.AddOrUpdate<IEtlOrchestrator>(
        "etl-full-sync",
        orchestrator => orchestrator.RunFullSyncAsync(),
        $"*/{etlSettings.SyncIntervalMinutes} * * * *");
}

// Initialize analytics DB tables on startup
var dbInitializer = app.Services.GetRequiredService<AnalyticsDbInitializer>();
await dbInitializer.InitializeAsync();

// Trigger first ETL sync on startup
var orchestrator = app.Services.GetRequiredService<IEtlOrchestrator>();
_ = Task.Run(() => orchestrator.RunFullSyncAsync());

app.MapControllers();

app.Run();

static async Task EnsureDatabaseAsync(string connectionString)
{
    var csb = new NpgsqlConnectionStringBuilder(connectionString);
    var dbName = csb.Database;
    if (string.IsNullOrEmpty(dbName)) return;

    csb.Database = "postgres";
    await using var conn = new NpgsqlConnection(csb.ToString());
    await conn.OpenAsync();

    await using var checkCmd = new NpgsqlCommand("SELECT 1 FROM pg_database WHERE datname = $1", conn);
    checkCmd.Parameters.Add(new NpgsqlParameter { Value = dbName });
    var exists = await checkCmd.ExecuteScalarAsync();

    if (exists == null)
    {
        // DB name is safe: derived from appsettings, not user input
        var safeName = new string(dbName.Where(c => char.IsLetterOrDigit(c) || c == '_').ToArray());
        await using var createCmd = new NpgsqlCommand($"CREATE DATABASE \"{safeName}\"", conn);
        await createCmd.ExecuteNonQueryAsync();
    }
}
