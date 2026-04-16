## Estructura de ramas

| Rama        | Propósito                                 | Se crea desde  | Mergea hacia         |
|-------------|-------------------------------------------|----------------|----------------------|
| `main`      | Código de producción, estable y entregado | —              | —                    |
| `develop`   | Integración continua del equipo           | `main`         | `main` (vía release) |
| `feature/*` | Desarrollo de una funcionalidad nueva     | `develop`      | `develop`            |
| `release/*` | Preparación de una entrega                | `develop`      | `main` y `develop`   |
| `hotfix/*`  | Corrección urgente sobre producción       | `main`         | `main` y `develop`   |

### Nueva funcionalidad

```bash
git checkout develop
git pull origin develop
git checkout -b feature/nombre-funcionalidad
```

### Nueva funcionalidad

```bash
git add .
git commit -m "<prefijo>: descripción de lo realizado"
git push origin <feature/nombre-funcionalidad>
```

## Convención de commits

| Prefijo     | Uso                                          |
|-------------|----------------------------------------------|
| `feat:`     | Nueva funcionalidad                          |
| `fix:`      | Corrección de bug                            |
| `test:`     | Agregar o modificar tests                    |
| `refactor:` | Refactorización sin cambio de comportamiento |
| `docs:`     | Documentación                                |
| `chore:`    | Tareas de mantenimiento                      |

### Ejemplos

```
feat: agregar validación de disponibilidad al crear turno
fix: corregir cálculo de hora límite para cancelación
test: agregar tests unitarios para turnoService
docs: agregar documentación del Git Flow

El verbo de la descripción debe estar en infinitivo.
```