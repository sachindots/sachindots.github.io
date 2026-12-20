// Counts downloads and outbound clicks as GoatCounter events.
// Page views and the ?ref=ig / ?ref=x / ?ref=yt source tags are counted by GoatCounter itself.
(() => {
  const KEY = "gc-source";
  const params = new URLSearchParams(location.search);
  const tagged = params.get("ref") || params.get("utm_source") || params.get("src") || params.get("source");
  try {
    if (tagged) sessionStorage.setItem(KEY, tagged);
  } catch (e) { /* storage blocked: events fall back to the browser's referrer */ }

  // Where this visit came from: the platform tag if the visitor arrived with one.
  const source = () => {
    try { return sessionStorage.getItem(KEY) || document.referrer; } catch (e) { return document.referrer; }
  };

  const send = (name, title) => {
    if (!window.goatcounter || !window.goatcounter.count) return;
    window.goatcounter.count({ path: name, title: title, referrer: source(), event: true });
  };

  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.hasAttribute("data-goatcounter-click")) return;
    let url;
    try { url = new URL(a.getAttribute("href"), location.href); } catch (err) { return; }
    const file = url.pathname.split("/").pop();
    if (url.host === location.host && (/\.pdf$/i.test(url.pathname) || url.pathname.startsWith("/assets/notes/"))) {
      // e.g. download-zero-to-fde-ep02-oop-free-notes.pdf, download-resume.pdf
      send("download-" + file, "Download: " + file);
    } else if (url.host && url.host !== location.host && /^https?:$/.test(url.protocol)) {
      // e.g. click-github.com, click-arimaops.tech
      send("click-" + url.host.replace(/^www\./, ""), "Link: " + url.href);
    }
  }, true);
})();
