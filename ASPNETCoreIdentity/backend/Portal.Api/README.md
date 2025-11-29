# Portal.Api (Ruta A) - Refactorizado

ASP.NET Core 8 + Identity + JWT (access) + Refresh Token en cookie httpOnly + SQLite (demo).

## Estructura del Proyecto (Refactorizada)

El proyecto ha sido reorganizado siguiendo buenas prácticas de separación de responsabilidades:

```
Portal.Api/
├── Configuration/          # Configuración de servicios
│   └── ServiceConfiguration.cs
├── Data/                   # Contexto de base de datos
│   └── AppDbContext.cs
├── Endpoints/              # Definición de endpoints
│   └── AuthEndpoints.cs
├── Models/                 # Modelos de datos
│   ├── AppUser.cs
│   └── Dtos/
│       └── AuthDtos.cs
├── Services/               # Servicios de negocio
│   └── JwtService.cs
└── Program.cs              # Punto de entrada simplificado
```

### Beneficios de la Refactorización

1. **Separación de Responsabilidades**: Cada componente tiene una función específica
2. **Maintainability**: Código más fácil de mantener y modificar
3. **Testabilidad**: Componentes aislados más fáciles de probar
4. **Reutilización**: Servicios y configuraciones reutilizables
5. **Legibilidad**: Código más organizado y fácil de entender

## Ejecutar

```bash
cd backend/Portal.Api
dotnet restore
dotnet run
```

- API en `http://localhost:5001`
- Swagger en `http://localhost:5001/swagger`

> **Clave JWT**: cambia `Jwt:Key` en `appsettings.json` por una cadena larga y aleatoria (>=64 chars).

## SQL Server (opcional)

- En `appsettings.json`, cambia la cadena de conexión y en `Configuration/ServiceConfiguration.cs` usa `UseSqlServer(...)`.
- Genera migraciones con `dotnet ef migrations add Initial` y `dotnet ef database update`.

## Endpoints principales

- `POST /auth/register` `{ email, password, fullName }`
- `POST /auth/login` `{ email, password }` → `{ accessToken }` y setea cookie `rt`
- `POST /auth/refresh` → `{ accessToken }` (rota cookie `rt`)
- `POST /auth/logout` (borra cookie `rt`)
- `GET /profile` (requiere `Authorization: Bearer <accessToken>`)

## Componentes Principales

### Configuration/ServiceConfiguration.cs
Métodos de extensión para configurar servicios:
- Base de datos y Entity Framework
- Identity Framework
- Autenticación JWT
- CORS

### Services/JwtService.cs
Servicio encargado de la generación y manejo de tokens JWT.

### Endpoints/AuthEndpoints.cs
Define todos los endpoints de autenticación de manera organizada.

### Models/
Contiene el modelo `AppUser` y los DTOs para las operaciones de autenticación