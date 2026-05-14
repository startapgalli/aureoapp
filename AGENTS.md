# AureoApp - Aerodynamic Engineering Agent

## Tools Personalizados

Las herramientas custom están en `.opencode/tools/`. Para instalarlas:

```bash
cd .opencode/tools
npm install
```

## API Keys Gratuitas — Registro

| API | Link | Free Tier | Qué necesitás |
|-----|------|-----------|---------------|
| **OpenWeather** | https://home.openweathermap.org/users/sign_up | 60 calls/min gratis | Email + crear API key |
| **CarAPI** | https://carapi.app/register | 1500 calls/día ($199/año) | Email, tarjeta (opcional) |
| **API-Ninjas** | https://api-ninjas.com/register | 50,000 calls/mes gratis | Solo email |
| **Google Maps** | https://console.cloud.google.com/ | $200/mes free tier | Tarjeta, proyecto GCP |

## Variables de Entorno

| Variable | Descripción |
|----------|-------------|
| `OPENWEATHER_API_KEY` | https://home.openweathermap.org/api_keys |
| `CARAPI_TOKEN` | JWT desde https://carapi.app |
| `API_NINJAS_KEY` | Desde https://api-ninjas.com/profile |
| `GOOGLE_MAPS_API_KEY` | Desde Google Cloud Console |

## MCP Servers (Ya agregados a opencode.json, disabled por defecto)

| MCP | Comando | Habilitar cuando |
|-----|---------|------------------|
| **IBM Physics** — 55 tools de mecánica/fluidos | `uvx chuk-mcp-physics` | Instales Python + uv |
| **NHTSA** — VIN decoding gratis sin key | `npx @pipeworx/mcp-nhtsa` | Ya mismo (sin API key) |
| **OpenFOAM** — CFD real | `npx milsonson-openfoam-mcp` | Instales OpenFOAM |
| **Google Maps** — Topografía 3D | `npx @modelcontextprotocol/server-google-maps` | Tengas API key de Google |

Para activar uno: editar `C:\Users\Galli\.config\opencode\opencode.json` y poner `"enabled": true`.

### Instalar uv (necesario para Physics MCP)
```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

## Pipeline Completo del Agente

```
1. get_vehicle_specs  →  NHTSA/CarAPI/Ninjas  →  peso, Cd, área frontal
2. get_wind_data      →  OpenWeather          →  viento real (m/s, dirección)
3. get_air_density    →  Cálculo local         →  ρ = f(T, P, HR)
4. get_geo_context    →  Elevation API         →  perfil del terreno
5. compute_drag_force →  Fd = 0.5·ρ·v²·Cd·A   →  fuerza de arrastre (N)
6. run_blender_sim    →  Blender headless      →  render + visualización
```

## Blender

Requiere Blender 3.0+ instalado y accesible via `blender` en PATH.

### Test rápido (sin modelo propio)

```bash
# 1. Generar modelo de prueba (un auto simplificado)
blender --background --python scripts/create_test_blend.py
# → crea output/test_model.blend

# 2. Correr simulación de viento
WIND_SPEED=8.5 WIND_DIRECTION=135 AIR_DENSITY=1.204 blender -b output/test_model.blend -P scripts/simulate_wind.py
# → renderiza frames en output/
```

### Desde el agente

```
run_blender_simulation(generate_test: true, wind_speed_ms: 8.5, wind_direction_deg: 135)
```

## Scripts Disponibles

| Script | Propósito |
|--------|-----------|
| `scripts/create_test_blend.py` | Genera .blend con vehículo + viento + cámara |
| `scripts/simulate_wind.py` | Lee WIND_SPEED, WIND_DIRECTION, AIR_DENSITY del env y renderiza |

## Uso

1. `load aerodynamic-engineering` — carga la skill
2. El agente te pide: ubicación + vehículo
3. Obtiene datos reales → simula → renderiza → optimiza
