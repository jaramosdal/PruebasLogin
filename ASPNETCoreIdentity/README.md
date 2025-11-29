# Portal Ruta A Starter

Arranque rápido con backend .NET 8 + Identity + JWT y frontend React + TS.

## Cómo ejecutar

1. **Backend**
   ```bash
   cd backend/Portal.Api
   dotnet restore
   dotnet run
   ```
2. **Frontend**
   ```bash
   cd frontend
   npm i
   npm run dev
   ```

- Backend escucha en `http://localhost:5001`
- Frontend en `http://localhost:5173`

> Asegúrate de cambiar `Jwt:Key` en `backend/Portal.Api/appsettings.json`.
