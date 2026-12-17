// Uploaded photo/poster ko check karke chhota JPEG (data URL) banata hai.

const ALLOWED = ['image/jpeg', 'image/png', 'image/webp'];

export function readImageFile(file, { maxSide = 1200, maxMB = 5 } = {}) {
  return new Promise((resolve) => {
    if (!file) return resolve({ ok: false, error: 'Please choose an image.' });
    if (!ALLOWED.includes(file.type)) return resolve({ ok: false, error: 'Only JPG, PNG or WEBP images are allowed.' });
    if (file.size > maxMB * 1024 * 1024) return resolve({ ok: false, error: `Image must be smaller than ${maxMB} MB.` });

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff'; // transparent PNG ka background
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve({ ok: true, dataUrl: canvas.toDataURL('image/jpeg', 0.86) });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ ok: false, error: 'That file is not a valid image.' });
    };
    img.src = url;
  });
}