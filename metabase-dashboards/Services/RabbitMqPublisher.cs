using System.Text;
using System.Text.Json;
using RabbitMQ.Client;

namespace MetabaseApi.Services
{
    public class RabbitMqOptions
    {
        public string InputQueueName { get; set; } = "metabase-dashboards-api-input";
        public string ErrorQueueName { get; set; } = "metabase-dashboards-api-error";
        public long QueueTime { get; set; } = 86400000;
    }

    public class RabbitMqPublisher
    {
        private readonly IConnection? _connection;
        private readonly RabbitMqOptions _options;

        public RabbitMqPublisher(IServiceProvider serviceProvider)
        {
            _connection = serviceProvider.GetService<IConnection>();
            _options = serviceProvider.GetService<RabbitMqOptions>() ?? new RabbitMqOptions();
        }

        public void Publish(string eventName, object payload)
        {
            if (_connection == null)
            {
                Console.WriteLine($"[RabbitMQ] Skipped publish '{eventName}' — no connection.");
                return;
            }

            try
            {
                using var channel = _connection.CreateModel();

                var queueArgs = new Dictionary<string, object>
                {
                    { "x-message-ttl", _options.QueueTime }
                };

                channel.QueueDeclare(_options.InputQueueName, durable: true, exclusive: false, autoDelete: false, arguments: queueArgs);
                channel.QueueDeclare(_options.ErrorQueueName, durable: true, exclusive: false, autoDelete: false, arguments: null);

                var message = JsonSerializer.Serialize(new
                {
                    @event    = eventName,
                    timestamp = DateTime.UtcNow,
                    data      = payload
                });

                var body  = Encoding.UTF8.GetBytes(message);
                var props = channel.CreateBasicProperties();
                props.Persistent    = true;
                props.ContentType   = "application/json";
                props.Type          = eventName;
                props.Timestamp     = new AmqpTimestamp(DateTimeOffset.UtcNow.ToUnixTimeSeconds());

                channel.BasicPublish(exchange: "", routingKey: _options.InputQueueName, basicProperties: props, body: body);
                Console.WriteLine($"[RabbitMQ] Published: {eventName} → {_options.InputQueueName}");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[RabbitMQ] Publish failed for '{eventName}': {ex.Message}");
            }
        }
    }
}
