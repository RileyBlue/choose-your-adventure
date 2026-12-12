# Estante de aventuras

App web (HTML + JS, sin dependencias) de libros interactivos de historias ramificadas.

## Estructura
```
index.html              Estante, lector y toda la lógica (CSS y JS dentro)
libros/catalogo.json    Orden de los libros en el estante
libros/<id>.json        Una historia por archivo
herramientas/validar.mjs  Revisa que las historias no tengan errores
```

## Formato de un libro
```json
{
  "titulo": "…", "genero": "Misterio", "color": "#2d4f86",
  "alto": 92, "ancho": 66,          // tamaño del lomo en el estante (% y px)
  "motivo": "faro",                 // dibujo de portada: faro | mapa | casa | carta | tren | antena | nave
  "sinopsis": "…", "inicio": "inicio",
  "objetos": { "diario": "Cuaderno de Elías" },
  "escenas": {
    "inicio": { "texto": ["párrafo", "párrafo"],
                "opciones": [{ "texto": "…", "destino": "otra", "pone": "diario" },
                             { "texto": "…", "destino": "x", "requiere": "diario" }] },
    "otra":   { "texto": ["…"], "final": { "tipo": "bueno|malo|abierto|secreto", "nombre": "…" } }
  }
}
```
- `pone`: al elegir la opción, el lector obtiene ese objeto.
- `requiere`: la opción solo aparece si el lector tiene el objeto.
- `siguiente`: en lugar de `opciones`, la escena no tiene decisión y muestra «Pasa a la página N →».
- `imagen`: nombre de una ilustración del libro, que se muestra arriba de la escena.

## Ilustraciones
Cada libro tiene un bloque `"ilustraciones": { "nombre": [capas…] }`. Una ilustración es una lista
de capas que se dibujan en orden sobre un lienzo de 600×260 (SVG):

| Capa | Campos | Qué dibuja |
|---|---|---|
| `cielo` | `a`, `b` | Degradado vertical de fondo |
| `estrellas` | `n`, `h`, `c`, `s` | `n` estrellas en los primeros `h` px (`s` = semilla) |
| `luna` | `x`, `y`, `r`, `c` | Luna o sol con halo |
| `mar` | `y`, `c` | Agua ondulada desde `y` hacia abajo |
| `colinas` | `y`, `h`, `c`, `s` | Silueta de colinas |
| `niebla` | `y`, `c`, `o`, `s` | Bancos de niebla translúcidos |
| `lluvia` | `c`, `o` | Lluvia diagonal |
| `suelo` | `y`, `c` | Franja de suelo desde `y` |
| `rect`, `circ`, `elip` | posición, tamaño, `c`, `o`, `rx` | Formas simples |
| `path` | `d`, `c` (relleno), `s` y `w` (trazo), `o` | Cualquier forma SVG |
| `haz` | `x`, `y`, `a` (grados), `l`, `w`, `c`, `o` | Haz de luz triangular |

`c` es el color, `o` la opacidad.

## Agregar un libro
1. Crear `libros/<id>.json` con el formato de arriba.
2. Añadir `<id>` a `libros/catalogo.json`.
3. Ejecutar `node herramientas/validar.mjs`, que detecta destinos inexistentes, escenas sin salida,
   escenas inalcanzables, finales imposibles, objetos que nunca se pueden obtener e ilustraciones
   faltantes o sin usar.

## Probar en local
```bash
python3 -m http.server 8000
```
Luego abrir http://localhost:8000. (Abrir `index.html` directamente no funciona porque los libros se cargan con `fetch`.)

## Progreso
Se guarda en `localStorage` (clave `estante-v1`): escena actual, historial para deshacer,
objetos y finales descubiertos por libro.
