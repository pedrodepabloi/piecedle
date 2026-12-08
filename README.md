# Piecedle

Juego diario estilo *onepiecedle* (modo Classic), 100 % estático: HTML + CSS + JS vanilla, sin backend ni build.

## Estructura

```
index.html           # el juego
personajes.html      # listado de personajes y línea temporal de arcos (ayuda de memoria)
style.css            # estilos
background.jpeg      # imagen de fondo (se cambia en style.css, body::before)
app.js               # lógica del juego
data/characters.js   # base de personajes y lista de arcos
data/images.js       # configuración de imágenes
img/personajes/      # aquí van las imágenes de los personajes
```

## Correr en local

Abre `index.html` directamente en el navegador, o:

```bash
python3 -m http.server 8000   # luego http://localhost:8000
```

## Deploy

Sube la carpeta tal cual a GitHub Pages, Netlify, Vercel o Cloudflare Pages (sin comando de build).

## Cómo funciona

- **Personaje del día**: se calcula en el navegador (`characterForDay` en `app.js`) a partir del nombre de cada personaje y la fecha. Todos los jugadores ven el mismo personaje en la misma fecha local, y agregar personajes con fecha `desde` no altera los días ya jugados.
- **Progreso, rachas y estadísticas**: se guardan en `localStorage`.
- **Comparación**:
  - Género, afiliación, tipo de fruta y origen: exacto (verde/rojo).
  - Haki: verde si coincide el conjunto, naranjo si comparte alguno.
  - Recompensa, altura y primer arco: verde o rojo con flecha ▲/▼.
- **Pistas**: epíteto a los 5 intentos, iniciales a los 9 (`HINT_*_AT` en `app.js`).
- **Personajes y arcos** (`personajes.html`): listado con todos los datos, buscador y filtros, y una línea temporal de los arcos que filtra por arco de debut.

## Agregar, activar o retirar personajes

El personaje del día se calcula a partir del **nombre** de cada personaje y de las fechas en que está habilitado, así que el orden de las filas no importa. Una vez publicado el sitio:

- **Agregar** (o activar uno comentado): ponle una fecha `desde` a partir de mañana. Así no cambia el personaje de hoy ni el de días anteriores.

  ```js
  ["Nombre", "Epíteto", "M", "Afiliación", "Paramecia", "OA", 100000000, 180, "East Blue", 12, { desde: "2027-01-15" }],
  ```

- **Retirar** uno que ya estuvo publicado: no lo borres ni lo comentes, agrégale `{ retirado: "AAAA-MM-DD" }` con una fecha futura.
- **No cambies el nombre** de un personaje publicado: es su identificador para el calendario y para el progreso guardado de los jugadores.

Columnas: nombre, epíteto, género (M/F), afiliación, tipo de fruta (Paramecia/Zoan/Logia/Ninguna), haki (letras O/A/R), recompensa, altura en cm, origen, índice de arco en `ARCS` y, opcionalmente, `1` (dato por revisar) y el objeto de fechas.

Un personaje no se repite dentro de 90 días (`RECENT_DAYS` en `app.js`).

## Imágenes

Cada personaje usa la imagen `img/personajes/<slug>.webp`, donde el slug es su nombre en minúsculas, sin tildes y con guiones (por ejemplo `monkey-d-luffy.webp`). Si falta, el juego muestra un avatar con sus iniciales. La carpeta, la extensión y excepciones puntuales se configuran en `data/images.js`.

## Personajes pendientes

Los personajes comentados con `//` en `data/characters.js` están desactivados (falta su imagen o confirmar algún dato). Para activarlos, quita el `//` del inicio de la línea y agrégales `{ desde: "AAAA-MM-DD" }` con una fecha futura.

## Ideas siguientes

- Más modos: fruta del diablo, cartel de recompensa, frases.
- Comparación parcial de afiliación (ej. "ex-Marina").
