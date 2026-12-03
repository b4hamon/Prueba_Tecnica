# Entrega B: página "Servicios y puntos de venta" de Susuerte

## Estructura

```
entrega-B/
├── index.html            Página (una sola página con menú)
├── css/styles.css        Estilos mobile-first
├── js/app.js             Carga los JSON, filtros, buscador y validación del formulario
├── data/                 servicios.json y puntos-de-venta.json (copiados de caso-web/)
├── wordpress/            Material para WordPress Playground + .zip exportado
└── capturas/             Capturas de WordPress en computador y en celular
```

## Cómo abrir y probar la página

La página carga los JSON con `fetch`, así que **hay que abrirla con un servidor local** (si se abre con doble clic, el navegador bloquea la carga y la página muestra un aviso):

```bash
cd entrega-B
python3 -m http.server 8080
```

Después se abre http://localhost:8080. También sirve la extensión Live Server de VS Code.

Qué probar:
- **Menú:** en el celular aparece el botón hamburguesa, que se cierra al elegir una opción o con Esc.
- **Servicios:** los botones de categoría filtran las tarjetas. "Raspa y Listo" y "Tienda de tecnología" llevan la etiqueta *Nuevo*.
- **Puntos de venta:** el selector de municipio filtra la lista sin recargar la página. El botón *Encuentra tu punto* del hero lleva a esta sección y deja el foco en el selector.
- **Formulario:** al enviarlo vacío o con datos inválidos, cada error aparece debajo de su campo. Si todo está bien, sale un mensaje de confirmación y el formulario se limpia.

Validaciones implementadas (según el brief): todos los campos son obligatorios. La cédula acepta solo números, entre 6 y 10 dígitos. El correo debe tener formato válido. El celular debe tener 10 dígitos y empezar por 3. La autorización de tratamiento de datos (Ley 1581 de 2012) es obligatoria.

## Accesibilidad

- HTML semántico (`header`, `nav`, `main`, `section`, `footer`), un solo `h1` y títulos en orden.
- Enlace "Saltar al contenido" y foco visible en amarillo en todos los elementos interactivos.
- Cada campo tiene su `label`. Los errores se conectan al campo con `aria-describedby` y el campo se marca con `aria-invalid`. Al enviar con errores, el foco va al primer campo que falla.
- El menú hamburguesa usa `aria-expanded` y `aria-controls`. Los filtros son botones con `aria-pressed`.
- Los cambios de resultados (cantidad de servicios y de puntos) se anuncian a los lectores de pantalla con `aria-live`.
- Texto base de 17 px, buen contraste (azul `#1D3A8F` sobre blanco y texto oscuro sobre amarillo) y botones de mínimo 44–56 px de alto para usar con el dedo.
- Se respeta `prefers-reduced-motion`.

## Carga rápida con conexiones lentas

- **Sin frameworks ni librerías:** HTML, CSS y JS puros, unos 30 KB en total sin comprimir.
- **Sin imágenes:** el logo es texto, los íconos son emojis y el hero usa degradados CSS.
- La fuente Nunito se carga con `display=swap` y `preconnect`, así el texto se ve de inmediato con la fuente del sistema mientras la fuente descarga.
- El JS se carga con `defer` y no bloquea el renderizado. Los dos JSON se piden en paralelo (`Promise.all`).
- Diseño mobile-first: el celular descarga primero los estilos que necesita.

## WordPress (B2)

**Página publicada en Playground:** https://wpsandbox.wordpress.net/scope:qzda-hsrh-hyoc/servicios/

> El sitio de WordPress Playground es temporal y vive en el navegador donde se creó, así que el enlace puede dejar de funcionar al cerrar la pestaña. Por eso el sitio también está exportado como `.zip` en `wordpress/` y hay capturas en `capturas/`. Para volver a abrirlo: entrar a https://playground.wordpress.net y usar **Import from .zip** con ese archivo.

En `wordpress/` está el material que se usó en WordPress Playground:
- `pagina-servicios-bloques.html`: el contenido de la página "Servicios" como bloques de Gutenberg (hero con botón, 4 servicios, puntos de venta, sección del formulario y aviso de juego responsable). Para usarlo, se pega en el editor de código de la página (⋮ > Editor de código).
- `formulario-contact-form-7.txt`: el formulario "Sé nuestro aliado" para Contact Form 7.
- Pasos: instalar Contact Form 7 → crear el formulario → crear la página "Servicios" → Ajustes > Lectura > "Una página estática" = Servicios → ajustar los colores en Apariencia > Editor > Estilos → exportar con **Download as .zip**.

## Supuestos

- El selector de municipio del formulario usa los municipios donde hay puntos de venta. En producción debería incluir todos los municipios de la zona de cobertura.
- "Tienda de tecnología" llega con la categoría "Servicios financieros" en el JSON. Lo dejé tal cual porque el JSON es la fuente de datos, pero se lo señalaría a Mercadeo.
- Los enlaces de redes sociales apuntan a `#`, como permite el brief.

## Qué mejoraría con más tiempo

- Buscador de texto libre (por nombre del punto o barrio) además del selector, y filtrar puntos por servicio ("¿dónde compro SOAT?").
- Botón "Cómo llegar" con enlace a Google Maps y "Usar mi ubicación" para ordenar los puntos por cercanía.
- Enviar el formulario a un backend o servicio real, con protección anti-spam.
- Logo oficial en SVG optimizado y service worker para que la página funcione sin conexión.
- Pruebas automáticas de las validaciones y revisión con Lighthouse y un lector de pantalla real.
