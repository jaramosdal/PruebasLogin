namespace Portal.Api.Models.Dtos;

public record RegisterDto(string Email, string Password, string FullName);
public record LoginDto(string Email, string Password);
public record TokenResponse(string AccessToken);
public record MagicDto(string UserId, string Token);