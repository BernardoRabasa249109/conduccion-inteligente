/**
 * Imágenes propias de Blockly (zoom, centrar, papelera, comentarios y el cursor de borrar).
 *
 * Blockly las busca en una carpeta «media»; si no se le indica una, las pide a
 * blockly-demo.appspot.com, que ya no las sirve (404): los botones salían rotos.
 * El simulador es un solo archivo que funciona sin internet, así que las
 * imágenes van incluidas (copiadas de blockly/media, licencia Apache 2.0; la hoja
 * de iconos en un tono claro para el fondo oscuro) y se colocan en cuanto Blockly
 * crea cada elemento.
 */
import deleteIcon from "../assets/blockly/delete-icon.svg?url";
import foldoutIcon from "../assets/blockly/foldout-icon.svg?url";
import handClosed from "../assets/blockly/handclosed.cur?url";
import handDelete from "../assets/blockly/handdelete.cur?url";
import resizeHandle from "../assets/blockly/resize-handle.svg?url";
import sprites from "../assets/blockly/sprites.svg?url";

/** Vite no conoce el tipo de los .cur: se marca como icono para que valga de cursor. */
const cursor = (url: string) => url.replace(/^data:application\/octet-stream;/, "data:image/x-icon;");

const FILES: Record<string, string> = {
  "sprites.png": sprites,
  "delete-icon.svg": deleteIcon,
  "foldout-icon.svg": foldoutIcon,
  "resize-handle.svg": resizeHandle,
  "handdelete.cur": cursor(handDelete),
  "handclosed.cur": cursor(handClosed),
};

/**
 * Carpeta «media» que se pasa a Blockly. Es un data: URL vacío: el navegador no
 * hace ninguna petición con él, y cada ruta se cambia por la imagen incluida.
 */
export const BLOCKLY_MEDIA = "data:,blockly-media/";

const XLINK = "http://www.w3.org/1999/xlink";

/** La imagen incluida que corresponde a una ruta de Blockly (o null si no es suya). */
export function mediaUrl(path: string | null): string | null {
  if (!path?.startsWith(BLOCKLY_MEDIA)) return null;
  return FILES[path.slice(BLOCKLY_MEDIA.length)] ?? null;
}

function fixImages(root: Element) {
  const images = root.localName === "image" ? [root] : root.querySelectorAll("image");
  for (const img of images) {
    const a = mediaUrl(img.getAttribute("href"));
    if (a) img.setAttribute("href", a);
    const b = mediaUrl(img.getAttributeNS(XLINK, "href"));
    if (b) img.setAttributeNS(XLINK, "xlink:href", b);
  }
}

/** Cambia las rutas del CSS que Blockly inyecta (una sola vez por página). */
function fixCss() {
  const style = document.getElementById("blockly-common-style");
  if (!style?.textContent?.includes("data:,blockly-media/")) return;
  // Blockly escribe url(ruta) con y sin comillas: se reescribe el url(…) entero, entre comillas.
  style.textContent = style.textContent.replace(/url\((["']?)data:,blockly-media\/([\w.-]+)\1\)/g, (all, _q: string, file: string) =>
    FILES[file] ? `url("${FILES[file].replace(/"/g, "%22")}")` : all,
  );
}

/**
 * Llamar antes de Blockly.inject con el contenedor: corrige lo que se crea al
 * inyectar y lo que aparece después (comentarios, papelera abierta…).
 */
export function watchBlocklyMedia(container: HTMLElement): () => void {
  const observer = new MutationObserver((records) => {
    for (const r of records) {
      if (r.type === "attributes") fixImages(r.target as Element);
      else for (const n of r.addedNodes) if (n instanceof Element) fixImages(n);
    }
  });
  observer.observe(container, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
  return () => {
    fixImages(container);
    fixCss();
  };
}
