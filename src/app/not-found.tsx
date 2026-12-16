import Link from "next/link";

// 404 global para rutas fuera de /es y /en (no pasan por next-intl).
export default function GlobalNotFound() {
  return (
    <html lang="es">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: "6rem 1.5rem" }}>
        <p>404</p>
        <h1>Página no encontrada / Page not found</h1>
        <Link href="/">← Inicio / Home</Link>
      </body>
    </html>
  );
}
