export const qrScannerPage = `<!doctype html>
<html lang="uz">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>QR-kod skaneri</title>
    <style>
      body { font: 16px system-ui, sans-serif; margin: 0 auto; max-width: 640px; padding: 24px; }
      button { cursor: pointer; font: inherit; padding: 10px 16px; }
      video { background: #111; margin-top: 16px; max-width: 100%; width: 100%; }
      pre { background: #f2f2f2; overflow-wrap: anywhere; padding: 16px; white-space: pre-wrap; }
    </style>
  </head>
  <body>
    <h1>QR-kod skaneri</h1>
    <p id="status">Kamerani yoqib, QR-kodni ko‘rsating.</p>
    <button id="start" type="button">Skanerlashni boshlash</button>
    <video id="camera" autoplay muted playsinline hidden></video>
    <h2>QR ichidagi token</h2>
    <pre id="result">Hali QR-kod skanerlanmadi.</pre>
    <script>
      const startButton = document.getElementById('start');
      const statusText = document.getElementById('status');
      const video = document.getElementById('camera');
      const result = document.getElementById('result');
      let stream;

      function stopCamera() {
        if (stream) {
          stream.getTracks().forEach((track) => track.stop());
          stream = undefined;
        }
        video.srcObject = null;
        video.hidden = true;
        startButton.disabled = false;
      }

      async function scanFrame(detector) {
        if (!stream) return;
        try {
          if (video.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA) {
            const codes = await detector.detect(video);
            if (codes.length && codes[0].rawValue) {
              result.textContent = codes[0].rawValue;
              statusText.textContent = 'QR-kod muvaffaqiyatli o‘qildi.';
              stopCamera();
              return;
            }
          }
        } catch (error) {
          statusText.textContent = 'QR-kodni o‘qib bo‘lmadi: ' + error.message;
          stopCamera();
          return;
        }
        if (stream) requestAnimationFrame(() => scanFrame(detector));
      }

      startButton.addEventListener('click', async () => {
        if (!('BarcodeDetector' in window)) {
          statusText.textContent = 'Brauzeringiz QR skanerlashni qo‘llab-quvvatlamaydi. Chrome yoki Edge’dan foydalaning.';
          return;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          statusText.textContent = 'Kameraga kirish uchun sahifani localhost yoki HTTPS orqali oching.';
          return;
        }
        startButton.disabled = true;
        result.textContent = 'QR-kod kutilmoqda...';
        try {
          const detector = new BarcodeDetector({ formats: ['qr_code'] });
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: 'environment' } },
            audio: false
          });
          video.srcObject = stream;
          video.hidden = false;
          await video.play();
          statusText.textContent = 'QR-kodni kamera oldiga tuting.';
          requestAnimationFrame(() => scanFrame(detector));
        } catch (error) {
          statusText.textContent = 'Kamerani ishga tushirib bo‘lmadi: ' + error.message;
          stopCamera();
        }
      });
    </script>
  </body>
</html>`;
