const CACHE_NAME = 'educacion-digital-v5';

// Lista de archivos esenciales que se guardan al instalar la app
const ARCHIVOS_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './licencias.js',
  './preguntas-cuarto.json',
  './preguntas-primero.json', 
  './preguntas-quinto.json',
  './preguntas-segundo.json',
  './preguntas-sexto.json',
  './preguntas-tercero.json',
  './imagenes/icon-192.png',
  './imagenes/icon-512.png',
  './imagenes/icono.png'  
];

// 1. INSTALACIÓN: Guarda los recursos iniciales sin fallar si alguno opcional falta
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const url of ARCHIVOS_CACHE) {
        try {
          await cache.add(url);
        } catch (err) {
          console.warn('No se pudo precachear (opcional):', url);
        }
      }
    })
  );
  self.skipWaiting();
});

// 2. ACTIVACIÓN: Elimina versiones viejas de caché automáticamente
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// 3. INTERCEPTACIÓN DE PETICIONES
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Ignorar enlaces externos (como los clics en banners)
  if (url.origin !== location.origin) return;

  // Estrategia NETWORK FIRST para HTML y JSON (siempre intenta traer preguntas nuevas)
  if (url.pathname.endsWith('.json') || url.pathname.endsWith('.html') || url.pathname === '/') {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          const clone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          return networkResponse;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Estrategia CACHE FIRST para imágenes, iconos y recursos estáticos
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request).then((networkResponse) => {
        const clone = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return networkResponse;
      });
    })
  );
});
