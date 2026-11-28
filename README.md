# NORDLYS TRAVEL CO. — web del trabajo

Web inmersiva en 3D para la agencia ficticia **Nordlys Travel Co.** (Digital Marketing Strategies).
Proyecto de Adriana, Silvia y Júlia.

## Qué hay dentro

| Página | Ruta |
|---|---|
| Home cinematográfica | `/` |
| Mapa 3D interactivo (rutas, Plan A / Plan B, días) | `/explore/` |
| Paquetes + comparador | `/journeys/` y `/journeys/<paquete>/` |
| Weather-Switch + Pasaporte digital 3D | `/weather-switch/` |
| Calendario y reserva demo | `/calendar/` |
| Stories e Reels | `/stories/` |
| Blog (5 artículos) | `/journal/` |
| About, FAQ, Contacto, Checkout demo | `/about/`, `/faq/`, `/contact/`, `/checkout/` |
| Estrategia de marketing (de la presentación) | `/strategy/` |
| 10 destinos con URL propia para compartir | `/destinations/<destino>/` |

## Cómo editar textos (lo más habitual)

1. Abre **`src/content.py`**: ahí están TODOS los textos, precios, destinos, rutas, artículos, stories y FAQ.
2. Cambia lo que quieras.
3. Ejecuta en la terminal, dentro de esta carpeta:

   ```bash
   python3 build.py
   ```

   Esto regenera todas las páginas HTML. No hace falta instalar nada.

- Diseño de cada página: `src/pages.py`
- Cabecera, pie y SEO: `src/layout.py`
- Estilos: `assets/css/style.css`
- Interactividad: `assets/js/` (`map3d.js` es el mapa 3D)

**No edites los `index.html` a mano**: se sobrescriben al ejecutar `build.py`.

## Verla en tu ordenador

```bash
python3 -m http.server 8765
```

Luego abre http://localhost:8765 (abrir el HTML con doble clic no funciona por los módulos JavaScript).

## Publicarla gratis con GitHub Pages

1. Sube esta carpeta a un repositorio de GitHub (mejor dentro de una *Organization* del grupo).
2. En el repositorio: **Settings → Pages → Branch: `main` / `(root)` → Save**.
3. En 1–2 minutos tendréis el enlace `https://<usuario-u-organizacion>.github.io/<repositorio>/`.
4. Copia ese enlace en `SITE["url"]` de `src/content.py`, ejecuta `python3 build.py` y súbelo otra vez
   (así se generan las etiquetas canonical / og:url y el `sitemap.xml`).

## Trabajar en grupo

- Antes de empezar: `git pull`. Al terminar: `git add -A && git commit -m "..." && git push`.
- Repartid secciones (por ejemplo una persona los artículos, otra los destinos…) para no editar a la vez lo mismo.

## Créditos

- Fotos y vídeos: [Pexels](https://www.pexels.com) (licencia gratuita, sin atribución obligatoria).
- Costa de Islandia: Natural Earth (dominio público).
- 3D: Three.js (MIT). Tipografías: Instrument Serif, Inter, Caveat (Google Fonts, OFL).

Nordlys Travel Co. es una marca ficticia. Precios, reseñas, reservas, checkout y el Pasaporte Digital son conceptos y demostraciones.
