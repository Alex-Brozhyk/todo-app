using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using TodoApp.DTOs;
using TodoApp.Services;

namespace TodoApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        var user = await _authService.RegisterAsync(dto.Login, dto.Password);

        if (user == null)
        {
            return BadRequest("Логін уже зайнятий");
        }

        return Ok(new { id = user.Id, login = user.Login });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        var token = await _authService.LoginAsync(dto.Login, dto.Password);

        if (token == null)
        {
            return Unauthorized("Невірний логін або пароль");
        }

        return Ok(new { token });
    }
}
