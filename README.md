# Portfolio · Lucas Gondariz

Web personal: supervisión de NOC, monitoreo, automatización e IA aplicada a operaciones.
Sitio estático (HTML, CSS y JS, sin build) publicado con GitHub Pages.

## Cómo actualizar el contenido

Todo el contenido está en `data/`. La web lee esos archivos al abrirse; no hace falta tocar código.

| Archivo | Qué tiene |
| --- | --- |
| `data/perfil.json` | Nombre, rol, resumen (y `rol_corto` / `resumen_corto` para celulares), badge de estado, email, LinkedIn, GitHub, CV |
| `data/implementaciones.json` | Las tarjetas de implementaciones y su página de detalle |
| `data/logros.json` | Logros con cifra (`hero: true` los muestra en el panel del inicio) |
| `data/experiencia.json` | Puestos, con sus logros y tecnologías |
| `data/skills.json` | Skills por dominio y formación |
| `data/eventos.json` | Líneas del log animado (eventos anonimizados) |

Para agregar un ítem desde github.com:

1. Abrí el archivo y tocá el lápiz (Edit).
2. Copiá un bloque `{ ... }` existente, pegalo y cambiá los valores. Separá los bloques con coma.
3. **Commit changes**. En uno o dos minutos se publica.

Campos útiles en cualquier ítem:

- `"publicado": false` lo oculta sin borrarlo (borrador).
- `"orden": 1` define la posición.

Si un JSON tiene un error de formato, la Action **Validar y publicar** falla, no se publica nada y la web sigue mostrando la versión anterior. El error aparece en la pestaña **Actions** con el nombre del archivo.

Para el CV: subí el PDF a la raíz (por ejemplo `cv.pdf`) y poné `"cv": "cv.pdf"` en `perfil.json`.

## Reglas de contenido

- Sin nombres de clientes, IPs, chat IDs, hosts ni capturas con datos reales: el repo es público.
- Cada logro con una cifra; si no hay cifra confirmada, va con `"publicado": false`.

## Ver la web en tu PC

```
python -m http.server 8000
```

y abrí http://localhost:8000 (abrir el `index.html` con doble clic no carga los JSON).

## Campos opcionales de una implementación

- `miniatura_viva`: en lugar de la imagen, la tarjeta muestra una recreación animada (título, alerta, detalle, botón y resultado).
- `comparacion`: bloque "antes y después" en la página del caso. Se muestra solo si tiene `"publicado": true`.
