# Compendio web · Laboratorios CRECE+

Sitio estático (HTML + CSS + un poco de JavaScript). No necesita servidor ni base de datos: se sube la carpeta completa a cualquier hosting.

## Qué hay en la carpeta
- `index.html` → página principal (metodología, cronología, cómo replicar, herramientas, glosario).
- `cocreacion.html`, `g1.html`, `g2.html`, `g3.html`, `i1.html`, `i2.html`, `r1.html`, `r2.html` → una página por taller.
- `assets/css/estilos.css` → todos los estilos, con los colores de Chakakuna al inicio (variables `--pink`, `--org`, `--mint`, `--body`).
- `assets/js/sitio.js` → botón «Copiar» de los mensajes de WhatsApp.
- `assets/img/` → imágenes de las herramientas (espejo organización-persona, tarjeta de co-creación).
- `assets/fotos/` → **aquí van las fotos** (ver abajo).
- `recursos/` → documentos descargables y editables, ordenados por taller.
- `_fuente/` → `datos.js` (todo el texto) y `construir.js` (genera las páginas).

## Cómo poner las fotos
Cada espacio de foto muestra el nombre del archivo que espera. Basta con guardar la imagen con ese nombre en `assets/fotos/`, en formato **.jpg**, y recargar. Ejemplos: `g1-1.jpg`, `g1-2.jpg`, … `portada-1.jpg`.
- Cada taller tiene 5 espacios (`g1-1` a `g1-5`): 3 arriba y 2 hacia el final de la página.
- La portada tiene 3 (`portada-1` a `portada-3`).
- Medida recomendada: 1600 px de ancho, menos de 400 KB cada una.
- Si un espacio queda sin foto, se ve el recuadro punteado con la sugerencia. Para esconder los vacíos, borra esos `<figure>` o agrega la foto.
- **Importante:** publica solo fotos de personas que dieron su consentimiento para que su imagen se use públicamente. Las fotos de grupo del compendio original no se incluyeron por eso.

## Cómo cambiar el texto
1. Abre `_fuente/datos.js`, edita el texto de un taller y guarda.
2. En una terminal, dentro de la carpeta: `node _fuente/construir.js` (necesita Node.js).
3. Se regeneran todas las páginas `.html`. Si no usas Node, también puedes editar el `.html` directamente.

## Cómo cambiar un documento descargable
Reemplaza el archivo en `recursos/<taller>/` por tu versión **con el mismo nombre**. Si cambias el nombre, actualiza el enlace en `_fuente/datos.js`.

## Cómo incrustarlo en la web de Chakakuna
- Opción 1 (más simple): sube la carpeta completa a un subdirectorio (por ejemplo `chakakuna.com/laboratorios-crece/`) y enlaza a `index.html`.
- Opción 2: pega el contenido de `<body>` de una página dentro de tu sitio y enlaza `assets/css/estilos.css`. Todos los estilos están bajo la clase `.crece`, así que no chocan con el resto de la web. Mantén el `<div class="crece fase-g">` que envuelve el contenido (`fase-g`, `fase-i`, `fase-r` cambian el color de acento).

## Fuentes
Se cargan de Google Fonts (Rubik y Manrope). Si el sitio no puede cargar fuentes externas, descárgalas y cámbialas en la primera línea de `estilos.css`.
