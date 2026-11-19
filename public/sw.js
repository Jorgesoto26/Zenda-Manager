// Zenda Manager Service Worker (PWA Offline & Installable)
const CACHE_NAME = 'zenda-manager-pwa-v5';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json?v=2',
  '/pwa-icons/icon-192-v2.png',
  '/pwa-icons/icon-512-v2.png',
  '/pwa-icons/maskable-512-v2.png',
  '/pwa-icons/apple-touch-icon-v2.png',
  '/apple-touch-icon.png',
  '/apple-touch-icon-precomposed.png',
  '/favicon.ico',
  '/favicon.svg',
  '/assets/logo.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Intentar agregar los recursos uno por uno para que un fallo puntual no impida la instalación
      for (const asset of STATIC_ASSETS) {
        try {
          await cache.add(asset);
        } catch (err) {
          console.warn('SW cache item skip:', asset, err);
        }
      }
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  // Omitir esquemas no soportados (extensiones de Chrome, etc.)
  if (!url.protocol.startsWith('http')) return;

  // Omitir llamadas a Supabase y APIs dinámicas en vivo
  if (
    url.origin.includes('supabase.co') ||
    url.pathname.includes('/rest/v1/') ||
    url.pathname.includes('/auth/v1/') ||
    url.pathname.includes('/storage/v1/')
  ) {
    return;
  }

  // Omitir archivos internos de Vite en desarrollo
  if (
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/node_modules/') ||
    url.search.includes('?t=') ||
    url.search.includes('?import')
  ) {
    return;
  }

  // Navegación de páginas (HTML / rutas SPA de React Router)
  if (event.request.mode === 'navigate' || event.request.destination === 'document') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              if (event.request.url.startsWith('http')) {
                cache.put(event.request, clone).catch(() => {});
              }
            });
          }
          return response;
        })
        .catch(async () => {
          const cached = (await caches.match('/index.html')) || (await caches.match('/'));
          if (cached) return cached;
          return new Response(
            '<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Zenda Manager — Sin Conexión</title><meta name="viewport" content="width=device-width, initial-scale=1.0"></head><body style="text-align:center;padding:50px 20px;font-family:sans-serif;background:#0f172a;color:#f8fafc;"><div style="max-width:400px;margin:0 auto;background:#1e293b;padding:30px;border-radius:16px;border:1px solid #334155;"><h2>Sin conexión a Internet</h2><p style="color:#94a3b8;font-size:14px;">Zenda Manager requiere conexión a Supabase para cargar datos en tiempo real. Verifica tu red e intenta nuevamente.</p><button onclick="window.location.reload()" style="background:#2563eb;color:#fff;border:none;padding:10px 20px;border-radius:8px;font-weight:bold;cursor:pointer;margin-top:10px;">Reintentar</button></div></body></html>',
            { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        })
    );
    return;
  }

  // Recursos estáticos (estilos, scripts, imágenes, fuentes)
  event.respondWith(
    caches.match(event.request).then(async (cached) => {
      if (cached) return cached;
      try {
        const response = await fetch(event.request);
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            if (event.request.url.startsWith('http')) {
              cache.put(event.request, clone).catch(() => {});
            }
          });
        }
        return response;
      } catch {
        return new Response('', { status: 404, statusText: 'Not Found' });
      }
    })
  );
});
