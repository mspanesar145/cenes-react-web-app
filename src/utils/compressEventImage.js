import {imageDebug,fileInfo,errorInfo} from './imageUploadDebugger';
// Use Safari's native image decoder (including HEIC where supported).
export async function compressEventImage(file) {
  imageDebug('Compression started',fileInfo(file));
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    imageDebug('Decoding started');
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => (imageDebug("Decode timeout"), reject(new Error("Photo decoding timed out. Try a smaller JPEG."))), 15000);
      img.onload = () => {clearTimeout(timer);resolve();};
      img.onerror = () => {imageDebug("Decoder rejected image");clearTimeout(timer);reject(new Error('Cannot decode this photo. For iPhone HEIC photos, try a JPEG or screenshot.'));};
      img.src = url;
    });
    imageDebug('Decoded',`${img.naturalWidth}x${img.naturalHeight}`);
    const scale = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Photo conversion unavailable.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    imageDebug('Canvas drawing',`${canvas.width}x${canvas.height}`);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.8, 0.65, 0.5]) {
      imageDebug('JPEG encoding',`quality=${quality}`);
      const blob = await new Promise((resolve,reject) => { const timer=setTimeout(()=>{imageDebug('JPEG encoding timeout');reject(new Error('Photo encoding timed out'));},15000); canvas.toBlob(b=>{clearTimeout(timer);resolve(b);}, 'image/jpeg', quality); });
      imageDebug('JPEG result',`bytes=${blob?.size || 0}, type=${blob?.type || 'none'}`);
      if (!blob || blob.type !== 'image/jpeg' || !blob.size) throw new Error('Photo conversion failed. Select a JPEG photo.');
      if (blob.size <= 500 * 1024 || quality === 0.5) return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', {type: 'image/jpeg'});
    }
  } catch (error) {
    imageDebug("Compression failed",errorInfo(error));
    if (["image/jpeg", "image/png"].includes(file.type) && file.size <= 500 * 1024) {imageDebug("Using original small image");return file;}
    throw error;
  } finally { URL.revokeObjectURL(url); }
}
