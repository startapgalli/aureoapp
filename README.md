# AureoApp

**Aerodynamic Engineering Agent for OpenCode** — Un asistente de ingeniería aerodinámica que obtiene datos climáticos reales, consulta especificaciones de vehículos, calcula física de arrastre y renderiza simulaciones en Blender, todo desde el terminal con IA contextual.

---

## Arquitectura

```
                     ┌─────────────────────┐
                     │  Ubicación + Vehículo │
                     └──────────┬──────────┘
                                │
              ┌─────────────────┼─────────────────┐
              ▼                 ▼                   ▼
      ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
      │  get_wind_data│  │get_vehicle_  │  │get_geo_      │
      │  (OpenWeather)│  │specs (NHTSA, │  │context (Open │
      │              │  │CarAPI,Ninjas)│  │Elevation)    │
      └──────┬───────┘  └──────┬───────┘  └──────┬───────┘
             └─────────────────┼─────────────────┘
                               ▼
                     ┌──────────────────┐
                     │ compute_drag_force │
                     │ Fd = 0.5·ρ·v²·Cd·A│
                     └────────┬─────────┘
                               ▼
                     ┌──────────────────┐
                     │   Blender Render  │
                     │  (headless)       │
                     └──────────────────┘
```

## Stack

| Componente | Tecnología |
|-----------|-----------|
| Runtime | OpenCode (opencode.ai) |
| Lenguaje | TypeScript + Node.js |
| Render | Blender 3.0+ (headless) |
| Clima | OpenWeather API |
| Vehículos | NHTSA vPIC (gratis) + CarAPI + API-Ninjas |
| Geografía | Open Elevation API |
| Física | IBM chuk-mcp-physics (MCP) |
| CFD | OpenFOAM (MCP, opcional) |

## Instalación

```bash
# 1. Clonar el proyecto
git clone <repo-url>
cd aureoapp

# 2. Instalar dependencias de las tools
cd .opencode/tools
npm install
cd ../..

# 3. Configurar API keys (ver AGENTS.md)
```

## API Keys Necesarias

| API | Free Tier | Registro |
|-----|-----------|----------|
| OpenWeather | 60 calls/min | https://home.openweathermap.org/users/sign_up |
| API-Ninjas | 50,000 calls/mes | https://api-ninjas.com/register |
| CarAPI | 1,500 calls/día | https://carapi.app/register |

## MCPs (Model Context Protocol)

Agregar a `~/.config/opencode/opencode.json`:

```json
{
  "mcpServers": {
    "nhtsa": {
      "command": "npx",
      "args": ["-y", "@pipeworx/mcp-nhtsa"],
      "enabled": true
    },
    "physics": {
      "command": "uvx",
      "args": ["chuk-mcp-physics"],
      "enabled": false
    },
    "openfoam": {
      "command": "npx",
      "args": ["-y", "milsonson-openfoam-mcp"],
      "enabled": false
    }
  }
}
```

## Uso

```bash
# En OpenCode, cargar la skill
load aerodynamic-engineering

# El agente te pedirá: ubicación + vehículo
# Obtiene datos reales → simula → renderiza → optimiza
```

## Ejemplo Rápido

```typescript
// Datos climáticos reales en Montevideo
get_wind_data(lat: -34.9, lon: -56.2)

// Specs de una Kawasaki KMX 125 2001
get_vehicle_specs(make: "Kawasaki", model: "KMX 125", year: 2001)

// Fuerza de arrastre con datos reales
compute_drag_force(air_density: 1.204, velocity_ms: 11.1, drag_coefficient: 0.45, frontal_area_m2: 0.8)
```

## Licencia

MIT
