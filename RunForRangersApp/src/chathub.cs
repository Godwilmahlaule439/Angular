using Microsoft.AspNetCore.SignalR;
using RunForRangersAPI.Models;
using RunForRangersAPI.Models.User_Management_Models;
using RunForRangersAPI.Models.Notification_Management_Models;

namespace RunForRangersAPI.Hubs
{
    public class ChatHub : Hub
    {
        private readonly RunForRangersDBContext _context;

        // Online admin tracking
        private static readonly Dictionary<int, HashSet<string>> onlineAdmins = new();
        private static readonly object onlineAdminsLock = new();

        public ChatHub(RunForRangersDBContext context)
        {
            _context = context;
        }

        // Called when admin connects
        public override async Task OnConnectedAsync()
        {
            var httpContext = Context.GetHttpContext();
            if (httpContext.Request.Query.TryGetValue("userId", out var userIdString) &&
                int.TryParse(userIdString, out var userId))
            {
                var user = await _context.Users.FindAsync(userId);
                if (user != null && (user.RoleId == 3 || user.RoleId == 4))
                {
                    lock (onlineAdminsLock)
                    {
                        if (!onlineAdmins.ContainsKey(userId))
                            onlineAdmins[userId] = new HashSet<string>();

                        onlineAdmins[userId].Add(Context.ConnectionId);
                    }

                    await Clients.All.SendAsync("AdminOnline", userId, $"{user.FirstName} {user.Surname}");
                }
            }

            await base.OnConnectedAsync();
        }

        // Called when admin disconnects
        public override async Task OnDisconnectedAsync(Exception exception)
        {
            int removedUserId = 0;

            lock (onlineAdminsLock)
            {
                var kv = onlineAdmins.FirstOrDefault(x => x.Value.Contains(Context.ConnectionId));
                if (!kv.Equals(default(KeyValuePair<int, HashSet<string>>)))
                {
                    removedUserId = kv.Key;
                    kv.Value.Remove(Context.ConnectionId);

                    if (kv.Value.Count == 0)
                        onlineAdmins.Remove(kv.Key);
                }
            }

            if (removedUserId != 0)
            {
                await Clients.All.SendAsync("AdminOffline", removedUserId);
            }

            await base.OnDisconnectedAsync(exception);
        }

        // Send message
        public async Task SendMessage(int senderId, int receiverId, string content)
        {
            var sender = await _context.Users.FindAsync(senderId);
            var receiver = await _context.Users.FindAsync(receiverId);

            if (sender == null || receiver == null)
                return;

            if (!((sender.RoleId == 3 || sender.RoleId == 4) && (receiver.RoleId == 3 || receiver.RoleId == 4)))
                return;

            var msg = new Message
            {
                SenderId = senderId,
                ReceiverId = receiverId,
                Content = content,
                SentAt = DateTime.UtcNow
            };

            await _context.Messages.AddAsync(msg);
            await _context.SaveChangesAsync();

            List<string> receiverConnections = null;
            lock (onlineAdminsLock)
            {
                if (onlineAdmins.TryGetValue(receiverId, out var set))
                    receiverConnections = set.ToList();
            }

            if (receiverConnections != null)
            {
                foreach (var conn in receiverConnections)
                {
                    await Clients.Client(conn).SendAsync("ReceiveMessage", new
                    {
                        msg.Id,
                        msg.SenderId,
                        SenderName = $"{sender.FirstName} {sender.Surname}",
                        msg.ReceiverId,
                        msg.Content,
                        msg.SentAt
                    });
                }
            }
        }

        // Return list of online admins
        public Task<List<object>> GetOnlineAdmins()
        {
            List<int> ids;
            lock (onlineAdminsLock)
            {
                ids = onlineAdmins.Keys.ToList();
            }

            var online = _context.Users
                .Where(u => ids.Contains(u.UserId) && (u.RoleId == 3 || u.RoleId == 4))
                .Select(u => new { u.UserId, Name = u.FirstName + " " + u.Surname })
                .ToList<object>();

            return Task.FromResult(online);
        }
    }
}
