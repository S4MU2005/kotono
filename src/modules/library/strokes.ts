export type Point = readonly [x: number, y: number];

/** Lado da área de escrita, em unidades do desenho: o traço acompanha qualquer tamanho e densidade de tela. */
export const PAD_SIZE = 100;

/** Converte a posição do ponteiro para a área de escrita, sem sair das bordas. */
export function toPad(clientX: number, clientY: number, box: { left: number; top: number; width: number; height: number }): Point {
  const scale = (v: number, start: number, size: number) => (size <= 0 ? 0 : Math.round(Math.min(1, Math.max(0, (v - start) / size)) * PAD_SIZE * 100) / 100);
  return [scale(clientX, box.left, box.width), scale(clientY, box.top, box.height)];
}

/** Caminho SVG suave: curvas pelos pontos médios. Um toque só vira um ponto. */
export function strokePath(points: readonly Point[]): string {
  if (points.length === 0) return "";
  const [x0, y0] = points[0];
  if (points.length === 1) return `M${x0} ${y0}l0.01 0`;
  let d = `M${x0} ${y0}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const [nx, ny] = points[i + 1];
    d += `Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
  }
  const [lx, ly] = points[points.length - 1];
  return `${d}L${lx} ${ly}`;
}
