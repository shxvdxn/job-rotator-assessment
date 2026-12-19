(function(){
"use strict";
const $ = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
const JOBS = window.JOB_ROTATOR_DATA || [];
const SKILLS = window.JOB_ROTATOR_SKILLS || [];
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ICONS = {
  Hospitality:'<path d="M3 18h18M5 18a7 7 0 0 1 14 0M12 8V6m-2 0h4"/>',
  Healthcare:'<path d="M12 21s-7-4.4-9-9.2C1.8 8 4 5 7 5c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3 0 5.2 3 4 6.8C19 16.600 12 21 12 21z"/>',
  Construction:'<path d="M3 18h18M5 18v-3a7 7 0 0 1 14 0v3M12 8V5"/>',
  Technology:'<rect x="4" y="5" width="16" height="11" rx="2"/><path d="M2 20h20"/>',
  Finance:'<path d="M3 10l9-6 9 6M5 10v8M9.500 10v8M14.500 10v8M19 10v8M3 20h18"/>',
  Support:'<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.500"/><rect x="17" y="14" width="4" height="6" rx="1.500"/>',
  Admin:'<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>'
};
const icon = (cat, s=22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[cat]||ICONS.Admin}</svg>`;

/* ---------- toast ---------- */
const toastEl = document.createElement("div");
toastEl.className = "toast"; toastEl.setAttribute("role","status"); toastEl.setAttribute("aria-live","polite");
document.body.appendChild(toastEl);
let tt;
window.toast = (m) => { toastEl.textContent = m; toastEl.classList.add("show"); clearTimeout(tt); tt = setTimeout(()=>toastEl.classList.remove("show"), 2800); };

/* ---------- nav ---------- */
const mb = $("#menuBtn"), nav = $("#nav");
if (mb && nav) {
  mb.addEventListener("click", () => { const o = nav.classList.toggle("open"); mb.setAttribute("aria-expanded", o); });
  $$("a", nav).forEach(a => a.addEventListener("click", () => { nav.classList.remove("open"); mb.setAttribute("aria-expanded","false"); }));
}

/* ---------- forms (front-end only, validated, honest about it) ---------- */
$$("form[data-demo]").forEach(f => {
  f.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;
    $$("[required]", f).forEach(el => {
      const err = el.closest(".field")?.querySelector(".err");
      let bad = !el.value.trim();
      if (!bad && el.type === "email") bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
      el.setAttribute("aria-invalid", bad);
      if (err) err.textContent = bad ? (el.type === "email" ? "Enter a valid email address." : "This field is required.") : "";
      if (bad) ok = false;
    });
    if (!ok) { $("[aria-invalid='true']", f)?.focus(); return; }
    const s = $(".status", f.parentElement) || $(".status", f);
    if (s) { s.hidden = false; s.textContent = f.dataset.demo; }
    f.reset();
    window.toast("Thanks — received.");
  });
});

/* ---------- HOME: live rotation board ---------- */
const qList = $("#queue");
if (qList) {
  const shifts = [
    {t:"Line Cook · Same-day cover", s:"Today 4:00–10:00 PM · $24/hr"},
    {t:"Front Desk · Rotating cover", s:"Tomorrow 8:00 AM–4:00 PM · $21/hr"},
    {t:"Float Nurse · Clinic cover", s:"Saturday 7:00 AM–3:00 PM · $36/hr"}
  ];
  const people = [
    ["Maya Thompson","Line cook · Food handler cert"],["Devon Campbell","Prep cook · Student plan"],
    ["Priya Patel","Hospitality · Standard plan"],["Luc Tremblay","Kitchen cover · Senior plan"]
  ];
  const WINDOW = 12;
  let si = 0, q, placed, left, timer;
  const title = $("#shiftTitle"), sub = $("#shiftSub"), msg = $("#boardMsg"), fill = $("#timerFill"), clock = $("#timerClock");
  const bPass = $("#passBtn"), bAcc = $("#acceptBtn"), bReset = $("#resetBtn");
  const reset = () => {
    q = people.slice(0,3).map((p,i)=>({n:i+1,name:p[0],role:p[1]}));
    placed = null; left = WINDOW; render(true); start();
  };
  const start = () => { clearInterval(timer); if (placed) return;
    timer = setInterval(() => { left--; if (left <= 0) pass(true); else tick(); }, 1000); tick(); };
  const tick = () => { clock.textContent = "0:" + String(Math.max(left,0)).padStart(2,"0");
    fill.style.transform = "scaleX(" + Math.max(left,0)/WINDOW + ")"; };
  const render = (first) => {
    const sh = shifts[si % shifts.length];
    title.textContent = sh.t; sub.textContent = sh.s;
    qList.innerHTML = q.map((m,i) => {
      const now = !placed && i === 0, done = placed && i === 0;
      return `<li class="ticket ${now?"now":""} ${done?"placed":""} ${m.moved?"moved":""}">
        <div class="tno" aria-hidden="true">#${m.n}</div>
        <div><h4>${esc(m.name)}</h4><p>${esc(m.role)}</p></div>
        <span class="state">${done?"Placed":now?"Offered now":"Waiting"}</span></li>`;
    }).join("");
    q.forEach(m => m.moved = false);
    msg.innerHTML = placed
      ? `<strong>${esc(placed.name)}</strong> said yes. The shift is filled and the next opening starts again from the line.`
      : `Offered to <strong>#${q[0].n} ${esc(q[0].name)}</strong>. If they pass or run out of time, it moves straight to the next ticket.`;
    bPass.disabled = bAcc.disabled = !!placed;
    tick();
  };
  function pass(auto){
    if (placed) return;
    const f = q.shift(); f.moved = true; q.push(f);
    left = WINDOW; render();
    window.toast(auto ? `${f.name} didn't respond in time — offer moved on.` : `${f.name} passed — offer moved to ${q[0].name}.`);
  }
  bPass.addEventListener("click", () => { pass(false); start(); });
  bAcc.addEventListener("click", () => { placed = q[0]; clearInterval(timer); render(); window.toast(`${placed.name} accepted the shift.`); });
  bReset.addEventListener("click", () => { si++; reset(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) clearInterval(timer); else start(); });
  reset();
}

/* ---------- HOME: flow toggle ---------- */
const flowBox = $("#flow");
if (flowBox) {
  const FLOWS = {
    seeker:[
      ["Build one profile","Add up to three skills and any certificates. More skills means more openings that fit."],
      ["Join the line","You take a place in line for every opening that matches. Your plan never changes your place."],
      ["Say yes, or pass","When it is your turn you get the offer first. Accept it, or pass and it moves to the next person."],
      ["Build your record","Each placement and reference is saved to your profile, so every job leads somewhere."]
    ],
    employer:[
      ["Register for free","Tell us about your team. Registering and posting openings costs nothing."],
      ["Post an opening","Same-day cover, a rotating shift or a permanent hire. Say what you need and when."],
      ["We offer it in order","The opening goes to the best-matched person first, then the next, until it is filled."],
      ["Meet your hire","Names are shared when someone says yes, with their record and references."]
    ]
  };
  const draw = (k) => { flowBox.innerHTML = FLOWS[k].map(s => `<li class="step"><h3>${s[0]}</h3><p>${s[1]}</p></li>`).join(""); };
  $$("#flowTabs button").forEach(b => b.addEventListener("click", () => {
    $$("#flowTabs button").forEach(x => x.setAttribute("aria-selected", x === b));
    draw(b.dataset.k);
  }));
  draw("seeker");
}

/* ---------- HOME: three-skill picker ---------- */
const pick = $("#pickChips");
if (pick) {
  let sel = [];
  const draw = () => {
    pick.innerHTML = SKILLS.map(s => `<button type="button" class="chip" aria-pressed="${sel.includes(s)}" data-s="${esc(s)}">${esc(s)}</button>`).join("");
    $$("#slots .slot").forEach((el,i)=>el.classList.toggle("on", i < sel.length));
    $("#slotText").textContent = sel.length + " of 3 skills chosen";
    const hits = JOBS.filter(j => j.skills.some(s => sel.includes(s)));
    $("#pickCount").textContent = sel.length ? hits.length : JOBS.length;
    $("#pickLabel").textContent = sel.length ? (hits.length === 1 ? "open role fits you" : "open roles fit you") : "open roles in total";
    const shown = sel.length ? hits : JOBS;
    $("#pickList").innerHTML = shown.slice(0,3).map(j => `<li>${esc(j.title)} · ${esc(j.location)}</li>`).join("");
    $("#pickGo").href = "jobs.html" + (sel.length ? "?skills=" + encodeURIComponent(sel.join(",")) : "");
    $$("button", pick).forEach(b => b.addEventListener("click", () => {
      const s = b.dataset.s;
      if (sel.includes(s)) sel = sel.filter(x => x !== s);
      else if (sel.length >= 3) { window.toast("A profile holds up to three skills. Remove one to add another."); return; }
      else sel.push(s);
      draw(); const nb = $(`[data-s="${CSS.escape(s)}"]`, pick); nb && nb.focus();
    }));
  };
  draw();
}

/* ---------- HOME: featured roles ---------- */
const feat = $("#featured");
if (feat) {
  feat.innerHTML = JOBS.slice(0,4).map(j => `
    <a class="role" href="jobs.html?job=${encodeURIComponent(j.id)}">
      <div class="ico">${icon(j.category)}</div>
      <h3>${esc(j.title)}</h3><p class="co">${esc(j.company)}</p>
      <div class="row"><span class="tag ${j.type==="Rotational"?"tag-gold":""}">${esc(j.type)}</span><span class="tag">${esc(j.location)}</span></div>
      <div class="meta"><span>${esc(j.pay)}</span><span aria-hidden="true">→</span></div>
    </a>`).join("");
  const n = $("#roleTotal"); if (n) n.textContent = JOBS.length;
}

/* ---------- JOBS page ---------- */
const listEl = $("#list"), detailEl = $("#detail");
if (listEl && detailEl) {
  const params = new URLSearchParams(location.search);
  const SAVED = "jobRotatorSaved";
  const getSaved = () => { try { return JSON.parse(localStorage.getItem(SAVED) || "[]"); } catch(e){ return []; } };
  const putSaved = (a) => { try { localStorage.setItem(SAVED, JSON.stringify(a)); } catch(e){} };
  let saved = getSaved();
  const st = { q: params.get("q") || "", type:"ALL", cat:"ALL", remote:false, savedOnly:false, sort:"newest",
    skills: (params.get("skills")||"").split(",").filter(s => SKILLS.includes(s)).slice(0,3), sel: params.get("job") || null };
  const qInput = $("#q"), typeSel = $("#type"), catSel = $("#cat"), sortSel = $("#sort"), remoteBtn = $("#remote"), savedBtn = $("#savedOnly");
  qInput.value = st.q;
  [...new Set(JOBS.map(j=>j.type))].forEach(t => typeSel.insertAdjacentHTML("beforeend", `<option>${esc(t)}</option>`));
  [...new Set(JOBS.map(j=>j.category))].forEach(t => catSel.insertAdjacentHTML("beforeend", `<option>${esc(t)}</option>`));
  const hits = (j) => j.skills.filter(s => st.skills.includes(s)).length;

  const filtered = () => {
    const q = st.q.trim().toLowerCase();
    let a = JOBS.filter(j => {
      if (st.remote && !j.remote) return false;
      if (st.savedOnly && !saved.includes(j.id)) return false;
      if (st.type !== "ALL" && j.type !== st.type) return false;
      if (st.cat !== "ALL" && j.category !== st.cat) return false;
      if (st.skills.length && !hits(j)) return false;
      if (q && !(`${j.title} ${j.company} ${j.location} ${j.category} ${j.type} ${j.skills.join(" ")}`).toLowerCase().includes(q)) return false;
      return true;
    });
    a.sort((x,y) => st.skills.length && hits(y)-hits(x) ? hits(y)-hits(x)
      : st.sort === "oldest" ? x.postedTs-y.postedTs : st.sort === "title" ? x.title.localeCompare(y.title) : y.postedTs-x.postedTs);
    return a;
  };

  const drawChips = () => {
    $("#chips").innerHTML = SKILLS.map(s => `<button type="button" class="chip" aria-pressed="${st.skills.includes(s)}" data-s="${esc(s)}">${esc(s)}</button>`).join("");
    $("#skillCount").textContent = st.skills.length + " of 3 chosen";
    $("#clearSkills").hidden = !st.skills.length;
    $$("#chips .chip").forEach(b => b.addEventListener("click", () => {
      const s = b.dataset.s;
      if (st.skills.includes(s)) st.skills = st.skills.filter(x => x !== s);
      else if (st.skills.length >= 3) return window.toast("A profile holds up to three skills. Remove one to add another.");
      else st.skills.push(s);
      drawChips(); render();
    }));
  };

  const ahead = (id) => { let h = 0; for (const c of id) h = (h*31 + c.charCodeAt(0)) >>> 0; return 1 + h % 9; };

  const drawDetail = (j) => {
    if (!j) { detailEl.innerHTML = `<div class="empty"><h3>No matching roles</h3><p>Try clearing a filter or searching for something else.</p></div>`; return; }
    const sv = saved.includes(j.id), pos = ahead(j.id);
    detailEl.innerHTML = `
      <span class="tag">${esc(j.category)}</span>
      <h2>${esc(j.title)}</h2><p class="co">${esc(j.company)}</p>
      <div class="meta-grid">
        <div><span>Location</span><strong>${esc(j.location)} · ${esc(j.mode)}</strong></div>
        <div><span>Job type</span><strong>${esc(j.type)}</strong></div>
        <div><span>Pay</span><strong>${esc(j.pay)}</strong></div>
        <div><span>Posted</span><strong>${esc(j.posted)}</strong></div>
      </div>
      <div class="det-actions">
        <button class="btn btn-primary" id="applyBtn">Join the line for this role</button>
        <button class="btn btn-ghost" id="saveBtn" aria-pressed="${sv}">${sv ? "Saved ✓" : "Save"}</button>
        <button class="btn btn-ghost" id="linkBtn">Copy link</button>
      </div>
      <div class="line-card"><div class="tno" aria-hidden="true">#${pos}</div>
        <p><strong>Where you would stand (sample).</strong> If you joined now, ${pos-1 === 0 ? "you would be first in line" : (pos-1) + " matching " + (pos-1===1?"member":"members") + " would be offered this role before you"}. Your plan never changes your place.</p></div>
      <div class="dsec"><h3>Skills this role uses</h3><div>${j.skills.map(s => `<span class="pill ${st.skills.includes(s)?"hit":""}">${st.skills.includes(s)?"✓ ":""}${esc(s)}</span>`).join("")}</div></div>
      <div class="dsec"><h3>About the role</h3><p>${esc(j.summary)}</p></div>
      <div class="dsec"><h3>What you will bring</h3><ul>${j.requirements.map(r=>`<li>${esc(r)}</li>`).join("")}</ul></div>
      <div class="dsec"><h3>Similar roles</h3>${JOBS.filter(x=>x.id!==j.id && (x.category===j.category||x.company===j.company)).slice(0,3)
        .map(x=>`<button class="sim-link" data-id="${esc(x.id)}"><div><strong>${esc(x.title)}</strong><span>${esc(x.company)} · ${esc(x.location)}</span></div><span aria-hidden="true">→</span></button>`).join("")}</div>`;
    $("#applyBtn").onclick = () => { $("#applyFor").textContent = j.title + " · " + j.company; $("#applyStatus").hidden = true; modal.classList.add("open"); $("#an").focus(); };
    $("#saveBtn").onclick = () => toggleSave(j.id);
    $("#linkBtn").onclick = async () => {
      const u = location.origin + location.pathname + "?job=" + encodeURIComponent(j.id);
      try { await navigator.clipboard.writeText(u); window.toast("Link copied."); } catch(e){ window.toast("Copy this: ?job=" + j.id); }
    };
    $$(".sim-link", detailEl).forEach(b => b.onclick = () => { st.sel = b.dataset.id; render(); detailEl.scrollTop = 0; });
  };

  const toggleSave = (id) => {
    saved = saved.includes(id) ? saved.filter(x => x !== id) : saved.concat(id);
    putSaved(saved); window.toast(saved.includes(id) ? "Saved." : "Removed from saved."); render();
  };

  function render(){
    const a = filtered();
    if (!a.some(j => j.id === st.sel)) st.sel = a[0] && a[0].id;
    $("#count").textContent = a.length + (a.length === 1 ? " role" : " roles") + (st.skills.length ? " matching your skills" : " found");
    $("#savedN").textContent = saved.length;
    remoteBtn.setAttribute("aria-pressed", st.remote); savedBtn.setAttribute("aria-pressed", st.savedOnly);
    listEl.innerHTML = a.map(j => `
      <div style="position:relative;padding-top:${st.skills.length?"8px":"0"}">
        ${st.skills.length ? `<span class="match">${hits(j)} of ${st.skills.length} skills match</span>` : ""}
        <button class="job" data-id="${esc(j.id)}" aria-current="${j.id===st.sel}">
          <h3>${esc(j.title)}</h3><p class="co">${esc(j.company)}</p>
          <div class="row"><span class="tag">${esc(j.location)}</span><span class="tag ${j.type==="Rotational"?"tag-gold":""}">${esc(j.type)}</span><strong style="font-size:.9rem">${esc(j.pay)}</strong></div>
          <p class="posted">Posted ${esc(j.posted)}</p></button>
        <button class="save" data-save="${esc(j.id)}" aria-pressed="${saved.includes(j.id)}" aria-label="Save ${esc(j.title)}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="${saved.includes(j.id)?"currentColor":"none"}" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg></button>
      </div>`).join("") || `<div class="empty"><h3>No matching roles</h3><p>Try clearing a filter.</p></div>`;
    $$(".job", listEl).forEach(b => b.onclick = () => { st.sel = b.dataset.id; render(); if (innerWidth < 1020) detailEl.scrollIntoView({behavior:"smooth", block:"start"}); });
    $$("[data-save]", listEl).forEach(b => b.onclick = () => toggleSave(b.dataset.save));
    drawDetail(JOBS.find(j => j.id === st.sel));
    const u = new URL(location.href);
    st.skills.length ? u.searchParams.set("skills", st.skills.join(",")) : u.searchParams.delete("skills");
    if (st.sel) u.searchParams.set("job", st.sel); else u.searchParams.delete("job");
    try { history.replaceState(null, "", u); } catch(e){}
  }

  qInput.addEventListener("input", () => { st.q = qInput.value; render(); });
  typeSel.addEventListener("change", () => { st.type = typeSel.value; render(); });
  catSel.addEventListener("change", () => { st.cat = catSel.value; render(); });
  sortSel.addEventListener("change", () => { st.sort = sortSel.value; render(); });
  remoteBtn.addEventListener("click", () => { st.remote = !st.remote; render(); });
  savedBtn.addEventListener("click", () => { st.savedOnly = !st.savedOnly; render(); });
  $("#clearSkills").addEventListener("click", () => { st.skills = []; drawChips(); render(); });

  const modal = $("#applyModal");
  const closeM = () => modal.classList.remove("open");
  $("#closeModal").onclick = closeM;
  modal.addEventListener("click", e => { if (e.target === modal) closeM(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeM(); });
  $("#applyForm").addEventListener("submit", e => {
    e.preventDefault();
    const em = $("#ae");
    if (!$("#an").value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim())) { window.toast("Add your name and a valid email."); return; }
    $("#applyStatus").hidden = false; e.target.reset();
    setTimeout(closeM, 1800);
  });
  drawChips(); render();
}
})();
