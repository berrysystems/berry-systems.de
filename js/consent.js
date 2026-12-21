// Berry Systems – Einwilligung für Google Analytics 4.
// Ohne Zustimmung wird nichts von Google geladen. Consent Mode v2 steht dabei standardmäßig auf "denied".
// Die Wahl liegt nur im localStorage dieses Browsers (technisch notwendig, § 25 Abs. 2 TDDDG).
(function () {
  "use strict";
  var GA_ID = "G-GNTWL2KKE9";
  var KEY = "bs-consent-analytics";   // "granted" oder "denied"
  var loaded = false;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("consent", "default", {
    ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied",
    analytics_storage: "denied", functionality_storage: "denied", personalization_storage: "denied",
    security_storage: "granted"
  });

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* privater Modus: Banner erscheint wieder */ } }

  function loadGa() {
    if (loaded) return;
    loaded = true;
    // Nur Statistik. Werbung und Personalisierung bleiben abgelehnt.
    gtag("consent", "update", { analytics_storage: "granted" });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
    gtag("js", new Date());
    gtag("config", GA_ID);
  }

  function deleteGaCookies() {
    var host = location.hostname, parts = host.split("."), domains = ["", host];
    if (parts.length > 2) domains.push("." + parts.slice(-2).join("."));
    domains.push("." + host);
    document.cookie.split(";").forEach(function (c) {
      var name = c.split("=")[0].trim();
      if (name === "_ga" || name.indexOf("_ga_") === 0) {
        domains.forEach(function (d) {
          document.cookie = name + "=; Max-Age=0; path=/" + (d ? "; domain=" + d : "");
        });
      }
    });
  }

  var banner;
  function hideBanner() { if (banner) { banner.remove(); banner = null; } }
  function showBanner() {
    if (banner) return;
    var dsLink = document.documentElement.getAttribute("data-datenschutz") || "/datenschutz.html";
    banner = document.createElement("div");
    banner.className = "consent";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "Einwilligung in Statistik");
    banner.innerHTML =
      '<p>Darf ich mit Google Analytics zählen, wie diese Seite genutzt wird? Dabei werden Cookies gesetzt und ' +
      'Daten an Google übermittelt, auch in die USA. Ohne Ihre Zustimmung passiert nichts davon. ' +
      'Mehr in der <a href="' + dsLink + '">Datenschutzerklärung</a>.</p>' +
      '<div class="consent-actions"><button type="button" data-consent="denied">Ablehnen</button>' +
      '<button type="button" data-consent="granted">Zustimmen</button></div>';
    banner.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-consent]");
      if (!b) return;
      var v = b.getAttribute("data-consent");
      var before = read();
      write(v);
      hideBanner();
      if (v === "granted") loadGa();
      else if (before === "granted" || loaded) {   // Widerruf: Cookies löschen, Google-Skript durch Neuladen loswerden
        gtag("consent", "update", { analytics_storage: "denied" });
        deleteGaCookies();
        location.reload();
      }
    });
    document.body.appendChild(banner);
  }

  // Klicks auf E-Mail und Telefon als Ereignis, nur mit Zustimmung
  document.addEventListener("click", function (e) {
    if (!loaded) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href");
    if (href.indexOf("mailto:") === 0) gtag("event", "kontakt_email", { link_url: href.split("?")[0] });
    else if (href.indexOf("tel:") === 0) gtag("event", "kontakt_telefon", { link_url: href });
  });

  // Link "Cookie-Einstellungen" im Fuß öffnet das Banner wieder
  document.addEventListener("click", function (e) {
    var l = e.target.closest && e.target.closest("[data-consent-open]");
    if (!l) return;
    e.preventDefault();
    showBanner();
  });

  var choice = read();
  if (choice === "granted") loadGa();
  else if (choice !== "denied") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", showBanner);
    else showBanner();
  }
})();
