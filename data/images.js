// =====================================================================
//  Imágenes de personajes
// ---------------------------------------------------------------------
//  Hay dos formas de asignar imágenes (puedes combinarlas):
//
//  1) AUTOMÁTICA (recomendada): guarda las imágenes en la carpeta
//     IMAGE_FOLDER con el "slug" del personaje como nombre de archivo.
//     Ej: img/personajes/monkey-d-luffy.webp
//     El slug es el nombre en minúsculas, sin tildes y con guiones.
//     Si falta un archivo, se muestra el avatar con iniciales.
//
//  2) MANUAL: asigna una ruta o URL específica por nombre en
//     CHARACTER_IMAGES. Tiene prioridad sobre la automática.
//
//  Recomendación: imágenes cuadradas de ~160×160 px en .webp
//  (pesan poco y se ven nítidas en los recuadros de 78 px).
// =====================================================================

window.IMAGE_CONFIG = {
  auto: true,                       // false = solo usar CHARACTER_IMAGES
  folder: "img/personajes/",
  extension: ".webp",
};

window.CHARACTER_IMAGES = {
  // "Monkey D. Luffy": "img/personajes/luffy-gear5.webp",
  // "Roronoa Zoro": "https://mi-cdn.com/zoro.png",
};

// Devuelve la URL de imagen de un personaje (o null).
window.characterImage = function (c) {
  if (window.CHARACTER_IMAGES[c.name]) return window.CHARACTER_IMAGES[c.name];
  const cfg = window.IMAGE_CONFIG;
  return cfg.auto ? cfg.folder + c.slug + cfg.extension : null;
};
