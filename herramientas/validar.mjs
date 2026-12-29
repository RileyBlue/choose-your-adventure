// Revisa cada libro del catálogo: destinos que no existen, escenas sin salida,
// escenas inalcanzables, objetos requeridos que nunca se obtienen y finales imposibles.
// Uso: node herramientas/validar.mjs
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', 'libros');
const leer = f => JSON.parse(readFileSync(join(raiz, f), 'utf8'));
const TIPOS = ['secreto']; // opcional: los demás finales no llevan tipo
let errores = 0;

for (const id of leer('catalogo.json').libros) {
  const l = leer(`${id}.json`);
  const E = l.escenas, mal = [];
  if (!E[l.inicio]) mal.push(`inicio "${l.inicio}" no existe`);
  for (const [k, e] of Object.entries(E)) {
    if (!Array.isArray(e.texto) || !e.texto.length) mal.push(`${k}: sin texto`);
    if (e.final) {
      if (e.final.tipo !== undefined && !TIPOS.includes(e.final.tipo)) mal.push(`${k}: tipo de final desconocido "${e.final.tipo}"`);
      if (e.opciones?.length) mal.push(`${k}: es final y tiene opciones`);
      if (e.siguiente) mal.push(`${k}: es final y tiene "siguiente"`);
    } else if (e.siguiente) {
      if (!E[e.siguiente]) mal.push(`${k}: siguiente "${e.siguiente}" no existe`);
      if (e.opciones?.length) mal.push(`${k}: tiene "siguiente" y opciones a la vez`);
    } else if (!e.opciones?.length) mal.push(`${k}: no es final y no tiene opciones`);
    if (e.imagen && !l.ilustraciones?.[e.imagen]) mal.push(`${k}: ilustración "${e.imagen}" no existe`);
    for (const o of e.opciones || []) {
      if (!E[o.destino]) mal.push(`${k}: destino "${o.destino}" no existe`);
      if (o.requiere && !l.objetos?.[o.requiere]) mal.push(`${k}: objeto "${o.requiere}" no está en "objetos"`);
    }
  }
  // Recorrido de estados (escena + objetos) para saber qué se puede alcanzar de verdad.
  const vistos = new Set(), alcanzadas = new Set(), cola = [[l.inicio, []]];
  while (cola.length) {
    const [k, f] = cola.shift(), clave = k + '|' + f.join(',');
    if (vistos.has(clave) || !E[k]) continue;
    vistos.add(clave); alcanzadas.add(k);
    const ops = E[k].siguiente ? [{ destino: E[k].siguiente }] : E[k].opciones || [];
    for (const o of ops) {
      if (o.requiere && !f.includes(o.requiere)) continue;
      const nf = o.pone && !f.includes(o.pone) ? [...f, o.pone].sort() : f;
      cola.push([o.destino, nf]);
    }
  }
  for (const k of Object.keys(E)) if (!alcanzadas.has(k)) mal.push(`${k}: inalcanzable`);
  const fin = Object.keys(E).filter(k => E[k].final);
  for (const k of fin) if (![...vistos].some(v => v.startsWith(k + '|'))) mal.push(`${k}: final imposible`);
  const pasar = Object.values(E).filter(e => e.siguiente).length;
  const usadas = new Set(Object.values(E).map(e => e.imagen).filter(Boolean));
  for (const k of Object.keys(l.ilustraciones || {})) if (!usadas.has(k)) mal.push(`ilustración "${k}" sin usar`);
  console.log(`${mal.length ? '✗' : '✓'} ${l.titulo} — ${Object.keys(E).length} escenas, ${fin.length} finales, ${pasar} sin decisión, ${usadas.size} ilustraciones`);
  mal.forEach(m => console.log('   · ' + m));
  errores += mal.length;
}
process.exit(errores ? 1 : 0);
