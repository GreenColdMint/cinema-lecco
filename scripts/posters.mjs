// Aggiunge a data.js l'indirizzo di locandina e immagine di sfondo da TMDB.
// Il token arriva SOLO dalla variabile d'ambiente TMDB_TOKEN (un segreto di GitHub Actions):
// non va mai scritto in questo file né in altri file del progetto.
import { readFile, writeFile } from "node:fs/promises";

const TOKEN = process.env.TMDB_TOKEN;
if (!TOKEN) {
  console.log("TMDB_TOKEN non impostato: nessuna locandina aggiornata.");
  process.exit(0);
}

const FILE = new URL("../data.js", import.meta.url);
const raw = await readFile(FILE, "utf8");
const marker = "window.CINEMA_DATA = ";
const start = raw.indexOf(marker);
if (start < 0) throw new Error("data.js: formato non riconosciuto");
const head = raw.slice(0, start + marker.length);
const data = JSON.parse(raw.slice(start + marker.length).trim().replace(/;\s*$/, ""));

const api = async (path, params) => {
  const url = new URL("https://api.themoviedb.org/3" + path);
  for (const [k, v] of Object.entries(params)) if (v != null && v !== "") url.searchParams.set(k, v);
  const res = await fetch(url, { headers: { Authorization: `Bearer ${TOKEN}`, accept: "application/json" } });
  if (!res.ok) throw new Error(`TMDB ${res.status} su ${path}`);
  return res.json();
};

const yearOf = f => (String(f.paese || "").match(/\d{4}/) || [])[0];
const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

async function find(f) {
  if (f.tmdb) return api(`/movie/${f.tmdb}`, { language: "it-IT" });
  const y = yearOf(f);
  const tries = [
    { query: f.t, year: y }, { query: f.ot, year: y },
    { query: f.t }, { query: f.ot },
  ].filter(t => t.query);
  for (const t of tries) {
    for (const yearKey of t.year ? ["primary_release_year", "year"] : [null]) {
      const params = { query: t.query, language: "it-IT", include_adult: "false" };
      if (yearKey) params[yearKey] = t.year;
      const r = await api("/search/movie", params);
      const list = (r.results || []).filter(m => m.poster_path);
      if (!list.length) continue;
      const want = norm(t.query);
      const exact = list.find(m => norm(m.title) === want || norm(m.original_title) === want);
      return exact || list[0];
    }
  }
  return null;
}

let changed = 0;
for (const [key, f] of Object.entries(data.FILMS || {})) {
  if (f.poster || f.poster === false) continue; // già trovata, oppure esclusa a mano
  try {
    const m = await find(f);
    if (m && m.poster_path) {
      f.poster = m.poster_path;
      if (m.backdrop_path) f.backdrop = m.backdrop_path;
      f.tmdb = m.id;
      changed++;
      console.log(`✓ ${f.t} → TMDB ${m.id} (${m.title}, ${(m.release_date || "").slice(0, 4)})`);
    } else {
      console.log(`– ${f.t}: nessuna locandina trovata`);
    }
  } catch (e) {
    console.log(`! ${f.t}: ${e.message}`);
  }
}

if (changed) {
  await writeFile(FILE, head + JSON.stringify(data, null, 1) + ";\n");
  console.log(`Aggiornati ${changed} film.`);
} else {
  console.log("Nessuna modifica.");
}
