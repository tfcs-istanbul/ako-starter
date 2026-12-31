---
'create-ako-app': patch
---

Güvenlik: üretilen projeler yamalı bağımlılıklarla kurulur (`pnpm audit` ve `dotnet list package --vulnerable`: 0 bulgu). React Router 8.5.5, Hono 4.13.28, Vite 8.4.6, Expo 57.0.34, Orval 8.57, pnpm 12.31; API'de ASP.NET Core / EF Core 10.0.16 ve IdentityModel 8.26. Transitif paketler `pnpm-workspace.yaml` → `overrides` ile yamalı sürüme çekildi.
