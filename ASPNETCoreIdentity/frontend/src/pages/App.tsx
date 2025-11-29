import React, { useState } from "react";
import { register, login, logout, getProfile, refresh } from "../lib/auth";

export default function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [message, setMessage] = useState("");
  const [profile, setProfile] = useState<any>(null);
  const [isAuth, setIsAuth] = useState(false);

  const doRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register(email, password, fullName);
      setMessage("Registro correcto. Ahora inicia sesión.");
    } catch (err: any) {
      setMessage(err?.response?.data?.message ?? "Error en registro");
    }
  };

  const doLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      setIsAuth(true);
      setMessage("Login OK. Puedes consultar /profile.");
    } catch {
      setMessage("Login incorrecto.");
    }
  };

  const doProfile = async () => {
    try {
      const p = await getProfile();
      setProfile(p);
      setMessage("");
    } catch {
      setMessage("Necesitas iniciar sesión.");
    }
  };

  const doLogout = async () => {
    await logout();
    setProfile(null);
    setIsAuth(false);
    setMessage("Sesión cerrada.");
  };

  const doRefresh = async () => {
    try {
      await refresh();
      setMessage("Token refrescado.");
    } catch {
      setMessage("Error al refrescar token.");
    }
  };

  return (
    <div
      style={{
        maxWidth: 520,
        margin: "40px auto",
        fontFamily: "ui-sans-serif, system-ui",
      }}
    >
      <h1>Portal Clientes - Ruta A</h1>
      <p>ASP.NET Core Identity + JWT + Refresh (cookie httpOnly).</p>

      <section
        style={{
          border: "1px solid #e5e7eb",
          padding: 16,
          borderRadius: 8,
          marginBottom: 16,
        }}
      >
        <h2>Registro</h2>
        <form onSubmit={doRegister}>
          <div style={{ display: "grid", gap: 8 }}>
            <input
              placeholder="Nombre completo"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
            <input
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit">Crear cuenta</button>
          </div>
        </form>
      </section>

      <section
        style={{
          border: "1px solid #e5e7eb",
          padding: 16,
          borderRadius: 8,
          marginBottom: 16,
        }}
      >
        <h2>Login</h2>
        <form onSubmit={doLogin}>
          <div style={{ display: "grid", gap: 8 }}>
            <input
              placeholder="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <button type="submit">Entrar</button>
          </div>
        </form>
      </section>

      <section style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        <button onClick={doProfile}>/profile</button>
        <button onClick={doLogout}>Logout</button>
        {isAuth && <button onClick={doRefresh}>Refrescar token</button>}
      </section>

      {message && <p>{message}</p>}
      {profile && (
        <pre
          style={{
            background: "#0b1020",
            color: "#e5e7eb",
            padding: 12,
            borderRadius: 8,
          }}
        >
          {JSON.stringify(profile, null, 2)}
        </pre>
      )}
    </div>
  );
}
