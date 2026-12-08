using StackExchange.Redis;

namespace api;

public static class RedisConfiguration
{
    // hosting platforms (Upstash, Render, Railway, ...) give Redis as a URL: rediss://default:password@host:6379
    // (rediss = TLS). StackExchange.Redis only understands "host:port,password=...,ssl=true", so the URL is converted.
    // a bad URL stops the app at startup with ArgumentException; the message never contains the URL (it has the password)
    public static ConfigurationOptions FromUrl(string url)
    {
        if (!Uri.TryCreate(url, UriKind.Absolute, out Uri? uri))
        {
            throw new ArgumentException("REDIS_URL is not a valid URL");
        }
        if (uri.Scheme != "redis" && uri.Scheme != "rediss")
        {
            throw new ArgumentException($"REDIS_URL must start with redis:// or rediss://, not {uri.Scheme}://");
        }
        string host = uri.DnsSafeHost;
        if (host == "") throw new ArgumentException("REDIS_URL has no host");
        if (uri.Query != "") throw new ArgumentException("REDIS_URL parameters (?...) are not supported");
        bool tls = uri.Scheme == "rediss";
        // Upstash only accepts TLS connections
        if (!tls && host.EndsWith(".upstash.io", StringComparison.OrdinalIgnoreCase))
        {
            throw new ArgumentException("An Upstash REDIS_URL must use rediss:// (TLS)");
        }

        var options = new ConfigurationOptions
        {
            EndPoints = { { host, uri.Port > 0 ? uri.Port : 6379 } },
            Ssl = tls
        };
        if (tls) options.SslHost = host;

        // redis://password@host (old style, no user) or redis://user:password@host
        if (uri.UserInfo != "")
        {
            string[] user_info = uri.UserInfo.Split(':', 2);
            if (user_info.Length == 1)
            {
                options.Password = Uri.UnescapeDataString(user_info[0]);
            }
            else
            {
                string user = Uri.UnescapeDataString(user_info[0]);
                options.User = user == "" ? null : user;
                options.Password = Uri.UnescapeDataString(user_info[1]);
            }
        }

        // optional database number: redis://host:6379/2
        string path = uri.AbsolutePath.Trim('/');
        if (path != "")
        {
            if (!int.TryParse(path, out int database) || database < 0)
                throw new ArgumentException("REDIS_URL path must be a database number, e.g. /0");
            options.DefaultDatabase = database;
        }
        return options;
    }
}
