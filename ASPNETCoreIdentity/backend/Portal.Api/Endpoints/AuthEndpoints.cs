using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Portal.Api.Models;
using Portal.Api.Models.Dtos;
using Portal.Api.Services;

namespace Portal.Api.Endpoints;

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this WebApplication app)
    {
        app.MapPost("/auth/register", RegisterAsync);
        app.MapPost("/auth/login", LoginAsync);
        app.MapPost("/auth/refresh", RefreshAsync);
        app.MapPost("/auth/logout", LogoutAsync);
        app.MapGet("/profile", GetProfileAsync);
    }

    private static async Task<IResult> RegisterAsync(
        UserManager<AppUser> userManager,
        RegisterDto dto)
    {
        var existingUser = await userManager.FindByEmailAsync(dto.Email);
        if (existingUser is not null)
            return Results.BadRequest(new { message = "El email ya est� registrado." });

        var user = new AppUser
        {
            UserName = dto.Email,
            Email = dto.Email,
            FullName = dto.FullName
        };

        var result = await userManager.CreateAsync(user, dto.Password);
        if (!result.Succeeded)
            return Results.BadRequest(result.Errors);

        // For production, send email confirmation using token provider:
        // var token = await userManager.GenerateEmailConfirmationTokenAsync(user);
        // await emailSender.Send(...)

        return Results.Ok(new { message = "Registro correcto." });
    }

    private static async Task<IResult> LoginAsync(
        UserManager<AppUser> userManager,
        SignInManager<AppUser> signInManager,
        IJwtService jwtService,
        LoginDto dto,
        HttpResponse response)
    {
        var user = await userManager.FindByEmailAsync(dto.Email);
        if (user is null)
            return Results.Unauthorized();

        var signInResult = await signInManager.CheckPasswordSignInAsync(user, dto.Password, lockoutOnFailure: true);
        if (!signInResult.Succeeded)
            return Results.Unauthorized();

        var roles = await userManager.GetRolesAsync(user);
        var accessToken = jwtService.CreateAccessToken(user, roles);

        var refreshToken = jwtService.GenerateRefreshToken(); // opaque random string
        user.RefreshToken = refreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(7);
        await userManager.UpdateAsync(user);

        // HttpOnly+Secure cookie (SameSite=None for cross-site SPA domain usage). Domain omitted for dev; set in production.
        response.Cookies.Append("refresh_token", refreshToken, new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.None,
            Path = "/auth",
            Expires = user.RefreshTokenExpiry
        });

        return Results.Ok(new TokenResponse(accessToken));
    }

    private static async Task<IResult> RefreshAsync(
        UserManager<AppUser> userManager,
        IJwtService jwtService,
        HttpRequest request,
        HttpResponse response)
    {
        // Basic Origin/Referer check skeleton (enhance as needed)
        var origin = request.Headers.Origin.ToString();
        if (!string.IsNullOrEmpty(origin) && !(origin == "https://localhost:5173" || origin == "http://localhost:5173"))
            return Results.Unauthorized();

        if (!request.Cookies.TryGetValue("refresh_token", out var refreshToken))
            return Results.Unauthorized();

        var user = await userManager.Users
            .SingleOrDefaultAsync(u => u.RefreshToken == refreshToken);

        if (user is null || user.RefreshTokenExpiry is null || user.RefreshTokenExpiry < DateTime.UtcNow)
            return Results.Unauthorized();

        // Rotate refresh token
        var newRefreshToken = jwtService.GenerateRefreshToken();
        user.RefreshToken = newRefreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(7);
        await userManager.UpdateAsync(user);

        response.Cookies.Append("refresh_token", newRefreshToken, new CookieOptions
        {
            HttpOnly = true,
            Secure = true,
            SameSite = SameSiteMode.None,
            Path = "/auth",
            Expires = user.RefreshTokenExpiry
        });

        var roles = await userManager.GetRolesAsync(user);
        var accessToken = jwtService.CreateAccessToken(user, roles);

        return Results.Ok(new TokenResponse(accessToken));
    }

    private static async Task<IResult> LogoutAsync(
        UserManager<AppUser> userManager,
        ClaimsPrincipal user,
        HttpResponse response)
    {
        var currentUser = await userManager.GetUserAsync(user);
        if (currentUser is not null)
        {
            currentUser.RefreshToken = null;
            currentUser.RefreshTokenExpiry = null;
            await userManager.UpdateAsync(currentUser);
        }
        // Delete cookie (need matching Path)
        response.Cookies.Delete("refresh_token", new CookieOptions { Path = "/auth" });
        return Results.Ok();
    }

    [Authorize(AuthenticationSchemes = "Bearer")]
    private static IResult GetProfileAsync(ClaimsPrincipal user)
    {
        var roles = user.FindAll(ClaimTypes.Role).Select(r => r.Value);
        return Results.Ok(new { name = user.Identity!.Name, roles });
    }
}