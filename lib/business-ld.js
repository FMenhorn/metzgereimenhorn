// Strukturierte Daten (schema.org) für Google: Adresse, Öffnungszeiten, Schließzeiten.
// Speist sich aus site.json/seo.json; ungültige CMS-Eingaben werden übersprungen.
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const toMin = (t) => {
  const r = /^\s*(\d{1,2})[.:](\d{2})/.exec(t || "");
  return r ? +r[1] * 60 + +r[2] : null;
};
const toTime = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const parseInterval = (text) => {
  const p = String(text).split(/[–-]/).map(toMin);
  return p.length === 2 && p[0] !== null && p[1] !== null ? p : null;
};
const isIso = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d));

module.exports = function businessLd(site, seo, now = new Date()) {
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(now);
  const week = DAYS.map(() => []);
  const openingHours = [];
  for (const h of site.hours || []) {
    const days = h.days || [];
    for (const iv of (h.times || []).map(parseInterval).filter(Boolean)) {
      days.forEach((d) => week[d] && week[d].push(iv));
      openingHours.push({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: days.map((d) => DAYS[d]),
        opens: toTime(iv[0]),
        closes: toTime(iv[1]),
      });
    }
  }

  const special = [];
  const add = (from, to, iv) => special.push({
    "@type": "OpeningHoursSpecification",
    opens: toTime(iv[0]), closes: toTime(iv[1]), validFrom: from, validThrough: to,
  });
  for (const c of site.closures || []) {
    const from = String(c.from || "").slice(0, 10);
    const to = String(c.to || c.from || "").slice(0, 10);
    if (!isIso(from) || !isIso(to) || to < from || to < today) continue;
    const a = toMin(c.timeFrom), b = toMin(c.timeTo);
    if (a === null && b === null) { add(from, to, [0, 0]); continue; } // 00:00–00:00 = ganztägig zu
    const start = a === null ? 0 : a, end = b === null ? 1440 : b;
    for (let d = new Date(from), n = 0; n < 60 && d.toISOString().slice(0, 10) <= to; n++, d.setUTCDate(d.getUTCDate() + 1)) {
      const day = d.toISOString().slice(0, 10);
      const rest = week[d.getUTCDay()]
        .flatMap(([o, z]) => [[o, Math.min(z, start)], [Math.max(o, end), z]])
        .filter(([o, z]) => z > o);
      (rest.length ? rest : [[0, 0]]).forEach((iv) => add(day, day, iv));
    }
  }

  const ld = {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": seo.url + "/#metzgerei",
    name: site.shortName,
    legalName: site.name,
    description: "Metzgerei mit eigener Wurstküche, Wochenangeboten und Partyservice in " + site.address.city + ".",
    url: seo.url + "/",
    image: seo.url + seo.image,
    logo: seo.url + "/assets/images/mm-logo-swung-1024.png",
    telephone: site.phoneTel,
    faxNumber: site.fax,
    email: site.email,
    foundingDate: "1950",
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      postalCode: site.address.zip,
      addressLocality: site.address.city,
      addressRegion: "Bayern",
      addressCountry: "DE",
    },
    geo: { "@type": "GeoCoordinates", latitude: seo.lat, longitude: seo.lng },
    hasMap: site.mapUrl,
    openingHoursSpecification: openingHours,
  };
  if (special.length) ld.specialOpeningHoursSpecification = special;
  return JSON.stringify(ld).replace(/</g, "\\u003c");
};
