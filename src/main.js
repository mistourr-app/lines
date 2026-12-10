import './app.js';

const env = document.querySelector('meta[name="app-env"]')?.content;
if (env === 'production' && 'serviceWorker' in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    const key = 'quiet-lines.sw-reload';
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch (error) {}
    location.reload();
  });

  navigator.serviceWorker
    .register('./sw.js')
    .then((registration) => registration.update())
    .catch((error) => {
      console.warn('Service worker not registered.', error);
    });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) return;
    navigator.serviceWorker
      .getRegistration()
      .then((registration) => registration?.update())
      .catch(() => {});
  });
}
