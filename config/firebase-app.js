export const firebaseConfig = {
  apiKey: "AIzaSyA6-iuYJIMfPYykCps797wKgpr6w7Z2NHA",
  authDomain: "casamento-ana-gabriel-2d0a5.firebaseapp.com",
  projectId: "casamento-ana-gabriel-2d0a5",
  storageBucket: "casamento-ana-gabriel-2d0a5.firebasestorage.app",
  messagingSenderId: "965174156571",
  appId: "1:965174156571:web:f8bb7370f3e2a9045f47be",
};

// Preencha somente a chave pública do site após registrar o aplicativo no App Check.
const appCheckSiteKey = "";

export async function initializeWeddingAppCheck(app) {
  if (!appCheckSiteKey) return;
  const { initializeAppCheck, ReCaptchaV3Provider } = await import(
    "https://www.gstatic.com/firebasejs/11.10.0/firebase-app-check.js"
  );
  initializeAppCheck(app, {
    provider: new ReCaptchaV3Provider(appCheckSiteKey),
    isTokenAutoRefreshEnabled: true,
  });
}
