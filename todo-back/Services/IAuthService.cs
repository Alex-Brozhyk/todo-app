using System.Threading.Tasks;
using TodoApp.Models;

namespace TodoApp.Services;

public interface IAuthService
{
    Task<User?> RegisterAsync(string login, string password);
    Task<string?> LoginAsync(string login, string password);
}
