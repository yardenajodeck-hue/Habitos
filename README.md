# Rastreador de Hábitos

Pequeña aplicación web para agregar y rastrear hábitos diarios en el mes actual.

Cómo usar:

- Abrir `index.html` en tu navegador.
- En la columna izquierda, escribe el nombre del hábito y elige un color, luego pulsa `Agregar`.
- Selecciona un hábito con `Ver` para abrir su checklist mensual.
- Marca los días completados con el checkbox; los datos se guardan en `localStorage` del navegador.
- En `Progreso mensual` verás el porcentaje completado por hábito.

Notas:

- La app funciona sin servidor y persiste datos en el equipo mediante `localStorage`.
- Para pruebas más fiables, abre `index.html` con un servidor local (ej. `npx http-server` o similar).

Exportar / importar datos:

- En la columna izquierda, la sección "Exportar / Importar" permite descargar el archivo `habits.json` con tus datos.
- Para recuperar datos: selecciona un archivo JSON válido y pulsa `Cargar JSON`. El import reemplaza los hábitos actuales por los del archivo.
- Si tu navegador soporta la File System Access API, el botón "Guardar archivo" te permitirá guardar directamente en disco.

También puedes exportar/importar manualmente desde DevTools (Application → Local Storage) con la clave `habits_v1`.
