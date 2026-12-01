// Use Safari's native image decoder (including HEIC where supported).
export async function compressEventImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Photo decoding timed out. Try a smaller JPEG.")), 15000);
      img.onload = () => {clearTimeout(timer);resolve();};
      img.onerror = () => {clearTimeout(timer);reject(new Error('Cannot decode this photo. For iPhone HEIC photos, try a JPEG or screenshot.'));};
      img.src = url;
    });
    const scale = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Photo conversion unavailable.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.8, 0.65, 0.5]) {
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
      if (!blob || blob.type !== 'image/jpeg' || !blob.size) throw new Error('Photo conversion failed. Select a JPEG photo.');
      if (blob.size <= 500 * 1024 || quality === 0.5) return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', {type: 'image/jpeg'});
    }
  } catch (error) {
    if (["image/jpeg", "image/png"].includes(file.type) && file.size <= 500 * 1024) return file;
    throw error;
  } finally { URL.revokeObjectURL(url); }
}
