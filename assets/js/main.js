/*
 * JavaScript senza dipendenze. Il sito si legge e si usa anche senza:
 * qui ci sono solo menu mobile, filtri dei corsi, mappa su richiesta e
 * comparsa graduale delle sezioni.
 */
(function () {
  "use strict";

  var radice = document.documentElement;
  radice.classList.add("js");
  var menoMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Menu mobile ---------- */
  var toggle = document.getElementById("nav-toggle");
  var menu = document.getElementById("nav-mobile");

  if (toggle && menu) {
    var impostaMenu = function (aperto) {
      menu.hidden = !aperto;
      toggle.setAttribute("aria-expanded", String(aperto));
    };
    toggle.addEventListener("click", function () {
      impostaMenu(menu.hidden);
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) impostaMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.hidden) {
        impostaMenu(false);
        toggle.focus();
      }
    });
    // Clic fuori, o Tab oltre l'ultima voce: il menu non resta sopra la pagina.
    var chiudiSeFuori = function (e) {
      if (!menu.hidden && !menu.contains(e.target) && !toggle.contains(e.target)) impostaMenu(false);
    };
    document.addEventListener("click", chiudiSeFuori);
    document.addEventListener("focusin", chiudiSeFuori);
    // Deve coincidere con il breakpoint del menu desktop in main.css.
    window.matchMedia("(min-width: 1100px)").addEventListener("change", function () {
      impostaMenu(false);
    });
  }

  /* ---------- Filtri dei corsi ---------- */
  var area = document.querySelector("[data-filtri]");
  if (area) {
    var pulsanti = Array.prototype.slice.call(area.querySelectorAll("[data-fascia]"));
    var voci = Array.prototype.slice.call(area.querySelectorAll("[data-fasce]"));
    var esito = area.querySelector("[data-esito]");
    var vuoto = area.querySelector("[data-vuoto]");
    var barra = area.querySelector(".filtri");
    var frequenza = document.getElementById("frequenza");

    var fasciaDaUrl = function () {
      var f = new URLSearchParams(location.search).get("fascia") || "";
      return pulsanti.some(function (p) { return p.dataset.fascia === f; }) ? f : "";
    };

    var applica = function (fascia) {
      var schede = 0;
      voci.forEach(function (v) {
        var mostra = !fascia || v.dataset.fasce.split(" ").indexOf(fascia) !== -1;
        v.hidden = !mostra;
        if (mostra && v.classList.contains("corso")) schede++;
      });
      var nome = "";
      pulsanti.forEach(function (p) {
        var attivo = p.dataset.fascia === fascia;
        p.setAttribute("aria-pressed", String(attivo));
        if (attivo) {
          nome = p.textContent;
          // Su smartphone la barra scorre: tiene visibile il filtro scelto.
          var fila = p.parentElement;
          fila.scrollLeft = p.offsetLeft - (fila.clientWidth - p.offsetWidth) / 2;
        }
      });
      esito.textContent = schede + (schede === 1 ? " corso" : " corsi") + (fascia ? " per: " + nome : "");
      vuoto.hidden = schede > 0;
      frequenza.hidden = schede === 0;
    };

    var indirizzo = function (fascia, ancora) {
      return location.pathname + (fascia ? "?fascia=" + fascia : "") + (ancora || "");
    };

    area.addEventListener("click", function (e) {
      var p = e.target.closest("[data-fascia]");
      if (p) {
        // Chi sta leggendo la frequenza ci resta; altrimenti si torna all'inizio del catalogo.
        var inFrequenza = frequenza.getBoundingClientRect().top < window.innerHeight / 2;
        var incollata = area.getBoundingClientRect().top < barra.getBoundingClientRect().top - 1;
        applica(p.dataset.fascia);
        history.pushState(null, "", indirizzo(p.dataset.fascia));
        if (inFrequenza && !frequenza.hidden) frequenza.scrollIntoView({ behavior: "auto" });
        else if (incollata) area.scrollIntoView({ behavior: "auto" });
        return;
      }
      // Dalla tabella alla scheda: se il filtro la nasconde, si torna a "Tutti".
      var link = e.target.closest('a[href^="#"]');
      var scheda = link && document.getElementById(link.getAttribute("href").slice(1));
      if (scheda && scheda.hidden) {
        applica("");
        history.replaceState(null, "", indirizzo(""));
      }
    });

    window.addEventListener("popstate", function () {
      applica(fasciaDaUrl());
    });
    applica(fasciaDaUrl());
  }

  /* ---------- Mappa su richiesta ----------
     Si carica solo un indirizzo di incorporamento di Google Maps (allowlist):
     con qualunque altro valore resta il link "Apri in Google Maps". */
  var mappa = document.querySelector("[data-mappa]");
  var mappaValida = function (indirizzo) {
    try {
      var u = new URL(indirizzo);
      return u.origin === "https://www.google.com" && u.pathname === "/maps/embed";
    } catch (e) {
      return false;
    }
  };
  if (mappa && mappaValida(mappa.dataset.mappa)) {
    var apri = mappa.querySelector("[data-mappa-apri]");
    apri.hidden = false;
    mappa.querySelector("[data-mappa-nota]").hidden = false;
    apri.addEventListener("click", function () {
      var iframe = document.createElement("iframe");
      // La mappa non può navigare la pagina né inviare moduli; può aprire
      // Google Maps in una nuova scheda. Il referrer è solo l'origine del sito.
      iframe.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox");
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.title = "Mappa della sede";
      iframe.src = mappa.dataset.mappa;
      iframe.tabIndex = 0;
      mappa.replaceChildren(iframe);
      iframe.focus();
    });
  }

  /* ---------- Barra mobile ----------
     In home resta nascosta finché si vedono gli stessi pulsanti nella hero. */
  var barraMobile = document.querySelector(".barra-mobile");
  var azioniHero = document.querySelector(".hero .azioni");
  if (barraMobile && azioniHero && "IntersectionObserver" in window) {
    new IntersectionObserver(function (voci) {
      barraMobile.classList.toggle("e-nascosta", voci[0].isIntersecting);
    }).observe(azioniHero);
  }

  /* ---------- Comparsa graduale ----------
     Nasconde solo ciò che è ancora sotto lo schermo, così nulla sparisce
     mentre lo si guarda e senza JavaScript è tutto visibile. */
  if ("IntersectionObserver" in window && !menoMovimento) {
    var osservatore = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) {
        if (v.isIntersecting) {
          v.target.classList.remove("in-attesa");
          osservatore.unobserve(v.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll("[data-reveal]").forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add("in-attesa");
        osservatore.observe(el);
      }
    });
  }
})();
