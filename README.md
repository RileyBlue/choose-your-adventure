# Estante de aventuras

Una app web de **libros interactivos**: el lector elige un libro del estante, lee y, al final de cada
escena, decide qué hacer. Cada decisión lleva a otra página y a otro final, como en los clásicos
libros de historias ramificadas.

Es HTML + CSS + JavaScript puro, sin dependencias ni paso de compilación. Las historias viven en
archivos JSON separados del código, así que el estante crece añadiendo archivos, sin programar.

## Leer en línea

**https://rileysainz.com/choose-your-adventure/**

El sitio se publica con GitHub Pages directamente desde la rama `main`: cada commit que llega a
`main` (por ejemplo, un libro nuevo) aparece en el sitio en uno o dos minutos.

Para activarlo la primera vez: en el repositorio, ve a **Settings → Pages**, y en *Build and
deployment* elige *Source: Deploy from a branch*, rama `main` y carpeta `/ (root)`. Guarda.

## Funciones

- **Estante** con los lomos de cada libro, su sinopsis y cuántos finales has descubierto.
- **Lector** con decisiones numeradas (también se eligen con las teclas `1`–`9`) y el número de
  página al que lleva cada una.
- **Escenas sin decisión** que solo pasan de página (también con la flecha `→`).
- **Objetos y pistas**: algunas decisiones dan un objeto que desbloquea opciones más adelante.
- **Finales** sin calificar: la historia no te dice si fue bueno o malo, eso lo decides tú. Algunos son secretos. Un registro guarda los que ya descubriste.
- **Deshacer** la última decisión y **reiniciar** el libro.
- **Ilustraciones** SVG por escena, descritas dentro del JSON de cada libro.
- **Progreso guardado** en el navegador, por libro.
- Funciona en computadora y en celular, con tema claro y oscuro.

## Libros

| Libro | Género | Escenas | Finales |
|---|---|---|---|
| La torre del faro | Misterio | 26 | 7 |
| El mapa que respira | Fantasía | 25 | 9 |
| Calle Ciprés, 13 | Terror | 24 | 10 |
| La señal de Llano Ciego | Horror cósmico | 26 | 6 |
| Cartas sin enviar | Drama | 25 | 8 |
| El último tren | Amor | 25 | 7 |
| Despertar en la Semilla | Ciencia ficción | 24 | 6 |
| La Garza Roja | Piratas | 29 | 8 |

## Probar en local

```bash
python3 -m http.server 8000
```

Luego abre http://localhost:8000. Abrir `index.html` directamente con doble clic no funciona,
porque los libros se cargan con `fetch`.

## Estructura

```
index.html                 Estante, lector y toda la lógica (CSS y JS dentro)
libros/catalogo.json       Qué libros aparecen en el estante y en qué orden
libros/<id>.json           Una historia por archivo
herramientas/validar.mjs   Revisa que las historias no tengan errores
```

## Añadir una historia

1. Crea `libros/<id>.json` siguiendo el formato de abajo. El `<id>` es corto, sin espacios ni
   acentos (por ejemplo `piratas`).
2. Añade ese `<id>` a la lista de `libros/catalogo.json`, en la posición donde quieras verlo en
   el estante.
3. Revisa la historia con el validador (necesita Node.js):

   ```bash
   node herramientas/validar.mjs
   ```

   Detecta destinos inexistentes, escenas sin salida, escenas inalcanzables, finales imposibles,
   objetos que nunca se pueden obtener e ilustraciones faltantes o sin usar.
4. Prueba la historia en local y haz commit.

Consejos para escribir:
- Cada escena funciona bien con 2 o 3 párrafos cortos.
- Alrededor de 25 escenas y entre 4 y 8 finales da un libro que invita a releer.
- Mezcla escenas con decisión y escenas de "pasa a la página" para controlar el ritmo.
- Un final secreto se siente ganado cuando requiere un objeto que se consigue en otra rama.
- Si ya publicaste un libro, no cambies los `id` de sus escenas ni de sus finales: el progreso
  guardado de los lectores depende de ellos.

## Formato de un libro
```json
{
  "titulo": "…", "genero": "Misterio", "color": "#2d4f86",
  "alto": 92, "ancho": 66,          // tamaño del lomo en el estante (% y px)
  "motivo": "faro",                 // dibujo de portada: faro | mapa | casa | carta | tren | antena | nave | barco
  "sinopsis": "…", "inicio": "inicio",
  "objetos": { "diario": "Cuaderno de Elías" },
  "escenas": {
    "inicio": { "texto": ["párrafo", "párrafo"],
                "opciones": [{ "texto": "…", "destino": "otra", "pone": "diario" },
                             { "texto": "…", "destino": "x", "requiere": "diario" }] },
    "otra":   { "texto": ["…"], "final": { "nombre": "…" } }
  }
}
```
- `pone`: al elegir la opción, el lector obtiene ese objeto.
- `requiere`: la opción solo aparece si el lector tiene el objeto.
- `siguiente`: en lugar de `opciones`, la escena no tiene decisión y muestra «Pasa a la página N →».
- `imagen`: nombre de una ilustración del libro, que se muestra arriba de la escena.
- `final`: solo lleva `nombre`. Los finales no se califican como buenos o malos: eso lo decide quien lee. Agrega `"tipo": "secreto"` si quieres que aparezca como «Final secreto».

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


## Progreso
Se guarda en `localStorage` (clave `estante-v1`): escena actual, historial para deshacer,
objetos y finales descubiertos por libro.
