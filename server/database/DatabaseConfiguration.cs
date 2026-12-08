using LinqToDB;
using LinqToDB.DataProvider.PostgreSQL;
using LinqToDB.Mapping;
using Npgsql;

namespace database;

public static class DatabaseConfiguration
{
    public static Database Create(string connectionString)
    {
        var mappingSchema = new MappingSchema();

        var builder = new FluentMappingBuilder(mappingSchema);

        UserMapping.Configure(builder);
        LawHolidayMapping.Configure(builder);
        AgreedHolidayMapping.Configure(builder);
        LawHolidaysHistoryMapping.Configure(builder);
        AgreedHolidaysHistoryMapping.Configure(builder);
        HolidayRequestMapping.Configure(builder);
        HolidayCancellationRequestMapping.Configure(builder);
        HolidayTransferRequestMapping.Configure(builder);
        ScheduleMapping.Configure(builder);
        RuleSetMapping.Configure(builder);
        DayOffMapping.Configure(builder);

        builder.Build();

        var options = new DataOptions()
            .UsePostgreSQL(
                connectionString,
                PostgreSQLVersion.AutoDetect)
            .UseMappingSchema(mappingSchema);

        var typedOptions = new DataOptions<Database>(options);

        return new Database(typedOptions);
    }

    // hosting platforms (Neon, Render, Railway, ...) give the database as a URL:
    // postgresql://user:password@host:port/database?sslmode=require&channel_binding=require
    // Npgsql only understands "Host=...;Username=..." strings, so the URL is converted
    public static string FromUrl(string url)
    {
        var uri = new Uri(url);
        string[] user_info = uri.UserInfo.Split(':', 2);
        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.Port > 0 ? uri.Port : 5432,
            Database = Uri.UnescapeDataString(uri.AbsolutePath.TrimStart('/')),
            Username = Uri.UnescapeDataString(user_info[0]),
            Password = user_info.Length > 1 ? Uri.UnescapeDataString(user_info[1]) : null
        };
        foreach (string parameter in uri.Query.TrimStart('?').Split('&', StringSplitOptions.RemoveEmptyEntries))
        {
            string[] pair = parameter.Split('=', 2);
            string value = pair.Length > 1 ? Uri.UnescapeDataString(pair[1]).Replace("-", "") : "";
            switch (pair[0])
            {
                case "sslmode":
                    builder.SslMode = Enum.Parse<SslMode>(value, ignoreCase: true);
                    break;
                case "channel_binding":
                    builder.ChannelBinding = Enum.Parse<ChannelBinding>(value, ignoreCase: true);
                    break;
            }
        }
        return builder.ConnectionString;
    }
}
