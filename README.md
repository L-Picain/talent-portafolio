# Atlas Capital

Aplicacion web responsiva con estetica editorial para buscar acciones, ver graficos, leer noticias recientes, revisar metricas fundamentales y guardar empresas en un portafolio local.

## Ejecutar localmente

```bash
npm start
```

La aplicacion queda disponible en `http://localhost:3000`.

## Estructura

- `index.html`: pantalla principal de detalle de una accion.
- `portfolio.html`: empresas guardadas en el portafolio.
- `assets/css/styles.css`: sistema visual editorial.
- `assets/js/data.js`: datos simulados de empresas, metricas, noticias y precios.
- `assets/js/app.js`: interacciones, busqueda, grafica y portafolio con `localStorage`.
- `server.js`: servidor Node sin dependencias, listo para Railway.

## Publicar en Railway

1. Subir este proyecto a GitHub.
2. Crear un proyecto en Railway desde el repositorio.
3. Railway detecta `npm start` y usa la variable `PORT` automaticamente.
