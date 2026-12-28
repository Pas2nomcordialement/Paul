// Objectifs 2027 : calculs et affichage. Aucune écriture ici, index.html s'occupe de la base.
export const PERIODES = { semaine: 'cette semaine', mois: 'ce mois', annee: 'sur l\'année' };

const lundi = day => { const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.toISOString().slice(0, 10); };

// valeur sur la période en cours : somme des entrées du journal { 'AAAA-MM-JJ': n }
export function valeur(g, today) {
  const debut = g.periode === 'semaine' ? lundi(today) : g.periode === 'mois' ? today.slice(0, 7) + '-01' : '';
  return Object.entries(g.log || {}).reduce((s, [d, n]) => s + (d >= debut && d <= today ? n : 0), 0);
}
export const pct = (g, today) => g.cible > 0 ? Math.min(100, Math.round(valeur(g, today) / g.cible * 100)) : 0;
export function ajoute(g, today, n) {
  const log = { ...(g.log || {}) };
  const v = Math.max(0, (log[today] || 0) + n);
  if (v) log[today] = v; else delete log[today];
  return log;
}

const texteValeur = (g, t) => g.cible > 0 ? `${valeur(g, t)} / ${+g.cible}` : `${valeur(g, t)} / ?`;
const sousTitre = (g, t, esc) => `${esc(g.unite)} ${PERIODES[g.periode]}${g.cible > 0 ? '' : ' · cible à définir'}`;

// anneau de l'accueil + un bouton par objectif
export function hero(goals, sel, today, anim, esc, col) {
  if (!goals.length) return '';
  const g = goals.find(x => x.id === sel) || goals[0], p = pct(g, today), c = col[g.pole];
  return `<div class="card goal">
    <div style="display:flex;gap:14px;align-items:center">
      <svg width="104" height="104" viewBox="0 0 120 120" role="img" aria-label="${esc(g.titre)} : ${p} %" style="flex:0 0 104px">
        <circle cx="60" cy="60" r="50" fill="none" stroke="var(--card2)" stroke-width="12"/>
        ${p ? `<circle class="${anim ? 'arc' : ''}" cx="60" cy="60" r="50" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round" stroke-dasharray="314.16" stroke-dashoffset="${(314.16 * (1 - p / 100)).toFixed(1)}" transform="rotate(-90 60 60)"/>` : ''}
        <text x="60" y="68" text-anchor="middle" fill="var(--text)" font-family="JetBrains Mono,monospace" font-size="22" font-weight="600">${p} %</text>
      </svg>
      <div style="flex:1;min-width:0"><div class="kicker" style="color:var(--muted)">OBJECTIF</div>
        <div style="font-weight:600;font-size:16px;margin-top:4px">${esc(g.titre)}</div>
        <div class="mono" style="font-size:20px;font-weight:600;color:${c};margin-top:4px">${texteValeur(g, today)}</div>
        <div class="muted" style="font-size:12px">${sousTitre(g, today, esc)}</div></div>
    </div>
    <div class="gbtns">${goals.map(x => `<button data-gsel="${esc(x.id)}" aria-pressed="${x.id === g.id}" aria-label="${esc(x.titre)}" style="color:${col[x.pole]};${x.id === g.id ? `border-color:${col[x.pole]};background:var(--card2)` : ''}">${esc(x.court)}</button>`).join('')}
      <button class="plus" data-gplus="${esc(g.id)}" aria-label="Ajouter 1 à ${esc(g.titre)}">+1</button></div></div>`;
}

export function liste(goals, today, anim, esc, col) {
  return `<div class="sec"><h2>Objectifs 2027</h2><button id="goalAdd" style="color:var(--accent);font-size:13px;padding:8px 0">+ Objectif</button></div>` +
    (goals.length ? '' : '<div class="empty">Aucun objectif pour le moment.</div>') +
    goals.map(g => `<div class="card">
      <div style="display:flex;justify-content:space-between;gap:8px"><b style="font-weight:600">${esc(g.titre)}</b><span class="mono" style="color:${col[g.pole]};white-space:nowrap">${texteValeur(g, today)}</span></div>
      <div class="muted" style="font-size:12px;margin-top:2px">${sousTitre(g, today, esc)}</div>
      <div class="prog" style="margin-top:8px"><div class="${anim ? 'grow' : ''}" style="width:${pct(g, today)}%;background:${col[g.pole]}"></div></div>
      <div style="display:flex;gap:8px;margin-top:10px"><button class="btn main" style="flex:1;height:44px" data-gplus="${esc(g.id)}">+1</button>
        <button class="btn ghost" style="width:56px;height:44px" data-gminus="${esc(g.id)}" aria-label="Retirer 1">−1</button>
        <button class="btn ghost" style="height:44px;padding:0 14px" data-gedit="${esc(g.id)}">Modifier</button></div></div>`).join('');
}
