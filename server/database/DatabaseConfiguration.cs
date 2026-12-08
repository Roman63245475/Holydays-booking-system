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
    // Npgsql only understands "Host=...;Username=..." strings, so the URL is converted.
    // a bad URL stops the app at startup with ArgumentException; the message never contains the URL (it has the password)
    public static string FromUrl(string url)
    {
        if (!Uri.TryCreate(url, UriKind.Absolute, out Uri? uri))
        {
            throw new ArgumentException("DATABASE_URL is not a valid URL");
        }
        if (uri.Scheme != "postgresql" && uri.Scheme != "postgres")
        {
            throw new ArgumentException($"DATABASE_URL must start with postgresql:// or postgres://, not {uri.Scheme}://");
        }
        string database = Uri.UnescapeDataString(uri.AbsolutePath.TrimStart('/'));
        string[] user_info = uri.UserInfo.Split(':', 2);
        string username = Uri.UnescapeDataString(user_info[0]);
        if (uri.DnsSafeHost == "") throw new ArgumentException("DATABASE_URL has no host");
        if (username == "") throw new ArgumentException("DATABASE_URL has no username");
        if (database == "" || database.Contains('/')) throw new ArgumentException("DATABASE_URL must name exactly one database");

        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = uri.DnsSafeHost,
            Port = uri.Port > 0 ? uri.Port : 5432,
            Database = database,
            Username = username,
            Password = user_info.Length > 1 ? Uri.UnescapeDataString(user_info[1]) : null
        };
        bool sslmode_given = false;
        foreach (string parameter in uri.Query.TrimStart('?').Split('&', StringSplitOptions.RemoveEmptyEntries))
        {
            string[] pair = parameter.Split('=', 2);
            string name = Uri.UnescapeDataString(pair[0]);
            string value = pair.Length > 1 ? Uri.UnescapeDataString(pair[1]) : "";
            switch (name)
            {
                case "sslmode":
                    builder.SslMode = ParseOption<SslMode>(name, value);
                    sslmode_given = true;
                    break;
                case "channel_binding":
                    builder.ChannelBinding = ParseOption<ChannelBinding>(name, value);
                    break;
                case "connect_timeout":
                    if (!int.TryParse(value, out int seconds) || seconds <= 0)
                        throw new ArgumentException("DATABASE_URL parameter connect_timeout must be a positive number of seconds");
                    builder.Timeout = seconds;
                    break;
                case "application_name":
                    builder.ApplicationName = value;
                    break;
                default:
                    // refused instead of ignored: a silently dropped parameter would give a different connection than asked
                    throw new ArgumentException($"DATABASE_URL parameter '{name}' is not supported");
            }
        }

        // Neon only accepts encrypted connections: a missing sslmode means require, a weaker one is refused
        if (uri.Host.EndsWith(".neon.tech", StringComparison.OrdinalIgnoreCase))
        {
            if (!sslmode_given)
            {
                builder.SslMode = SslMode.Require;
            }
            else if (builder.SslMode is not (SslMode.Require or SslMode.VerifyCA or SslMode.VerifyFull))
            {
                throw new ArgumentException("A Neon DATABASE_URL must use sslmode=require, verify-ca or verify-full");
            }
        }
        return builder.ConnectionString;
    }

    // "verify-full" -> SslMode.VerifyFull; numbers ("1") and unknown words are refused
    private static T ParseOption<T>(string name, string value) where T : struct, Enum
    {
        string wanted = value.Replace("-", "");
        foreach (T option in Enum.GetValues<T>())
        {
            if (string.Equals(option.ToString(), wanted, StringComparison.OrdinalIgnoreCase))
            {
                return option;
            }
        }
        throw new ArgumentException($"DATABASE_URL parameter {name} has an unsupported value '{value}'");
    }
}
