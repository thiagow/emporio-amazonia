// Reduz a foto no navegador (lado maior 1600 px, WebP) antes de enviar ao Storage.
export const TIPOS = ['image/jpeg', 'image/png', 'image/webp'];
export const LIMITE = 5 * 1024 * 1024;

export function checarArquivo(f: File): string | null {
  if (!TIPOS.includes(f.type)) return 'Use uma foto JPG, PNG ou WebP.';
  if (f.size > LIMITE) return 'A foto passa de 5 MB.';
  return null;
}

export async function reduzir(f: File, lado = 1600): Promise<Blob> {
  const img = await createImageBitmap(f);
  const k = Math.min(1, lado / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); // PNG transparente vira fundo branco, como as fotos do site
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, erro) => c.toBlob((b) => (b ? ok(b) : erro(new Error('Não foi possível converter a foto.'))), 'image/webp', 0.86));
}
