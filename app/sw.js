/* A tombstone, not a service worker.
 *
 * The review prototype that used to be deployed at this origin registered a
 * real service worker at ROOT SCOPE (`navigator.serviceWorker.register('sw.js')`
 * from its index.html). Every browser that ever opened that URL still has it
 * installed, and a registration outlives the deployment that created it -- it
 * keeps intercepting fetches for whatever is served here next, which is now
 * this app.
 *
 * Its own caching was network-first, so an online visitor would mostly be
 * fine. Offline, or on a flaky connection, it would hand them the cached
 * prototype shell instead of the app, and they would have no way to tell they
 * were looking at a frozen copy of something that no longer exists. That is
 * the stale-screen failure the prototype's own author wrote a comment warning
 * about; moving the deployment makes it possible again.
 *
 * Deleting sw.js is NOT enough. A 404 at the script URL does not uninstall a
 * registration, and the browser keeps serving the last good copy it has. The
 * only reliable way to remove a service worker is to answer that URL with one
 * that uninstalls itself, which is what this does: drop every cache the origin
 * holds, unregister, then reload any open tab so it is served by the network
 * instead of by a worker that is about to vanish.
 *
 * It must keep being served for as long as any browser might still hold the
 * old registration. It costs a few hundred bytes. Delete it only if the origin
 * changes.
 */
self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));
      await self.registration.unregister();
      const windows = await self.clients.matchAll({ type: 'window' });
      // Without this the tab that is open right now stays under the dying
      // worker until it is manually reloaded.
      windows.forEach((client) => client.navigate(client.url));
    })()
  );
});
