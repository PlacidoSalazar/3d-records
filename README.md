# 50 juegos de Spectrum

Carrusel 3D de casetes con los 50 primeros juegos del [top 100 de Your Sinclair](https://worldofspectrum.net/archive/top-100/). Hecho con Astro y Three.js.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
```

- `src/data/juegos.js`: la lista. El orden es el del carrusel.
- `public/caratulas/`: `<id>.webp` es la carátula y `<id>-lomo.webp` el lomo. Si un juego no tiene imagen, se dibuja una.
- `src/scripts/casete.js`: el modelo de la caja y el casete, en milímetros.
- `src/scripts/carrusel.js`: movimiento, gestos y encuadre.
- `src/scripts/spectrum.js`: pantalla de carga y letra de 8×8.

Las carátulas proceden de [World of Spectrum](https://worldofspectrum.org) y pertenecen a sus respectivos autores y editoriales.
