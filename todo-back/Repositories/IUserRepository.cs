using System.Threading.Tasks;
using TodoApp.Models;

namespace TodoApp.Repositories;

public interface IUserRepository
{
    Task<User?> GetByIdAsync(int id);
    Task<User?> GetByLoginAsync(string login);
    Task AddAsync(User user);
    Task<bool> SaveChangesAsync();
}
