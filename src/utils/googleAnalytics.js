const preferenceKey = "techfren-analytics-preference";
const scriptId = "techfren-google-analytics";

const deniedConsent = {
  analytics_storage: "denied",
  ad_storage: "denied",
  ad_user_data: "denied",
  ad_personalization: "denied",
};

export function readAnalyticsPreference() {
  try {
    const preference = window.localStorage.getItem(preferenceKey);
    return preference === "allowed" || preference === "denied" ? preference : null;
  } catch {
    return null;
  }
}

export function setAnalyticsPreference(preference) {
  try {
    window.localStorage.setItem(preferenceKey, preference);
  } catch {
    // The choice still applies in the current tab when storage is unavailable.
  }
}

export function updateGoogleAnalytics(measurementId, allowed) {
  window[`ga-disable-${measurementId}`] = !allowed;

  const existingScript = document.getElementById(scriptId);
  if (!allowed) {
    if (existingScript) window.gtag("consent", "update", deniedConsent);
    return;
  }

  const grantedConsent = { ...deniedConsent, analytics_storage: "granted" };
  if (existingScript) {
    window.gtag("consent", "update", grantedConsent);
    return;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag("consent", "default", deniedConsent);
  window.gtag("consent", "update", grantedConsent);
  window.gtag("js", new Date());
  window.gtag("config", measurementId, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const script = document.createElement("script");
  script.id = scriptId;
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
  document.head.append(script);
}
