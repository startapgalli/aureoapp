# Aerodynamic Engineering Assistant

> **Contextual Simulation Agent for OpenCode** — Obtén datos climáticos reales, calcula física aerodinámica y renderiza simulaciones en Blender, todo desde el terminal.

---

## Ciclo de Simulación Contextual

El agente sigue este bucle lógico en cada ejecución:

```
1. Percepción del Entorno   →  Obtener datos geo-climáticos reales de la ubicación
2. Traducción Física        →  Convertir datos (ej. "Viento 20km/h SE") en vectores de fuerza
3. Ejecución de Simulación  →  Correr el motor de física/aerodinámica
4. Renderizado y Feedback   →  Generar visualización y ajustar diseño si los resultados no son óptimos
```

---

## Stack de APIs (Fuentes de Verdad)

| Categoría | API / Servicio | Uso en el Agente |
|-----------|---------------|------------------|
| Clima Real | OpenWeather | Velocidad/dirección del viento, densidad del aire (presión/temp) actual |
| Geografía | Open Elevation API | Perfil del terreno, elevación para evaluar turbulencia |
| Vehículos | NHTSA + CarAPI + API-Ninjas | Especificaciones reales: peso, dimensiones, Cd, área frontal |
| Aerodinámica | Cálculo local (Fd) | Fuerza de arrastre: 0.5 · ρ · v² · Cd · A |
| Simulación | Blender (headless) | Visualización del flujo de aire sobre el modelo 3D |
| Física (avanzado) | IBM Physics MCP | 55 herramientas de mecánica clásica y dinámica de fluidos |
| CFD (avanzado) | OpenFOAM MCP | Simulación de fluidos computacional real |

---

## Herramientas Disponibles

| Herramienta | Descripción | Fuente |
|-------------|-------------|--------|
| `get_wind_data` | Viento real: velocidad (m/s), dirección (°), ráfagas, temp | OpenWeather |
| `get_air_density` | Densidad del aire ρ = f(T, P, HR) | Cálculo local |
| `get_geo_context` | Elevación y perfil del terreno en un radio dado | Open Elevation API |
| `get_vehicle_specs` | Dimensiones, peso, motor, transmisión por VIN o marca/modelo | NHTSA + CarAPI + Ninjas |
| `compute_drag_force` | Fd = 0.5 · ρ · v² · Cd · A → fuerza (N) y potencia (W/HP) | Fórmula física |
| `run_blender_simulation` | Genera script Python + render headless de Blender | Blender 3+ |

---

## Flujo de Trabajo Completo

```
                     ┌─────────────────────┐
                     │  Ubicación + Vehículo │
                     └──────────┬──────────┘
                                │
                    ┌───────────▼───────────┐
                    │  get_vehicle_specs     │
                    │  (NHTSA / CarAPI /     │
                    │   API-Ninjas)          │
                    │  → peso, Cd, área      │
                    └───────────┬───────────┘
                                │
                    ┌───────────▼───────────┐
                    │  get_wind_data         │
                    │  (OpenWeather)         │
                    │  → viento, temp,       │
                    │    presión, humedad    │
                    └───────────┬───────────┘
                                │
                    ┌───────────▼───────────┐
                    │  get_air_density       │
                    │  → ρ (kg/m³)           │
                    └───────────┬───────────┘
                                │
                    ┌───────────▼───────────┐
                    │  get_geo_context       │
                    │  → elevación, terreno  │
                    └───────────┬───────────┘
                                │
                    ┌───────────▼───────────┐
                    │  compute_drag_force    │
                    │  → Fd (N), Potencia    │
                    └───────────┬───────────┘
                                │
                    ┌───────────▼───────────┐
                    │  run_blender_simulation│
                    │  → render + análisis   │
                    └───────────┬───────────┘
                                │
                    ┌───────────▼───────────┐
                    │  Optimización          │
                    │  (feedback loop)       │
                    └───────────────────────┘
```

---

## Reglas del Agente

- **Siempre** obtener datos climáticos reales — nunca inventar valores
- Reportar fuerza de arrastre (N) y potencia necesaria (W / HP)
- Si el Cd > 0.4 (vehículos) o > 0.6 (motos), sugerir mejoras aerodinámicas
- Documentar todos los parámetros usados: ρ, v, Cd, A, temperatura, presión
- Traducir dirección del viento (grados) a vector cartesiano (vx, vy) para la simulación

---

## Ejemplos de Uso

```typescript
// 1. Obtener specs de un vehículo
get_vehicle_specs(make: "Kawasaki", model: "KMX 125", year: 2001)

// 2. Clima en una ubicación (lat, lon)
get_wind_data(lat: -34.9, lon: -56.2)

// 3. Densidad del aire
get_air_density(temperature_c: 25, pressure_hpa: 1013, humidity_pct: 60)

// 4. Contexto geográfico
get_geo_context(lat: -34.9, lon: -56.2, radius_km: 5)

// 5. Fuerza de arrastre
compute_drag_force(air_density: 1.204, velocity_ms: 11.1, drag_coefficient: 0.45, frontal_area_m2: 0.8)

// 6. Simular en Blender
run_blender_simulation(
  blend_file: "moto.blend",
  wind_speed_ms: 8.5,
  wind_direction_deg: 135,
  air_density: 1.204,
  frame_end: 250
)
```

---

## MCPs Relacionados

| MCP | Propósito | Cómo activar |
|-----|-----------|-------------|
| [IBM Physics MCP](https://github.com/IBM/chuk-mcp-physics) | 55 tools de mecánica/fluidos | `uvx chuk-mcp-physics` |
| [NHTSA MCP](https://github.com/pipeworx-io/mcp-nhtsa) | VIN decoding (gratis) | `npx @pipeworx/mcp-nhtsa` |
| [OpenFOAM MCP](https://github.com/milsonson/openfoam-mcp) | CFD real | `npx milsonson-openfoam-mcp` |
| [Google Maps MCP](https://github.com/modelcontextprotocol/servers) | Topografía 3D | `npx @modelcontextprotocol/server-google-maps` |

---

## Stack Técnico

```
Runtime:     OpenCode (opencode.ai)
Lenguaje:    TypeScript + Node.js
Render:      Blender 3.0+ (headless)
Clima:       OpenWeather API
Vehículos:   NHTSA vPIC + CarAPI + API-Ninjas
Física:      IBM chuk-mcp-physics (opcional)
CFD:         OpenFOAM (opcional)
```

---

> Creado para [AureoApp](https://github.com/tuusuario/aureoapp) — Ingeniería Aerodinámica con IA Contextual.
