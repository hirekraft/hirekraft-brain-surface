// ─────────────────────────────────────────────────────────────────────────────
// LOGIC AND STATE. No colour, size or spacing value appears in this file; those
// live entirely in skin.css. The aesthetic can be replaced without opening this.
//
// Reading is live. Every figure on the surface comes from one call to
// brain_shape(), which resolves the caller from their signed token. Nothing is
// cached and nothing is hand-typed. Where the brain holds no value, the surface
// says so — it never fills the gap with something plausible.
// ─────────────────────────────────────────────────────────────────────────────

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
// NO RAW ERROR TEXT ON ANY SCREEN (seat mail-views, 2026-10-27): every call to the brain and its functions passes through one
// wrapper that turns upstream error words into a plain sentence before any tab reads them (fill/plain.js). Installed below,
// before the first call.
import { installPlain, plainWords } from "./plain.js?v=2026-10-27-mail-views";
// ONE WAY THE SCREEN WRITES A DATE, and the one time zone (seat calendar-contacts, 2026-10-22): fill/dates.js.
import { fmtDate, zone, ownZone, TZ_KEY } from "./dates.js?v=2026-10-22-dates";
import { removeControl, readChooser } from "./sources.js?v=2026-11-14-day-one-fixes-3"; // remove a source, choose how older mail is read (seat sources-basics)
import { readSources, drawDrives, drawOrganize, drawGroup } from "./brainview.js?v=2026-11-14-day-one-fixes-3"; // Brain and Drives made legible (seat brain-and-drives, decision 1030); drawGroup for the engine room's pages (seat brain-tab-room)
import { initRoom, drawRoom, openPage as roomPage, closePage as roomClose, pageOpen as roomPageOpen } from "./brainroom.js?v=2026-12-12-fix-four-bugs"; // the Brain tab's running view (seat brain-tab-room, decision 1086)
function srcDeps() { return { sb, el, escape, badgeLine, fmtWindow, refreshBrain, readEstimate }; }
// BRAIN AND DRIVES FROM ONE READING (seat brain-and-drives, 2026-10-28, decision 1030): sources_view, asked once per brain
// reading (fresh) and shared by the counts, the Sources list, the count under Brain's heading and the Drives tab.
function viewDeps() {
  return { sb, el, reveal, isOwner: () => !!shape?.viewer?.all_access,
    openMailbox: (key) => { userMoved = true; chooseMailbox(key); goto('s-lens', 'email'); },
    removeControl: (key, name) => removeControl(key, name, srcDeps()),
    readChooser: (key, name, kind) => readChooser(key, name, srcDeps(), kind),
    choose: () => stageDrivePicker(driveAccountKey()),
    act: (r, details, btn) => sourceAct(r, details, btn) };
}
// THE NEEDS YOU PRESS DOES WHAT THE BRAIN SAYS IT DOES (seat sources-loop, 2026-11-03). sources_view now sends act with every
// row; this used to send every label except "Choose..." to the connect page, so "Start reading it" on a Meet-notes line and
// "Sign in again" on a line whose sign-in was borrowed went to the connect page and straight back: a loop. The brain's stored
// test sources_needs_you_selftest checks every Needs you line has an act whose press reaches a state that is not Needs you.
async function sourceAct(r, details, btn) {
  const a = r.act;
  if (a === 'resume' || a === 'use_mine') {
    const was = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.classList.add('working', 'no-late'); btn.textContent = a === 'resume' ? 'Starting' : 'Switching to your sign-in'; }
    try {
      const { data, error } = await sb.rpc(a === 'resume' ? 'source_resume' : 'source_use_my_signin', { p_source_key: r.source_key });
      if (error) throw error;
      if (!data?.ok) { if (btn) { btn.disabled = false; btn.classList.remove('working', 'no-late'); btn.textContent = data?.note ?? was; } return; }
      say(`${r.name}: ${data.note}`);
      await refreshBrain();
    } catch (e) {
      if (btn) { btn.disabled = false; btn.classList.remove('working', 'no-late'); btn.textContent = `It did not start: ${plainWords(String(e?.message ?? e))}`; }
    }
    return;
  }
  if (a === 'sign_in') {
    const restore = () => { if (btn) btn.textContent = r.action; };
    if (btn) btn.textContent = 'Opening Google';
    if (String(r.source_key).startsWith('gmail:')) {
      const addr = String(r.source_key).slice(6);
      return beginConnect(GMAIL, 'individual', addr, btn, restore, addr);
    }
    const drive = PICKERS.drives.options.find((o) => o.type === 'drive');
    return beginConnect(drive, 'individual', null, btn, restore);
  }
  if (a === 'connect') { userMoved = true; return openConnect(r.group); }
  // choose (how far back) and forget (Remove) live in the row's Details; no act at all opens Details too, never the
  // connect page, so a line the brain cannot name a press for shows its sentence instead of looping.
  return details(a === 'forget');
}
function drawBrain(fresh) {
  const d = viewDeps();
  // seat brain-status-2 (2026-11-06): the counts and the Sources list of the retired #brain-old are no longer drawn; the room
  // (fill/brainroom.js) shows the same sources_view rows in its squares and side panels.
  if ($('#s-drives') && !$('#s-drives').hidden) drawDrives($('#drives-places'), d);
  // seat brain-status-build (decision 1110): the room reads on every reading, not only when Brain is open, because the
  // masthead Brain button and the line under the tabs show its state on every screen. A page open in the side panel is
  // left as it is.
  if (!roomPageOpen()) { room(); drawRoom(fresh); }
}
import { onBrainChange } from "../doorbell.js";
// The Mail tab (seat mail-redesign, 2026-10-07). Its token moves with this file's own.
import { initMail, drawMail, chooseMailbox, askFromMailBar, findMail, clearFind, doFromBox, mailScope, mailHints, openEmail, mailReading } from "./mail.js?v=2026-11-18-move-rule";
import { initWords } from "./words.js?v=2026-10-29-thinkrooms-3"; // the screen in her language, the switch beside her name (seat language-and-nudge)
import { initLooks } from "./looks.js?v=2026-10-29-looks"; // the Look switch beside the language switch (seat looks, decision 1036)
import { initHead, headOut } from "./head.js?v=2026-11-14-ready-alive"; // the header, cleaned up: her initial opens name, Language, Look, Settings, Sign Out (seat setup-clean, decision 1172.1)
import { initWorking } from "./working.js?v=2026-11-14-day-one-fixes-3"; // all running work, one small indicator in the header (seat work-indicator, decision 1152 point 1)
import { initBox, drawBox, speakAnswer, startThought } from "./box.js?v=2026-11-14-tabs-style";
import { initThoughts, thoughtFromBox, keepThought, thoughtOnEmail, afterAnswer, afterCall, loadThoughts, openComposer } from "./thoughts.js?v=2026-11-14-day-one-fixes-3"; // the Thinkrooms tab (seat thinkrooms-a; first built as Thoughts by seat thoughtgram)
import { initWatches, showWatches, watchFromBox } from "./watches.js?v=2026-11-14-tabs-style"; // the Tool tells her first (seat watches)
import { attachOutputs } from "./outputs.js?v=2026-11-14-tabs-style";
import { initWorkTab, drawOpenWork, countOpenWork, findOrder, orderTop, orderAnchor, hello as workHello, draftCard } from "./work.js?v=2026-11-14-tabs-style"; // Work's own pages: Open work, an order's details, the greeting (seat work-tab)
import { foundCard } from "./find.js?v=2026-11-18-who-is-on-it"; // find first, then work on what was found (seat find-first)
import { closeCard } from "./close.js?v=2026-11-14-tabs-style"; // the month-end check, corrected cell by cell (seat month-end)
import { initPanel, loadPanel, setLive } from "./security.js?v=2026-11-14-day-one-fixes-3"; import { showSubtabs, followHash, reveal } from "./subtabs.js?v=2026-10-27-people-and-access"; import { initPeople, loadPeople } from "./people.js?v=2026-11-14-day-one-fixes-3"; // sub-tab row and People and access (seat people-and-access)
import { initChats, loadChats, connectPart } from "./chats.js?v=2026-12-15-chats-current"; // Chats tab (seat chat-import)
import { initMoney, loadMoney } from "./money.js?v=2026-11-14-day-one-fixes-3"; // Money tab (seat runway)
import { initProfile, loadProfile } from "./profile.js?v=2026-11-14-day-one-fixes-3"; // what the Tool thinks the business is (seat know-the-business)

// WHICH BRAIN (seat any-brain round 2, 2026-11-05, decision 1097 shape A): the address and the public key come from
// fill/brain.js, the one place the screen learns its brain (the business she signed in to through the one door). They
// were written out here for HireKraft until now. The key is public by design: it names the project, it grants nothing.
// All authority is in the JWT. Nothing remembered and no stored sign-in: she goes to sign in. A brain that no longer
// opens: its reason, drawn before any tab.
import { resolveBrain, drawNoBrain } from "./brain.js?v=2026-11-14-tabs-style";
const BRAIN = await (async () => {
  const r = await resolveBrain();
  if (r.ok) return r.brain;
  const back = "../login/?next=" + encodeURIComponent("fill/" + location.search + location.hash);
  if (r.reason === "none") location.replace(back); else drawNoBrain(r.words, back + "&again=1");
  return new Promise(() => {});   // nothing below runs
})();
const SUPABASE_URL = BRAIN.url;
const PUBLISHABLE_KEY = BRAIN.key;
{ const span = document.querySelector(".wordmark span"); if (span && !span.textContent.trim()) span.textContent = BRAIN.name; }   // business_name() below has the last word, as before

// THE FRONT DOOR (seat front-door, 2026-10-13; Alex on a phone never signed in saw the tabs drawn and
// "permission denied for function brain_shape"). (1) With no session she is sent to sign in, and back to
// the tab she asked for after, before anything is read or drawn. (2) Every database call goes through
// doorFetch, the one client every tab is handed: a refusal for want of a session becomes the signed-out
// line in the masthead, any other permission refusal a plain sentence. No screen shows the database's words.
let signedIn = false;
installPlain();
const signinHref = () => "../login/?next=" + encodeURIComponent("fill/" + location.search + location.hash);
const REFUSED = new RegExp("permission denied|jwt|not authenticated|42501|PGRST30", "i");
async function doorFetch(input, init) {
  const r = await fetch(input, init);
  if ((r.status !== 401 && r.status !== 403) || !String(input?.url ?? input).includes("/rest/v1/")) return r;
  const body = await r.clone().json().catch(() => null);
  if (!body || !REFUSED.test(`${body.code ?? ""} ${body.message ?? ""}`)) return r;
  // A token the brain calls expired (PGRST301/303) is a session that has ended, same as no session at all.
  const ended = !signedIn || new RegExp("jwt|PGRST30", "i").test(`${body.code ?? ""} ${body.message ?? ""}`);
  if (ended) showSignedOut();
  const message = ended ? "You are signed out." : "You do not have access to this.";
  return new Response(JSON.stringify({ code: body.code, message, details: null, hint: null }),
    { status: r.status, statusText: r.statusText, headers: { "content-type": "application/json" } });
}

const sb = createClient(SUPABASE_URL, PUBLISHABLE_KEY, {
  auth: { detectSessionInUrl: true, persistSession: true, autoRefreshToken: true, flowType: "pkce" },
  global: { fetch: doorFetch },
});
{
  const { data } = await sb.auth.getSession();
  signedIn = !!data?.session;
  if (!signedIn) { location.replace(signinHref()); await new Promise(() => {}); }   // nothing below runs
}

const $ = (s, r = document) => r.querySelector(s);
const el = (t, c) => { const n = document.createElement(t); if (c) n.className = c; return n; };
const icon = (id, cls = "mark") =>
  `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;

let shape = null;   // the live reading, or null until it lands

// Mailbox rows, keyed by source key. Their words live in mailbox_state() on the
// brain rather than here: the wording IS the design on this screen, and a wording
// change should cost a migration, not a redeploy of a lens.
let mailboxes = new Map();
let mbxError = null;

// ── the six groups are known before any data arrives, so the frame can be drawn
//    immediately and the reading can land into reserved space without moving it.
const GROUPS = [
  { key: "email",    label: "Email",             icon: "i-mail" },
  { key: "drives",   label: "Drives & Folders",  icon: "i-drive" },
  { key: "calendar", label: "Calendar",          icon: "i-cal" },
  { key: "contacts", label: "Contacts",          icon: "i-people" },
  { key: "systems",  label: "Systems",           icon: "i-system" },
  { key: "loose",    label: "Loose Files",       icon: "i-loose" },
];

// ── what can actually be connected today. `wired` is not a guess: it reflects
//    which source types have OAuth configured on this project. Anything not
//    wired says so instead of offering a button that cannot work.
const PICKERS = {
  // ONE FIELD, NO PROVIDER TILES (Alex, HQ 6 2026-09-27, reaffirmed 2026-10-06; built by
  // seat connect-by-address 2026-10-08). The Google / Microsoft / Yahoo / Enter your
  // address tiles are retired: she types her address and the Tool works out the provider.
  email: {
    head: "Connect Your Email", sub: "Type your email address. You sign in on their page, not here.",
    address: true,
  },
  drives: {
    head: "Which drive?", sub: "Your files stay where they are. Nothing is moved or reorganised.",
    options: [
      { name: "Google Drive", type: "drive", wired: true },
      { name: "OneDrive",     wired: false },
      { name: "Dropbox",      wired: false },
      { name: "Box",          wired: false },
    ],
  },
  calendar: {
    head: "Which calendar?", sub: "Meetings, and who was in them.",
    options: [{ name: "Google Calendar", wired: false, via: "google" }, { name: "Outlook Calendar", wired: false }],
  },
  contacts: {
    head: "Which directory?", sub: "So the people already known from mail can be checked against a list.",
    options: [{ name: "Google Contacts", wired: false, via: "google" }, { name: "Phone", wired: false }],
  },
  systems: {
    head: "Which system?", sub: "Each says on its own line whether the Tool keeps a copy, checked for changes every few minutes, or asks it at the moment you ask. Nothing is ever written back.",
    options: [{ name: "QuickBooks", type: "qbo", wired: true, account: true },
              { name: "Wise",       key: "wise", account: true },
              { name: "HubSpot",    key: "hubspot", account: true },
              { name: "CATS",       key: "cats", account: true },
              { name: "Mercury",    key: "mercury", account: true },
              { name: "Slack",      key: "slack", account: true },
              // seat systems-connect 2026-10-30 (decisions 1039, 1044): two more systems on the same connect-by-key path.
              { name: "Elastic Email", key: "elasticemail", account: true },
              { name: "WordPress",  key: "wordpress", account: true },
              // seat campaign-engine 2026-10-31 (decision 1050 (4)): its own owner-only Google sign-in, read only.
              { name: "Google Analytics and Search Console", gm: true, account: true }],
  },
  loose: {
    head: "Drop In Files", sub: "A one-off set of documents that does not live in a connected drive.",
    options: [], loose: true,
  },
};

// ── formatting ───────────────────────────────────────────────────────────────

// Both go through fill/dates.js (American, in the header's time zone). They used to follow the browser's language.
const fmtWindow = (iso) => iso ? fmtDate(iso, "when") : null;
const fmtDay = (iso) => iso ? fmtDate(iso, "day") : null;

// Health is stated in words. Healthy is quiet; anything else says what it is.
const HEALTH = {
  reading:     "reading live",
  behind:      "behind its schedule",
  paused:      "read before; nothing scheduled to read it again",
  never:       "connected, never read",
  refused:     "connected, but the last read was refused",
  unconnected: "not connected",
};
// The words above are the claim; these map them onto the skin's existing states so
// the new vocabulary introduces no new colour. "refused" and "never" used to both
// render as "read once, not on a schedule" -- a revoked source reading as a calm
// sentence -- which is why the derivation moved into the database.
const HEALTH_CLASS = {
  reading: "live", behind: "stalled", paused: "unread",
  never: "unread", refused: "stalled", unconnected: "off",
};

const escape = (s) => String(s ?? "").replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

// ── reading the brain ────────────────────────────────────────────────────────

// ARRIVAL COSTS ONE ROUND TRIP, NOT TWO. All three readings now start together.
// brain_shape does not feed readMailboxes or readDriveStates - neither of them
// touches `shape` - so awaiting it before starting them was a whole extra trip
// on every arrival, for no dependency.
//
// Navigation was never re-reading the brain: goto() only hides and shows
// sections and stages the connect screen once, openConnect stages a picker
// without reading, and drawMembers fetches nothing. This function runs twice by
// design, at boot and when the doorbell says something changed.
//
// Both helpers swallow their own errors and never reject, so starting them
// before the unbound check cannot produce an unhandled rejection. A signed-out
// caller spends two cheap gated calls whose results are then ignored.
// A reading's fingerprint: what the screen draws from it, without what she cannot see change (the reading's own
// timestamp, a walk's lease). Two readings with the same fingerprint draw the same screen (seat conversation-panel).
const UNSEEN_KEY = new RegExp('lease|^read_at$', 'i');
function readingPrint() {
  return JSON.stringify([shape, [...mailboxes.values()], [...driveStates.values()]],
    (k, v) => (k && UNSEEN_KEY.test(k) ? undefined : v));
}
let lastPrint = null;

// Returns true when it drew, false when the new reading draws nothing new (onlyIfChanged), so the caller knows.
let claimTried = false;
// A READING THAT DOES NOT ANSWER HAS FAILED (seat ready-never-spins, 2026-11-11). The opening screen waited on these three with no
// limit, so one request that never came back left the Tool on its holding state for good. Now the brain's shape has OPEN_WAIT_MS
// to answer and is then treated as every other failed reading (the lens carries the failure; the next reading recovers); the
// mailbox and drive states have the same limit and are then left unasserted, as when they fail.
const OPEN_WAIT_MS = 8000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function readBrain(opts = {}) {
  const tree = $("#tree");
  try {
    const mbx = readMailboxes();
    const drv = readDriveStates();
    const sides = Promise.race([Promise.all([mbx, drv]), sleep(OPEN_WAIT_MS)]);
    const { data, error } = await Promise.race([sb.rpc("brain_shape"), sleep(OPEN_WAIT_MS).then(() => ({ error: new Error("your brain did not answer within " + OPEN_WAIT_MS / 1000 + " seconds") }))]);
    if (error) throw error;

    if (data?.state === "unbound") {
      // AN INVITED PERSON'S FIRST SIGN-IN (seat people-and-access, decision 1028): the brain binds this sign-in to
      // the invitation when the confirmed email matches it (identity_claim), once, and the reading is asked again.
      if (!claimTried) {
        claimTried = true;
        try { const { data: c } = await sb.rpc("identity_claim"); if (c?.ok && !c.already) return readBrain(opts); }
        catch (_) { /* not switched on, or not invited: unbound, as before */ }
      }
      renderState("unbound"); routeOnState("unbound"); return true;
    }

    shape = data;
    await sides;
    const print = readingPrint();
    if (opts.onlyIfChanged && print === lastPrint) {
      // Nothing she can see changed: only the time of the reading moves.
      const line = $("#live-state .quiet");
      if (line) line.textContent = `Read live from your brain at ${fmtWindow(shape.read_at)}. Every figure above comes from that reading.`;
      return false;
    }
    lastPrint = print;
    renderWho();
    fillTree();
    fillAttention();
    drawBrain(true);   // Brain's counts and Sources, and Drives when open: one reading, sources_view (seat brain-and-drives)
    fillRecognition();
    fillAdoptable();
    renderState("live");
    routeOnState("live");
    return true;
  } catch (e) {
    // Never fabricate and never hang. Say the reading did not come back. Signed out is not a failure.
    if (!signedIn) { showSignedOut(); lastPrint = null; return true; }
    renderState("unreachable", e?.message ?? String(e));
    routeOnState("unknown");
    lastPrint = null;
    return true;
  } finally {
    if (tree) tree.setAttribute("aria-busy", "false");
  }
}

// Never falls back to the old vocabulary when it fails. A row that cannot say its
// state says that, rather than borrowing a sentence from somewhere else that might
// happen to be reassuring.
async function readMailboxes() {
  mailboxes = new Map();
  mbxError = null;
  try {
    const { data, error } = await sb.rpc("mailbox_state");
    if (error) throw error;
    for (const r of data ?? []) mailboxes.set(r.source_key, r);
  } catch (e) {
    mbxError = e?.message ?? String(e);
  }
}

// Remembered so a source tab can say whether the reading is still coming, failed,
// or found nobody signed in, rather than guessing from an empty list.
let readingState = null;
function renderState(state, detail) {
  readingState = state;
  const box = $("#live-state");
  const who = $("#whoami");
  if (box) box.innerHTML = "";
  const b = el("div", "banner");
  if (state !== "live") headOut();   // signed out or not read: what is written into #whoami below stays in plain sight in the header (seat setup-clean)

  if (state === "live") {
    b.className = "quiet";
    b.textContent = `Read live from your brain at ${fmtWindow(shape.read_at)}. `
      + `Every figure above comes from that reading.`;
  } else if (state === "signedout") {
    b.className = "banner bad";
    b.innerHTML = `You are signed out. <a class="out-btn" href="${escape(signinHref())}">Sign in</a>`;
    who.innerHTML = `<span class="quiet">signed out</span> <a class="out-btn" href="${escape(signinHref())}">Sign in</a>`;
    blankSkeletons("signed out");
  } else if (state === "unbound") {
    b.className = "banner bad";
    b.innerHTML = `This browser is not signed in to a brain identity, so there is nothing to show. `
      + `Nothing is hidden and nothing has failed — an unsigned request resolves to nobody. `
      + `<a href="../login/">Sign in</a> and this fills in.`;
    who.innerHTML = `<span class="quiet">not signed in</span>`;
    blankSkeletons("nothing to read");
  } else {
    b.className = "banner bad";
    b.textContent = "The brain could not be reached just now, so nothing above is filled in. "
      + "This is the reading failing, not the sources being empty. "
      + (detail ? `Reported: ${detail}` : "");
    who.innerHTML = `<span class="quiet">reading unavailable</span>`
      + `<br><span class="m-nav">we could not read your source list`
      + `${detail ? ` &mdash; ${escape(detail)}` : ""}</span>`;
    blankSkeletons("could not reach");
  }
  if (box) box.appendChild(b);
  // Every reading ends here, so an open source tab is redrawn from it (seat tool-tabs), EXCEPT a tab whose screen
  // keeps its own state (seat conversation-panel, round 4; Alex 2026-10-13: the Contacts card "is somehow always
  // reloading"). Those draw on tab entry only; a reading may refresh what beside them comes from the reading.
  if ($('#s-lens') && !$('#s-lens').hidden) { if (lensKey in OWN_STATE) OWN_STATE[lensKey](); else drawLens(); }
}

// A placeholder that never resolves would be a spinner that lies. When the read
// fails, the reserved space says why instead of breathing forever.
function blankSkeletons(word) {
  document.querySelectorAll("#tree [data-shape]").forEach((cell) => {
    cell.innerHTML = `<span class="state unread"><span class="dot"></span>${word}</span>`;
  });
}

function renderWho() {
  const v = shape.viewer;
  // THE CUSTOMER'S OWN NAME IN THE MASTHEAD, as she writes it (seat conversation-panel, Alex 2026-10-12), from the
  // brain's business_name(). Until that read exists on this brain the masthead keeps its text; nothing is guessed.
  sb.rpc('business_name').then(({ data, error }) => {
    const span = document.querySelector('.wordmark span');
    if (!error && typeof data === 'string' && data.trim() && span) span.textContent = data.trim();
  }).catch(() => { /* the read is not there yet: the masthead stays as it was */ });
  $("#whoami").innerHTML = `<b translate="no">${escape(v.name)}</b><br><span translate="no">${escape(v.role ?? "")}</span>`;
  initWords({ sb, url: SUPABASE_URL, key: PUBLISHABLE_KEY });   // the language switch beside her name (seat language-and-nudge)
  initLooks({ sb });   // the Look switch beside it, her look from the brain (seat looks)
  initHead({ name: v.name, role: v.role, settings: () => goto('s-settings'), signOut: () => sb.auth.signOut() });   // her initial opens all of the above, with Settings and Sign Out (seat setup-clean, decision 1172.1)
  initWorking({ sb });   // "Working: 2 things" in the header on every screen, from the one reading work_running (seat work-indicator)
  // seat brain-status-2: the heading "What is in it." left with the retired #brain-old.
  // The one-line count under the heading: what the reading itself lists, never recounted here.
  // seat brain-and-drives 2026-10-28: the count line is written by drawBrain from sources_view (one count everywhere, decision 1030).
  // The Tests and To test buttons left the customer's screen (seat brain-and-drives, decision 1030); #tests and #totest still open them.
  // What is new, said once by the consultant in the conversation (seat test-list round 2); nothing when nothing is new.
  import("./news.js?v=2026-11-14-ready-alive").then((N) => N.showNews({ sb, el, $, openPanel, owner: !!v.all_access, setupSaid: setupGate().p })).catch(() => {});
  // What her watches found since she last looked, said once in the conversation (seat watches); nothing when nothing is new.
  initWatches({ sb, el, $, openPanel });
  showWatches().catch(() => {});
  // A call that just ended: the consultant asks once whether to leave a thought on it (seat thoughtgram).
  afterCall().catch(() => {});
  // Owner tabs (Security, Money) are the owner's. Hidden is courtesy; the brain refuses anyone else.
  // 2026-10-12 seat runway: was a lookup of the Security tab by name, so a second owner tab would have shown to
  // everyone; now every TABS entry marked owner is hidden for anyone without all access.
  document.querySelectorAll('#tabs .tab').forEach((b) => { if (TABS.find((t) => t.key === b.dataset.tab)?.owner) b.hidden = !v.all_access; });
}

// ── the tree: structure first, then the reading lands into it ────────────────

function drawTreeFrame(sel = "#tree", pfx = "") {
  const tree = typeof sel === "string" ? $(sel) : sel;
  if (!tree) return;
  tree.innerHTML = "";
  for (const g of GROUPS) {
    const wrap = el("div", "grp");
    wrap.dataset.group = g.key;

    const row = el("button", "grp-row");
    row.type = "button";
    row.setAttribute("aria-expanded", "false");
    row.id = `row-${pfx}${g.key}`;
    row.innerHTML =
      `<span class="grp-label">${g.label}</span>` +
      `<span class="grp-shape" data-shape><span class="skel"></span></span>` +
      `<svg class="chev" width="14" height="14" aria-hidden="true"><use href="#i-chev"/></svg>`;

    const body = el("div");
    body.hidden = true;
    body.id = `body-${pfx}${g.key}`;
    row.setAttribute("aria-controls", body.id);

    row.addEventListener("click", () => toggle(g.key, pfx));
    wrap.append(row, body);
    tree.appendChild(wrap);
  }
}

// One lens, one reading. The prefix arguments survive so the renderer stays
// reusable, but there is only one set of groups now.
function groupsFor() { return shape?.groups ?? []; }

function fillTree(sel = "#tree", pfx = "") {
  const root = typeof sel === "string" ? $(sel) : sel;
  if (!root) return;
  for (const g of GROUPS) {
    const data = groupsFor(pfx).find((x) => x.key === g.key);
    const cell = $(`[data-group="${g.key}"] [data-shape]`, root);
    if (!data) { cell.innerHTML = `<span class="state unread">not tracked</span>`; continue; }

    if (!data.connected) {
      cell.innerHTML = `<span class="state unread"><span class="dot"></span>nothing connected</span>`;
      continue;
    }
    // The overview carries shape, aliveness and reach back — never a raw file count.
    // "Email - 6 mailboxes - reading live - back to Mar 2024".
    const total = data.members?.length ?? data.count;
    let alive;
    if (g.key === "drives" && driveStates.size) {
      // The same words the rows below use, and the same words the picker uses.
      const rows = [...driveStates.values()];
      const need = rows.filter((r) => r.state === "needs_signin" || r.state === "shut_out").length;
      const busy = rows.filter((r) => r.state === "filling").length;
      const ok   = rows.filter((r) => r.state === "ready").length;
      const unread = rows.filter((r) => r.state === 'unread').length;
      const failed = rows.filter((r) => r.state === 'failed').length;
      // 'gaps' (seat drive-coverage 2026-10-11): Google holds files the Tool has not seen or read.
      // Without this line a drive that is not fully read was counted nowhere in the summary.
      const gaps = rows.filter((r) => r.state === 'gaps').length;
      alive = [busy ? `${busy} reading now` : null,
               unread ? `${unread} not read yet` : null,
               failed ? `${failed} stopped` : null,
               gaps ? `${gaps} not fully read` : null,
               ok ? `${ok} up to date` : null,
               need ? `${need} need you` : null]
              .filter(Boolean).join(", ") || "none chosen yet";
    } else if (g.key === "email" && mailboxes.size) {
      // The group counts in the same words its own rows use. Two vocabularies for
      // one fact is how a summary starts disagreeing with the list below it.
      const rows = [...mailboxes.values()];
      // Counted from what happened to each mailbox (seat mail-lens, 2026-10-06). The
      // old count called every mailbox that did not need the person working, so a
      // mailbox never read once was counted as working.
      const count = (f) => rows.filter(f).length;
      const reading = count((r) => r.state === 'reading' || r.state === 'closed_to_you');
      const unread = count((r) => r.state === 'unread');
      const stopped = count((r) => r.state === 'stopped');
      const need = count((r) => r.needs_you);
      alive = [reading ? `${reading} reading` : null,
               unread ? `${unread} not read yet` : null,
               stopped ? `${stopped} stopped` : null,
               need ? `${need} need you` : null].filter(Boolean).join(', ') || 'state not recorded';
      // A mailbox row is keyed by its full source key on this screen, and the picker
      // keys drives by a bare id. Both lookups are explicit rather than assumed -
      // guessing one shape from the other is what labelled every live drive junk.
    } else if (g.key === "email" && mbxError) {
      alive = "state could not be read";
    } else {
      const live = data.live ?? (data.members ?? []).filter((m) => m.health === "reading").length;
      alive = data.kind === "reached"
        ? "Reached When Asked"
        : (live === total ? "all reading live"
           : live === 0 ? "none reading live" : `${live} of ${total} reading live`);
    }
    // "back to Mar 2024" - the month the memory reaches back to, not a full date.
    const span = data.span
      ? ` &middot; back to ${fmtDate(data.span, "month")}`
      : "";
    cell.innerHTML =
      `<span>${data.count} ${escape(data.noun)}</span> &middot; <span class="state">${alive}</span>`
      + span;
  }
}

function toggle(key, pfx = "") {
  const row = $(`#row-${pfx}${key}`);
  const body = $(`#body-${pfx}${key}`);
  const open = row.getAttribute("aria-expanded") === "true";
  row.setAttribute("aria-expanded", String(!open));
  body.hidden = open;
  if (!open) drawMembers(key, body, pfx);
}

// Level 2 — the members, expanded in place. Each carries its reading window.
function drawMembers(key, body, pfx = "") {
  body.innerHTML = "";
  const data = groupsFor(pfx).find((x) => x.key === key);

  if (!data) {
    body.innerHTML = `<p class="empty-note">This part of the brain has not been read in this `
      + `browser, so there is nothing to open yet.</p>`;
    return;
  }
  if (!data.connected) {
    const p = el("p", "empty-note");
    p.textContent = data.empty_note ?? "Nothing connected yet.";
    const b = el("button", "go");
    b.type = "button";
    b.textContent = `Connect ${data.label.toLowerCase()}`;
    b.addEventListener("click", () => openConnect(key));
    body.append(p, b);
    return;
  }

  // Without this the drive rows are a report on decisions nobody was ever asked
  // to make. The list below is the consequence of the choice; this is the choice.
  if (key === "drives") {
    const choose = el("button", "go");
    choose.type = "button";
    choose.textContent = "Choose What Comes In";
    choose.style.marginBottom = "1.2rem";
    choose.addEventListener("click", () => stageDrivePicker(driveAccountKey()));
    body.appendChild(choose);
  }

  // ADD A MAILBOX (seat sources-basics, 2026-10-23): the existing connect-by-address flow.
  if (key === "email") {
    const add = el("button", "go");
    add.type = "button";
    add.textContent = "Add a Mailbox";
    add.style.marginBottom = "1.2rem";
    add.addEventListener("click", () => openConnect("email"));
    body.appendChild(add);
  }
  const list = el("ul", "members");
  // Mailboxes from more than one company are grouped under their domain, so they are
  // told apart at a glance (Alex, 2026-10-06). One domain needs no heading.
  const domainOf = (m) => m.domain ?? String(m.full ?? '').split('@')[1] ?? '';
  const domains = key === 'email' ? new Set(data.members.map(domainOf)) : new Set();
  const members = domains.size > 1
    ? [...data.members].sort((a, b) => domainOf(a).localeCompare(domainOf(b)))
    : data.members;
  let lastDomain = null;
  for (const m of members) {
    if (domains.size > 1 && domainOf(m) !== lastDomain) {
      lastDomain = domainOf(m);
      const h = el('li', 'quiet');
      h.style.margin = '1rem 0 .3rem';
      h.textContent = lastDomain;
      list.appendChild(h);
    }
    const li = el("li");
    li.dataset.key = m.target ?? m.name;
    const btn = el("button", "member");
    btn.type = "button";

    // A system's own line below says when it was connected and last asked. The date window here read a
    // chunk span a live-read system never has, hence "no dates recorded" (seat systems-list, 2026-10-11).
    const from = key === 'systems' ? null : fmtWindow(m.window_from);
    const win = key === 'systems' ? '' : from
      ? `from ${from} &rarr; now`
      : `<span class="state unread">${m.health === 'never' ? 'nothing read yet' : 'no dates recorded for this source'}</span>`;
    const grants = m.grants && m.grants > 1 ? ` &middot; reachable by ${m.grants} people` : "";

    const nav = m.nav ? `<span class="m-nav">${escape(m.nav)}</span>` : "";
    btn.innerHTML =
      `<span class="m-name${m.named === false ? " unnamed" : ""}">${escape(m.full ?? m.name)}${grants}${nav}</span>` +
      `<span class="m-win">${win}</span>` +
      `<svg class="chev" width="14" height="14" aria-hidden="true"><use href="#i-chev"/></svg>`;

    btn.addEventListener("click", () => {
      // brain_shape has always carried `target` (the real source key) beside
      // `opens`, and the link ignored it - so every mailbox opened whatever the
      // mail lens defaults to. Clicking recruitment@ landed on alex@, which is
      // the worst possible version of wrong on a surface about whose mail is whose.
      // A mailbox opens in the Mail tab now; the July page at /mail/ is archived (seat
      // mail-redesign, 2026-10-07).
      if (key === 'email' && m.target && m.target.startsWith('gmail:')) {
        userMoved = true;
        chooseMailbox(m.target);
        goto('s-lens', 'email');
        return;
      }
      if (m.opens) {
        userMoved = true;
        location.href = m.target && m.target.startsWith("gmail:")
          ? `${m.opens}?mailbox=${encodeURIComponent(m.target)}`
          : m.opens;
        return;
      }
      drawConnectOffer(li, m, data);
    });
    li.appendChild(btn);

    const mb = key === "email"  ? mailboxes.get(m.target)
             : key === "drives" ? driveStateFor(m.target)
             : null;
    if (mb) {
      li.appendChild(mb.tone ? driveLine(mb) : mailboxLine(mb));
    } else if (key === "drives") {
      // No state for this row. That is a statement about OUR records, not about the
      // drive: it may be an old entry with no root, or something this screen cannot
      // account for. Either way it says it cannot say. The previous wording here
      // declared every one of them worthless, which is the failure a fallback must
      // never commit - asserting instead of admitting.
      const st = el("div", "state tone-plain");
      st.innerHTML = `<span class="dot"></span>Not one of the drives you chose &mdash; `
        + `an older record, kept until you decide about it`;
      li.appendChild(badgeLine(st, ['Not chosen', 'grey']));
    } else if (key === "email" && mbxError) {
      const st = el("div", "state stalled");
      st.innerHTML = `<span class="dot"></span>Its state could not be read just now `
        + `(${escape(plainWords(String(mbxError)))}), so this line is not a claim either way.`;
      li.appendChild(st);
    } else if (key === 'systems' || key === 'calendar' || key === 'contacts') {
      // seat sources-basics 2026-10-23: calendar and contacts are kept systems with their own walk line (the brain
      // used to send both groups as "Nothing connected yet" although both were read).
      li.appendChild(systemLine(m, data));
    } else {
      const st = el("div", `state ${HEALTH_CLASS[m.health] ?? ""}`);
      st.innerHTML = `<span class="dot"></span>${HEALTH[m.health] ?? m.health}`
        + (m.latest && m.health !== "reading" ? ` &middot; newest item ${fmtDay(m.latest)}` : "");
      li.appendChild(badgeLine(st, HEALTH_WORD[m.health]));
    }

    // REMOVE (seat sources-basics, 2026-10-23), owner only: the brain refuses anyone else.
    const removable = shape?.viewer?.all_access && ['email', 'drives', 'calendar', 'contacts'].includes(key)
      && (key === 'drives' ? driveStateFor(m.target)?.source_key : m.target);
    if (removable) li.appendChild(removeControl(removable, m.full ?? m.name, srcDeps()));

    list.appendChild(li);
  }
  body.appendChild(list);
}

// One drive, one line, the same sentence the picker shows. Where something needs a
// person it says so; where it does not, it is quiet.
// A mail member's target is a full source key; a drive member's is the bare Google
// id. Try what we are given and the two forms a drive key takes, rather than assume
// one group's shape from the other's.
function driveStateFor(target) {
  if (!target) return null;
  return driveStates.get(target)
      ?? driveStates.get(`drive:shared:${target}`)
      ?? driveStates.get(`drive:folder:${target}`)
      ?? null;
}

// ── ONE STATUS WORD PER LINE (seat conversation-panel, Alex 2026-10-12) ──────
// The word is chosen from the STATE the brain decided (drive_state, mailbox_state, brain_shape), never from a color,
// and green is used only where the brain says the thing is up to date. The brain's own sentence opens on click.
const DRIVE_WORD = {
  ready: ['Up to Date', 'green'], filling: ['Reading', 'blue'], gaps: ['Needs You', 'orange'],
  needs_signin: ['Needs You', 'orange'], shut_out: ['Needs You', 'orange'], paused: ['Needs You', 'orange'],
  unread: ['Not Read', 'grey'], failed: ['Stopped', 'orange'], behind: ['Behind', 'orange'],
  empty: ['Empty', 'grey'], stopped: ['Stopped', 'grey'], left_out: ['Not Read', 'grey'],
};
const MAIL_WORD = {
  reading: ['Reading', 'blue'], closed_to_you: ['Not Yours', 'grey'], unread: ['Not Read', 'grey'],
  stopped: ['Needs You', 'orange'], off: ['Off', 'grey'], not_yours: ['Not Yours', 'grey'],
};
const HEALTH_WORD = {
  reading: ['Reading', 'blue'], behind: ['Behind', 'orange'], paused: ['Not kept up to date', 'grey'],
  never: ['Not Read', 'grey'], refused: ['Needs You', 'orange'], unconnected: ['Not Connected', 'grey'],
};
function badge(word, kind) { const b = el('span', 'badge b-' + kind); b.textContent = word; return b; }
// Puts the badge first and folds the line's existing sentence behind it. Call before any action button is added:
// the button stays on the line, visible, because a problem and its remedy belong together.
function badgeLine(wrap, pair, count) {
  const [word, kind] = pair ?? ['Unknown', 'grey'];
  const full = el('span', 's-full'); full.innerHTML = wrap.innerHTML; full.hidden = true;
  const btn = el('button', 's-badge'); btn.type = 'button';
  btn.setAttribute('aria-expanded', 'false');
  btn.appendChild(badge(word, kind));
  if (count) { const c = el('span', 's-count'); c.textContent = count; btn.appendChild(c); }
  btn.addEventListener('click', (ev) => {
    ev.stopPropagation();
    full.hidden = !full.hidden;
    btn.setAttribute('aria-expanded', String(!full.hidden));
  });
  wrap.innerHTML = '';
  wrap.classList.add('badged');
  wrap.append(btn, full);
  return wrap;
}
function driveCount(s) {
  if (s.state === 'filling') return `${s.done} of ${s.done + s.waiting}`;
  if (s.files) return `${Number(s.files).toLocaleString('en-US')} ${s.files === 1 ? 'file' : 'files'} read`;
  return '';
}

function driveLine(s) {
  const wrap = el("div", `state tone-${s.tone}`);
  wrap.innerHTML = `<span class="dot"></span><span class="s-head">${escape(s.headline)}</span>`
    + (s.detail ? ` &middot; ${escape(s.detail)}` : "");
  badgeLine(wrap, DRIVE_WORD[s.state], driveCount(s));
  if (s.action === "sign_in") wrap.appendChild(signInAgainControl(s));
  if (s.action === "resume")  wrap.appendChild(resumeControl(s));
  if (s.action === "use_mine") wrap.appendChild(resumeControl(s, "source_use_my_signin"));
  return wrap;
}

// One system, one line (seat systems-list, 2026-10-11). An import says it was brought in and is not updated,
// in grey and never red: it has no schedule, so it cannot be behind one. A connected system says when it was
// connected and when it was last asked. Built from facts brain_shape carries; nothing here is guessed.
function systemLine(m, group) {
  const wrap = el('div', 'state tone-plain');
  let text;
  // A brain that predates this line sends no last_read at all (undefined, not null). Then the older health
  // words stand, rather than claiming "not read yet" about a system that was read.
  if (!('last_read' in m)) {
    wrap.className = `state ${HEALTH_CLASS[m.health] ?? ''}`;
    wrap.innerHTML = `<span class="dot"></span>${HEALTH[m.health] ?? escape(m.health)}`;
    return badgeLine(wrap, HEALTH_WORD[m.health]);
  }
  let word;
  if (m.mechanism === 'imported') {
    word = ['Imported', 'grey'];
    const brought = `brought in on ${fmtDay(m.last_read) ?? 'a date not recorded'}`;
    const live = m.superseded_by && (group.members ?? []).find((x) => x.target === m.superseded_by);
    text = live
      ? `Older copy, ${brought}; ${escape(live.name)} is now read directly`
      : `Brought in on ${fmtDay(m.last_read) ?? 'a date not recorded'}, not updated since`;
    if (m.items) text += ` &middot; ${Number(m.items).toLocaleString('en-US')} pieces held`;
  } else if (m.health === 'refused' || m.health === 'unconnected') {
    wrap.className = `state ${HEALTH_CLASS[m.health]}`;
    word = HEALTH_WORD[m.health];
    text = HEALTH[m.health];
    if (m.kept && m.walk_line) text += ` &middot; ${escape(m.walk_line)}`;
  } else if (m.kept) {
    // seat records-in 2026-10-12: a KEPT system is read into the brain on a schedule, not read when asked.
    // walk_line is the walk's own sentence (first read under way, up to date, paused for the cost check, or stopped and why).
    if (m.last_read) wrap.className = 'state live';
    word = m.last_read ? ['Reading', 'blue'] : ['Not Read', 'grey'];
    text = m.last_read ? `Kept, last read ${fmtWindow(m.last_read)}` : 'Kept, first read not started yet';
    if (m.items) text += ` &middot; ${Number(m.items).toLocaleString('en-US')} pieces kept`;
    if (m.walk_line) text += ` &middot; ${escape(m.walk_line)}`;
  } else {
    const since = m.connected_at ? `Connected ${fmtDay(m.connected_at)}` : 'Connected';
    if (m.last_read) wrap.className = 'state live';
    word = m.last_read ? ['Read live', 'blue'] : ['Not Read', 'grey'];
    text = m.last_read
      ? `${since}, read when you ask, last asked ${fmtWindow(m.last_read)}`
      : `${since}, not read yet`;
  }
  wrap.innerHTML = `<span class="dot"></span><span class="s-head">${text}</span>`;
  return badgeLine(wrap, word, m.items ? `${Number(m.items).toLocaleString('en-US')} pieces` : '');
}

// One switch, and it says so. The drive is already chosen and already read; all
// that lapsed is anything looking at it again.
function resumeControl(s, fn = "source_resume") {
  const b = el("button", "a-fix");
  b.type = "button";
  b.style.marginLeft = ".7rem";
  b.textContent = s.action_label ?? "Start Reading It Again";
  b.addEventListener("click", async (ev) => {
    ev.stopPropagation();
    b.disabled = true;
    const was = b.textContent;
    b.textContent = "Starting\u2026";
    try {
      const { data, error } = await sb.rpc(fn, { p_source_key: s.source_key });
      if (error) throw error;
      if (!data?.ok) { b.disabled = false; b.textContent = data?.note ?? was; return; }
      say(`${s.label}: ${fn === "source_resume" ? "back on its schedule. " : ""}${data.note}`);
      await readDriveStates();
      for (const redraw of rowRedraws) redraw();
      await refreshBrain();
    } catch (e) {
      b.disabled = false;
      b.textContent = `Could Not Start It: ${plainWords(String(e?.message ?? e))}`;
    }
  });
  return b;
}

// The states carry no new colour: they land on the skin's existing three.
const MBX_CLASS = {
  reading: "live", closed_to_you: "live", unread: "unread", stopped: "stalled",
  off: "unread", not_yours: "unread",
};

// One mailbox, one state, and where something is wrong the press that fixes it is
// on this line. A problem in one place and its solution in another is how a screen
// tells someone they are stuck.
function mailboxLine(mb) {
  // Same tone vocabulary as a drive. A row that needs a person looks the same
  // whether it is a mailbox or a drive, because that is the whole point of a tone.
  const wrap = el("div", `state tone-${mb.tone ?? MBX_CLASS[mb.state] ?? "plain"}`);
  // When it was last read, in the viewer's own time (seat mail-lens, 2026-10-06).
  const read = mb.last_read_at ? `, last read ${fmtWindow(mb.last_read_at)}` : '';
  wrap.innerHTML = `<span class="dot"></span><span class="s-head">${escape(mb.headline)}${read}</span>`
    + (mb.detail ? ` &middot; ${escape(mb.detail)}` : "");
  badgeLine(wrap, MAIL_WORD[mb.state], mb.last_read_at ? `last read ${fmtWindow(mb.last_read_at)}` : '');
  if (!mb.action_label) return wrap;

  const b = el("button", "go ghost");
  b.type = "button";
  b.textContent = mb.action_label;
  b.style.marginLeft = ".6rem";
  b.addEventListener("click", (ev) => {
    ev.stopPropagation();
    const was = b.textContent;
    b.textContent = "Opening Google";
    // Individual scope, always. The administrator path writes a firm-property
    // posture - the one the mail lens refuses - so that consent would complete
    // and this row would not move.
    beginConnect(GMAIL, "individual", mb.address, b, () => { b.textContent = was; }, mb.address);
  });
  wrap.appendChild(b);
  return wrap;
}

// A row that is not connected opens the way to connect it, and nothing else.
// RETIRED 2026-10-11 (seat systems-list, HQ 7's brief from Alex's screenshot): the grey box "This is where the
// <figures/files> for X will live. Reading and acting on them is a separate build." It was false by then (drive
// files and systems are read), it served drives as well as systems, and it is removed, not hidden. Nothing
// replaces it: a row's own line says what is true. Clicking a connected row without a lens does nothing.
function drawConnectOffer(li, m, group) {
  const open = $(".placeholder", li);
  const btn = $(".member", li);
  if (open) { open.remove(); btn?.setAttribute('aria-expanded', 'false'); return; }

  const box = el("div", "placeholder");

  // A row that says "not connected" has to carry the way to connect it. Describing a
  // room that will exist later, to someone who opened that row to open the door, is
  // the same defect as stating a problem in one place and its remedy in another -
  // which every other line on this screen already refuses to do.
  if (m.health === "unconnected") {
    box.innerHTML =
      `<h3>${escape(m.name)} is not connected yet.</h3>`
      + `<p class="quiet">${group.key === "systems"
          ? "Connecting stores a permission in your own workspace and nothing else. The Tool then either "
            + "keeps a copy of its records, checked for changes every few minutes, or asks it at the moment you "
            + "ask; its line says which. Nothing is ever written back."
          : "Connecting stores a permission in your own workspace. Nothing is moved and "
            + "nothing is reorganized."}</p>`;
    const go = el("button", "go");
    go.type = "button";
    go.textContent = `Connect ${m.name}`;
    go.addEventListener("click", (ev) => { ev.stopPropagation(); openConnect(group.key); });
    box.appendChild(go);
    li.appendChild(box);
    btn?.setAttribute('aria-expanded', 'true');
  }
}

// ── recognition: describe what is seen, name what is not. Never rank. ───────

// ── the picker: the customer names what comes in ─────────────────────────────
//
// Two gates, in order (Principle 64). This is the first: the outer boundary, drawn
// by the person who knows where their business lives. The brain classifies inside
// it and never draws it. "Africa Trip 2025" and "HireKraft_Citi_Bank" sit next to
// each other in the same list, and no classifier should be deciding between them.

function driveAccountKey() {
  const who = shape?.viewer?.email;
  return who ? `drive:oauth:${who}` : null;
}

// supabase-js reports a non-2xx as a bare "Edge Function returned a non-2xx status",
// which throws away the sentence the function wrote explaining why. Read the body.
// The states, keyed by source. Their words live in drive_state() on the brain, so
// changing what a row SAYS is a migration rather than a redeploy of this file.
let driveStates = new Map();

async function readDriveStates() {
  try {
    const { data, error } = await sb.rpc("drive_state");
    if (error) throw error;
    driveStates = new Map((data ?? []).map((r) => [r.source_key, r]));
  } catch {
    driveStates = new Map();   // a state that cannot be read is not asserted
  }
}

async function driveFn(body) {
  const { data, error } = await sb.functions.invoke("workspace-drive-sources", { body });
  if (error) {
    let detail = error.message ?? String(error);
    try { const j = await error.context?.json(); if (j?.error) detail = j.error; } catch { /* keep detail */ }
    throw new Error(detail);
  }
  if (data && data.ok === false) throw new Error(data.error ?? "it stopped short without saying why");
  return data;
}

// WHO ELSE ALREADY READS A DRIVE (seat sources-loop, 2026-11-03, Alex: the line "Not reading . did not change: that drive is
// already connected under a different person's sign-in" was too technical, decision 1061). drives_read_by_others() gives the
// first name only, for drives and folders another person brought in; such a row shows a check mark and says through whom.
let othersDrives = new Map();
async function readOthersDrives() {
  try {
    const { data, error } = await sb.rpc("drives_read_by_others");
    if (error) throw error;
    othersDrives = new Map((data ?? []).map((r) => [r.source_key, r.through]));
  } catch {
    othersDrives = new Map();   // not known is not asserted: the row then reads as any other
  }
}
const viaOther = (name) => `Already read through ${name}'s connection`;

function pickerRow(item, accountKey) {
  const li = el("li");
  const btn = el("button", "member");
  btn.type = "button";

  btn.className = "member pick";

  // Every word here comes from drive_state(): the queue for progress, the stored
  // files for what landed, the recorded permission for whether it can still reach.
  // The tick decides whether a drive SHOULD be read; it never says what IS happening.
  const draw = (chosen, moving, trouble) => {
    const s = driveStates.get(item.source_key);
    const through = !chosen && !moving ? othersDrives.get(item.source_key) : null;
    if (through) {
      btn.innerHTML =
        `<span class="pick-box"><svg aria-hidden="true"><use href="#i-check"/></svg></span>`
        + `<span class="m-name">${escape(item.name)}</span>`
        + `<span class="m-win">${escape(viaOther(through))}</span>`;
      btn.setAttribute("aria-pressed", "true");
      btn.disabled = true;
      btn.classList.add("via-other");
      const st = $(".state", li) ?? el("div", "state");
      st.className = "state tone-green";
      st.innerHTML = `<span class="dot"></span><span class="s-head">${escape(viaOther(through))}</span>`
        + ` &middot; ${escape("It is in the Tool already; nothing to do here.")}`;
      if (!st.parentNode) li.appendChild(st);
      return;
    }
    const head = moving ?? (s ? s.headline : (chosen ? "reading" : "Not reading"));
    btn.innerHTML =
      `<span class="pick-box"><svg aria-hidden="true"><use href="#i-check"/></svg></span>`
      + `<span class="m-name">${escape(item.name)}</span>`
      + `<span class="m-win">${escape(head)}</span>`;
    btn.setAttribute("aria-pressed", String(chosen));

    const tone = moving ? "amber" : (s ? s.tone : "plain");
    const detail = trouble ?? (moving ? "" : (s ? s.detail : ""));

    const st = $(".state", li) ?? el("div", "state");
    st.className = `state tone-${trouble ? "red" : tone}`;
    st.innerHTML = `<span class="dot"></span>`
      + `<span class="s-head">${escape(head)}</span>`
      + (detail ? ` &middot; ${escape(detail)}` : "");
    if (!st.parentNode) li.appendChild(st);

    // The remedy sits on the line that states the problem, and only where there is
    // one. Everything else stays silent: a fault that heals itself is not a task.
    if (!moving && !trouble && s?.action === "forget") st.appendChild(forgetControl(item, draw));
    if (!moving && !trouble && s?.action === "sign_in") st.appendChild(signInAgainControl(s));
  };

  btn.addEventListener("click", async () => {
    const next = !item.chosen;
    btn.disabled = true;
    draw(item.chosen, next ? "starting\u2026" : "stopping\u2026");
    try {
      if (next) {
        const p = await driveFn({
          action: "point", root_kind: item.kind, root_id: item.id,
          label: item.name, account_source_key: accountKey,
        });
        await driveFn({ action: "walk_now", source_id: p.source_id });
      } else {
        await driveFn({ action: "unpoint", source_key: item.source_key });
      }
      item.chosen = next;
      draw(item.chosen);
    } catch (e) {
      // A refusal other than the one below is still quoted, not summarised (seat sources-loop 2026-11-03 replaced the
      // quoted "did not change: ... under a different person's sign-in" with the plain line it now draws).
      const msg = String(e?.message ?? e);
      // Someone else brought it in after this list was read: say so in words, never the refusal's own sentence.
      if (msg.includes("different person")) { await readOthersDrives(); draw(item.chosen); return; }
      draw(item.chosen, null, `It did not change: ${msg}`);
    } finally {
      btn.disabled = btn.classList.contains("via-other");
    }
  });

  li.appendChild(btn);
  draw(item.chosen);
  rowRedraws.push(() => draw(item.chosen));
  return li;
}

// The one fault on these rows a person can actually fix. Everything else that goes
// wrong is ours and retries itself, so it is never put in front of them as a job.
function signInAgainControl(s) {
  const b = el("button", "a-fix");
  b.type = "button";
  b.style.marginLeft = ".7rem";
  b.textContent = s.action_label ?? "Sign In Again";
  b.addEventListener("click", (ev) => {
    ev.stopPropagation();
    const drive = PICKERS.drives.options.find((o) => o.type === "drive");
    beginConnect(drive, "individual", null, b, () => { b.textContent = s.action_label; });
  });
  return b;
}

// Stopping is reversible; this is not. So it asks once, in the same place, and says
// the number out loud before it does anything.
// Watching a drive fill should be watching, not reloading. This re-reads only the
// states -- one cheap call, no Drive traffic -- and only while something is actually
// moving. The moment nothing is filling it stops, so an idle screen is silent.
let fillWatch = null;
function watchWhileFilling() {
  if (fillWatch) { clearInterval(fillWatch); fillWatch = null; }
  const anyFilling = () => [...driveStates.values()].some((s) => s.state === "filling");
  if (!anyFilling()) return;
  fillWatch = setInterval(async () => {
    if (!document.getElementById("connect-stage")?.isConnected) {
      clearInterval(fillWatch); fillWatch = null; return;
    }
    await readDriveStates();
    for (const redraw of rowRedraws) redraw();
    if (!anyFilling()) { clearInterval(fillWatch); fillWatch = null; }
  }, 8000);
}

// Every row registers how to redraw itself, so a fresh reading lands on the rows
// that are already on screen instead of rebuilding the list under the person's hands.
let rowRedraws = [];

function forgetControl(item, redraw) {
  const b = el("button", "a-fix");
  b.type = "button";
  b.style.marginLeft = ".7rem";
  b.textContent = "Remove What It Read";
  let armed = false;

  b.addEventListener("click", async (ev) => {
    ev.stopPropagation();
    if (!armed) {
      armed = true;
      b.textContent = `Yes, Remove ${item.files_read} ${item.files_read === 1 ? "file" : "files"}`;
      return;
    }
    b.disabled = true;
    b.textContent = "Removing\u2026";
    try {
      const { data, error } = await sb.rpc("source_forget", { p_source_key: item.source_key });
      if (error) throw error;
      if (!data?.ok) {
        // Quoted, not summarised. These sentences say what the person MAY do, and a
        // paraphrase turns "not yours to do" into "something went wrong".
        b.disabled = false; armed = false;
        b.textContent = data?.note ?? "It did not happen, and no reason was given.";
        return;
      }
      say(`${item.name}: ${data.files_removed} removed from the memory. `
        + `The files themselves are untouched in your Drive.`);
      item.files_read = 0;
      redraw(false);
    } catch (e) {
      b.disabled = false; armed = false;
      b.textContent = `Could Not Remove: ${plainWords(String(e?.message ?? e))}`;
    }
  });
  return b;
}

async function stageDrivePicker(accountKey) {
  userMoved = true;
  goto("s-connect");
  const stage = $("#connect-stage");
  $("#connect-eyebrow").textContent = "Drives and Folders";
  $("#connect-head").textContent = "Which of these should come in?";
  $("#connect-sub").textContent = "";
  stage.innerHTML = `<p class="quiet">Reading the names of your drives and folders.</p>`;

  if (!accountKey) {
    stage.innerHTML = "";
    const n = el("div", "notice flagged");
    n.innerHTML = `<b>No Google Drive account is signed in yet.</b> Sign in first and this `
      + `list fills with what that account reaches.`;
    stage.appendChild(n);
    return;
  }

  let data;
  try {
    [data] = await Promise.all([
      driveFn({ action: "discover", account_source_key: accountKey }),
      readDriveStates(),
      readOthersDrives(),
    ]);
  } catch (e) {
    stage.innerHTML = "";
    const n = el("div", "notice flagged");
    n.innerHTML = `<b>The list could not be read, so nothing below is a claim about your Drive.</b> `
      + escape(plainWords(String(e?.message ?? e)));
    stage.appendChild(n);
    return;
  }

  stage.innerHTML = "";
  rowRedraws = [];
  const said = el("div", "notice");
  said.innerHTML = `<b>Check a box to have Tool read that drive or folder. Uncheck it to stop.</b> `
    + `Tool reads what is checked here and nothing else. Building this list needed only `
    + `the names &mdash; no file was opened, and nothing was added to the memory.`;
  stage.appendChild(said);

  const section = (title, sub, items) => {
    if (!items.length) return;
    const h = el("h3");
    h.textContent = title;
    h.style.marginTop = "2rem";
    stage.appendChild(h);
    const p = el("p", "quiet");
    p.textContent = sub;
    stage.appendChild(p);
    const ul = el("ul", "members");
    for (const it of items) ul.appendChild(pickerRow(it, accountKey));
    stage.appendChild(ul);
  };

  section("Shared Drives", "The company's own drives. Everyone on them already sees what is in them.",
          data.items.filter((i) => i.kind === "shared_drive"));
  section("In Your Own Drive", "Nothing here comes in unless you say so. Choosing a folder brings "
          + "everything inside it, now and later.",
          data.items.filter((i) => i.kind === "my_drive_folder"));

  watchWhileFilling();

  // No button here: the section already carries "See what is connected now", and a
  // second copy of it put an identical control under the dock.
}

// (reserveForDock retired 2026-10-12, seat conversation-panel: the conversation is a panel on the right, not a
// bottom dock, so nothing at the foot of a page goes under it.)

function fillRecognition() {
  const ul = $("#recog");
  ul.innerHTML = "";
  const lines = [];

  const mail = shape.groups.find((g) => g.key === "email");
  if (mail?.connected) {
    const dated = mail.members.filter((m) => m.window_from);
    const earliest = dated.map((m) => m.window_from).sort()[0];
    lines.push(`Mail is being read from ${mail.count} mailboxes`
      + (earliest ? `, reaching back to ${fmtDay(earliest)}.` : "."));
  }

  const dr = shape.groups.find((g) => g.key === "drives");
  if (dr?.connected) {
    const named = dr.members.filter((m) => m.named !== false);
    if (named.length) {
      lines.push(`${named.length} named drives are being read: `
        + named.slice(0, 6).map((m) => m.name).join(", ")
        + (named.length > 6 ? `, and ${named.length - 6} more.` : "."));
    }
    const shared = dr.members.filter((m) => m.grants > 1);
    if (shared.length) {
      lines.push(`${shared.length} of those are reached by more than one person, each through `
        + `their own account rather than a shared key.`);
    }
  }

  const sys = shape.groups.find((g) => g.key === "systems");
  if (sys?.connected) {
    const reached = sys.members.filter((m) => m.reached);
    const held = sys.members.filter((m) => !m.reached && m.items > 0);
    if (held.length) {
      lines.push(`Records from ${held.length} earlier system${held.length === 1 ? "" : "s"} `
        + `have been read in and kept.`);
    }
    if (reached.length) {
      lines.push(`${reached.map((m) => m.name).join(", ")} can be reached when asked, but nothing `
        + `from it is remembered.`);
    }
  }

  // Gaps, stated as plainly as the things present. These are the next connects.
  for (const g of shape.groups.filter((g) => !g.connected)) {
    lines.push({ gap: `Nothing describes your ${g.label.toLowerCase()} yet.` });
  }
  for (const m of shape.groups.flatMap((g) => g.members ?? []).filter((m) => m.health === "never")) {
    lines.push({ gap: `${m.name} is connected but has never been read, so nothing from it is known.` });
  }
  for (const m of shape.groups.flatMap((g) => g.members ?? []).filter((m) => m.health === "refused")) {
    lines.push({ gap: `${m.name} is connected, but the last attempt to read it was refused.` });
  }

  for (const l of lines) {
    const li = el("li", typeof l === "object" ? "gap" : "");
    li.textContent = typeof l === "object" ? l.gap : l;
    ul.appendChild(li);
  }
  const tail = el("li", "gap");
  tail.textContent = "If any of this is wrong, say so — a correction from you outranks anything it read.";
  ul.appendChild(tail);
}

// ── where we could do more ───────────────────────────────────────────────────

// ── mailboxes that hold a key but are not yet yours to read ─────────────────
// Signing in to Google proves you hold the mailbox's key. It does not say who may
// read it through this surface, and the two must stay separate acts: a silent
// sweep on page load would re-point sources nobody asked about. So this is an
// offer, shown only when there is one to make, and taken deliberately.
// justDone: an address bound a moment ago. Without it this block re-renders, finds
// nothing left to offer, and empties itself - which is correct and reads exactly
// like the button having done nothing. The confirmation has to outlive the
// refresh that the success caused.
async function fillAdoptable(justDone) {
  const box = $("#adopt");
  if (!box) return;
  box.innerHTML = "";

  const doneLine = justDone
    ? `<b>Done.</b> ${escape(justDone)} is now yours to read. `
      + `Open it from the Email group above.`
    : null;

  let rows = [];
  try {
    const { data, error } = await sb.rpc("connectable_mailboxes");
    if (error) throw error;
    rows = (data ?? []).filter((r) => r.credential_held && !r.bound_to_me);
  } catch {
    return;   // an offer that cannot be made is simply absent; it claims nothing
  }
  if (!rows.length) {
    if (doneLine) {
      const w = el("div", "notice");
      w.innerHTML = doneLine;
      box.appendChild(w);
    }
    return;
  }

  const many = rows.length !== 1;
  const wrap = el("div", "notice flagged");
  wrap.innerHTML = (doneLine ? doneLine + "<br><br>" : "")
    + `<b>${rows.length} mailbox${many ? "es" : ""} ${many ? "are" : "is"} `
    + `signed in but not yet readable by you.</b> Signing in proved you hold the key. `
    + `This is the separate step that says who may read it here.`;

  const list = el("div", "choices");
  for (const r of rows) {
    const b = el("button", "choice");
    b.type = "button";
    b.innerHTML = `<span aria-hidden="true"></span><span>`
      + `<span class="c-name">${escape(r.address)}</span>`
      + `<span class="c-sub">${escape(r.note)} Make it readable by me.</span></span>`;
    b.addEventListener("click", async () => {
      const sub = b.querySelector(".c-sub");
      b.disabled = true;
      sub.textContent = "binding";
      try {
        const { data, error } = await sb.rpc("source_adopt", { p_source_key: r.source_key });
        if (error) throw error;
        if (!data?.ok) {
          // The refusal is quoted rather than summarised, so the reason survives.
          sub.textContent = data?.note ?? `Not bound: ${data?.reason ?? "unknown"}.`;
          b.disabled = false;
          return;
        }
        sub.textContent = data.changed
          ? "bound to you - it reads here now"
          : "already yours to read";
        // Re-render, but carry the result through it rather than losing it.
        fillAdoptable(r.address);
      } catch (e) {
        sub.textContent = `Could not bind: ${plainWords(String(e?.message ?? e))}`;
        b.disabled = false;
      }
    });
    list.appendChild(b);
  }
  wrap.appendChild(list);
  box.appendChild(wrap);
}

// THE ATTENTION BOX EXISTS ONLY WHEN SOMETHING DOES. It used to be a permanent
// heading with a permanent "Nothing needs you right now" underneath, which is how
// a thing stops being read: a box that is always there is furniture, and furniture
// is invisible on the day it finally says something.
//
// It counts what needs ALEX, not what is non-zero. Work that is ours is listed
// inside so he can see we know about it, and it never makes the box urgent.
function fillAttention() {
  const ul = $("#attn");
  const panel = $("#attn-panel");
  const boxes = $("#below-tiles");
  const head = $("#attn-count");
  const items = (shape.attention ?? []).concat(limitItem ? [limitItem] : []);   // seat cost-dial: the owner's AI limit
  const mine = (shape.needs_you ?? 0) + (limitItem ? 1 : 0);
  const ours = items.length - mine;

  if (panel) panel.hidden = !items.length;   // seat brain-and-drives: shown on What it knows when there is something; its box button left with the tree

  if (boxes) {
    boxes.innerHTML = "";

    const see = el("button", "box");
    see.type = "button";
    see.innerHTML = `<span class="box-t">See what is connected</span>`
      + `<span class="box-d">Every source, whether it is working, and how far back it goes.</span>`;
    see.addEventListener("click", () => {
      const t = $("#tree");
      if (t) t.scrollIntoView({ block: "start", behavior: "smooth" });
    });
    boxes.appendChild(see);

    // Who sees what moved to the Security tab on 2026-10-08 (seat security-tab, Alex's ruling that day).

    // No items, no box. Nothing takes its place and nothing says so.
    if (items.length) {
      const b = el("button", mine > 0 ? "box needs" : "box");
      b.type = "button";
      const label = mine > 0
        ? `${mine} need${mine === 1 ? "s" : ""} you`
        : `${ours} ${ours === 1 ? "is" : "are"} ours, nothing needs you`;
      b.innerHTML = `<span class="box-t">Needs attention</span>`
        + `<span class="box-d">${escape(label)}</span>`;
      b.addEventListener("click", () => {
        if (!panel) return;
        panel.hidden = false;
        panel.scrollIntoView({ block: "start", behavior: "smooth" });
      });
      boxes.appendChild(b);
    }
  }

  if (head) {
    head.textContent = mine === 0
      ? "nothing needs you"
      : `${mine} need${mine === 1 ? "s" : ""} you`
        + (ours > 0 ? `, ${ours} ${ours === 1 ? "is" : "are"} ours` : "");
  }
  drawReconnect();
  if (!ul) return;
  ul.innerHTML = "";
  if (!items.length) return;
  for (const a of items) {
    const li = el("li");
    li.innerHTML = `<div class="a-title">${escape(a.title)}</div>`
      + `<div class="a-detail">${escape(a.detail)}</div>`;

    if (a.files?.length) {
      const box = el("div", "a-files");
      a.files.forEach((f, i) => {
        const link = el("a");
        link.href = f.url; link.target = "_blank"; link.rel = "noopener";
        link.textContent = `Open file ${i + 1} in your Drive`;
        box.appendChild(link);
      });
      li.appendChild(box);
    } else if (a.needs_customer === false || a.actionable === false) {
      // Never a button that would fail. An item this person cannot action says so,
      // and says whose it is, rather than routing them into a refusal.
      li.classList.add("ours");
      const mine = el("div", "a-mine");
      mine.textContent = `${a.fix}. ${a.why_not ?? ""}`.trim();
      li.appendChild(mine);
    } else {
      const fix = el("button", "a-fix");
      fix.type = "button";
      fix.textContent = a.fix;
      fix.addEventListener("click", () => routeFix(a));
      li.appendChild(fix);
    }
    ul.appendChild(li);
  }
}

// SOURCES THAT CANNOT BE OPENED, ONE PLAIN LINE ON THE BRAIN TAB (seat mail-redesign; Alex's
// ruling 2026-10-06 with HQ's refinement). It used to be a note at the foot of the mail view
// saying "there's more of this story we can't reach from here", which was a connection
// problem shown in the wrong place. The rows come from the two readings this tab already
// makes: a mailbox whose row offers a sign-in or connect, and a drive Google will not open
// or that needs a sign-in. Each is listed with its own line, which carries its fix. None, no line.
function drawReconnect() {
  const box = $('#reconnect');
  if (!box) return;
  box.innerHTML = '';
  const rows = [...mailboxes.values()].filter((m) => m.action)
    .map((m) => ({ name: m.address, line: () => mailboxLine(m) }))
    .concat([...driveStates.values()].filter((d) => d.state === 'needs_signin' || d.state === 'shut_out')
      .map((d) => ({ name: d.label, line: () => driveLine(d) })));
  if (!rows.length) return;
  const head = el('p', 'reconnect-head');
  head.textContent = `${rows.length} ${rows.length === 1 ? 'source' : 'sources'} cannot be opened right now. `;
  const show = el('button', 'work-add');
  show.type = 'button';
  show.textContent = 'See Each One and What Would Open It';
  const ul = el('ul', 'members');
  ul.hidden = true;
  for (const r of rows) {
    const li = el('li');
    li.appendChild(el('span', 'm-name')).textContent = r.name;
    li.appendChild(r.line());
    ul.appendChild(li);
  }
  show.addEventListener('click', () => { ul.hidden = !ul.hidden; });
  head.appendChild(show);
  box.append(head, ul);
}

// prefillAsk() is gone (seat email-workspace, 2026-10-07): the Mail tab no longer starts a question
// in the Ask bar for her; the bar itself asks about the open email while she is on Mail.

function routeFix(a) {
  if (a.kind === 'ai_limit') { userMoved = true; return goTab('ai'); }   // seat cost-dial
  // Route by the source the fault is actually about, never by words in its title.
  if (a.source && a.source.startsWith("gmail:")) return openConnect("email");
  if (a.source && a.source.startsWith("drive:")) return openConnect("drives");
  const t = a.title.toLowerCase();
  if (t.includes("calendar"))   return openConnect("calendar");
  if (t.includes("contacts"))   return openConnect("contacts");
  if (t.includes("quickbooks")) return openConnect("systems");
  if (t.includes("mailbox"))    return openConnect("email");
  if (t.includes("drive"))      return openConnect("drives");
  say(`That one has no one-tap fix wired yet. What it needs: ${a.fix.toLowerCase()}.`);
}

// ── connect: one shape, every source type ────────────────────────────────────

function openConnect(groupKey) {
  goto("s-connect");
  const p = PICKERS[groupKey];
  if (!p) return stageTypes();
  stageProviders(groupKey, p);
}

function stageTypes() {
  $("#connect-eyebrow").textContent = "Connect a Source";
  $("#connect-head").textContent = "What should Tool read?";
  $("#connect-sub").textContent = "Pick one. The steps are the same every time, whichever you choose.";
  const stage = $("#connect-stage");
  stage.innerHTML = "";
  const grid = el("div", "tiles");
  for (const g of GROUPS) {
    const b = el("button", "tile");
    b.type = "button";
    const kind = g.key === "systems" ? "Reached When Asked" : "Read and Remembered";
    b.innerHTML = icon(g.icon)
      + `<span class="t-name">${g.label}</span><span class="t-sub">${kind}</span>`;
    b.addEventListener("click", () => openConnect(g.key));
    grid.appendChild(b);
  }
  stage.appendChild(grid);
}

function stageProviders(groupKey, p) {
  $("#connect-eyebrow").textContent = "Connect a Source";
  $("#connect-head").textContent = p.head;
  $("#connect-sub").textContent = p.sub;
  const stage = $("#connect-stage");
  stage.innerHTML = "";

  if (p.loose) return stageLoose(stage);
  readCostNote(stage, groupKey);
  if (p.address) return stageAddress(stage);

  const grid = el("div", "tiles");
  for (const o of p.options) {
    const b = el("button", "tile");
    b.type = "button";
    b.innerHTML =
      `<span class="mark" aria-hidden="true" style="display:grid;place-items:center;`
      + `border:1px solid currentColor;border-radius:3px;font-size:11px;font-weight:500">`
      + `${escape(o.name[0])}</span>`
      + `<span class="t-name">${escape(o.name)}</span>`
      + `<span class="t-sub">${o.wired || o.key || o.gm ? "ready" : o.via ? "with your Google sign-in" : "not connected yet"}</span>`;
    b.addEventListener("click", () =>
      o.gm ? stageGoogleMarketing(o) : o.key ? stageKey(groupKey, o) : o.wired ? stageScope(groupKey, o) : stageNotWired(stage, o));
    grid.appendChild(b);
  }
  stage.appendChild(grid);

  const back = el("button", "go ghost");
  back.type = "button"; back.textContent = "Back to All Sources";
  back.addEventListener("click", stageTypes);
  stage.appendChild(back);
}

function stageNotWired(stage, o) {
  const n = el("div", "notice flagged");
  // tidy-truth 2026-10-24: Google Calendar and Google Contacts were offered here as "not built" although seat
  // calendar-contacts reads them through each person's Google sign-in. Say where it is.
  // seat fix-connection (go#5, 2026-12-14): the sign-in is drawn on the Calendar tab (google.js drawGoogleSignin, lensKey
  // 'calendar'); there is no Systems tab any more, so this pointed nowhere. SUPERSEDED: "Open Systems and sign in under Your
  // calendar and contacts". Now it names the Calendar tab and a button opens it.
  if (o.via === "google") {
    n.innerHTML = `<b>${escape(o.name)} is read through your Google sign-in.</b> Sign in on the Calendar tab, under `
      + `Your Calendar and Contacts. Each person signs in for their own calendar and address book, which only they see. `;
    const go = el("button", "go");
    go.type = "button"; go.textContent = "Open the Calendar Tab";
    go.addEventListener("click", () => { userMoved = true; goTab("calendar"); });
    n.appendChild(go);
    stage.appendChild(n);
    return;
  }
  n.innerHTML = `<b>${escape(o.name)} is not connected yet.</b> It is not built, so nothing here `
    + `pretends it is. Providers get added when a customer needs one — say the word and it gets `
    + `built, rather than sitting on a roadmap.`;
  stage.appendChild(n);
}

// CONNECT BY KEY (seat connect-systems, 2026-10-11). Wise and HubSpot offer a small business no sign-in page the
// Tool can use, so the owner creates a read-only key in the system's own settings and pastes it here. system-read
// tests it against the system first; only a key the system accepts is kept, in this brain's own vault. The field is
// cleared the moment it is sent and the key is never shown again. The brain refuses anyone but the owner.
const SYSTEM_READ_URL = `${SUPABASE_URL}/functions/v1/system-read`;
const KEY_HOW = {
  wise: "In Wise, signed in to the business account, open Your Account, then Integrations and Tools, then API tokens. Choose Add new token, set it to Read only, and copy it (Wise shows it once).",
  hubspot: "In HubSpot (as a super admin), open Development and create a service key with read access to CRM contacts, companies and deals, then copy it. An access token from a private app under Development, Legacy apps works too.",
  cats: "In CATS, open Settings, then Administration, then API Keys, create a key named Verrandi (read only if CATS offers it), and copy it. The Tool only ever reads from CATS.",
  mercury: "In Mercury, open Settings, then API Tokens, create a token with Read Only access, and copy it. If Mercury asks for allowed IP addresses, say so here: the Tool cannot use a token tied to fixed addresses.",
  slack: "The app only reads, and only what you yourself can see in Slack. It lives in your own workspace, so Slack does not slow it down.",
  // seat elastic-history 2026-11-01: says what is true since campaign-engine round 2 (sends approved campaigns behind the test lock,
  // unsubscribes kept in step both ways) and since the history is read in. Superseded words: "Read access is enough", "It sends nothing".
  elasticemail: "In Elastic Email, open Settings, then Manage API Keys, and create a key named for this Tool with: Send email via HTTP, Activity, Contacts (view and modify), Settings (view) and Campaigns (view, so every past campaign shows by name). Copy it (Elastic shows it once). The Tool reads your whole sending history (every month's results, each person's opens and clicks, recent emails one by one), your sending domains and their checks. It sends only the campaigns you approve, and none until you switch sending on. Anyone who unsubscribes or marks an email as spam, here or in Elastic, is kept off in both.",
  wordpress: "In WordPress, signed in as an administrator, open Users, then Profile, scroll to Application Passwords, type a name for this Tool and press Add New Application Password, then copy it (WordPress shows it once). The Tool reads your pages, posts and drafts, and the inquiry form entries if your form plugin keeps them. It publishes nothing.",
};
// Slack's internal-app manifest (read-only USER scopes: the token reads exactly what the installing person sees).
// Named after the customer's own Tool (Alex 2026-10-12: HireKraft's systems carry HireKraft's name), pre-filled from
// the masthead's wordmark and editable, so nothing here names a customer.
function slackManifest(name) {
  const n = String(name || "").trim().slice(0, 35) || "Tool";
  return JSON.stringify({
    display_information: { name: n, description: `Reads your Slack for your own questions in ${n}. Read only.` },
    oauth_config: { scopes: { user: ["channels:history", "channels:read", "groups:history", "groups:read", "users:read", "users:read.email", "team:read"] } },
    settings: { org_deploy_enabled: false, socket_mode_enabled: false, token_rotation_enabled: false },
  }, null, 2);
}
function slackDefaultName() {
  const w = (document.querySelector(".wordmark span")?.textContent || "").trim();
  return w ? w.charAt(0).toUpperCase() + w.slice(1) : "Tool";
}
// Slack's create page changed in 2026: a wizard ending in Create and Install, which fails for an app that only
// reads as a person (seen on Alex's screen 2026-10-12). Installing from the app's own OAuth & Permissions page works
// (that is how HireKraft's Slack was connected). So the steps lead there, whatever the wizard does.
const SLACK_STEPS = [
  "Type the app's name above (your business name), then press Copy the manifest.",
  "In a browser signed in to Slack, open api.slack.com/apps.",
  "If an app with that name is already listed under Your Apps, open it and skip to step 5. Otherwise choose Create New App, then From a manifest, pick your workspace and paste.",
  "Finish creating the app. If Slack shows Installation was not completed, that is expected here: carry on.",
  "Open the app, then OAuth & Permissions in the left menu, then Install to Workspace (or Reinstall), then Allow.",
  "On that same page, copy the User OAuth Token (it starts with xoxp-) and paste it below.",
];
// What the system said when it accepted the key, in counts (seat systems-connect). Nothing a key system returns is shown
// but these counts; the key itself never comes back.
function connectedSaid(kind, b) {
  const n = (x) => Number(x ?? 0).toLocaleString("en-US");
  if (kind === "elasticemail") return `It has ${n(b.domains)} sending ${b.domains === 1 ? "domain" : "domains"}: ${n(b.verified)} verified, `
    + `${n(b.spf)} passing SPF, ${n(b.dkim)} passing DKIM and ${n(b.dmarc)} with DMARC. Your sending history is being read in; it shows under Marketing and Sales, What Came Back, within minutes. It sends only campaigns you approve, and none until you switch sending on. `;
  if (kind === "wordpress") return `${b.can_edit ? "" : "That user cannot see drafts, so only published pages and posts are read. "}${b.forms_note ?? ""} Nothing is published. `;
  return "";
}
// GOOGLE ANALYTICS AND SEARCH CONSOLE (seat campaign-engine 2026-10-31, decision 1050 (4)). A SEPARATE Google sign-in,
// read-only, owner only (source_begin refuses anyone else with owner_only): the everyday Google sign-in of each person is
// not widened, so nobody else is ever asked for Analytics. Same path as every other connect (beginConnect).
function stageGoogleMarketing(o) {
  const stage = $('#connect-stage');
  stage.innerHTML = '';
  $('#connect-head').textContent = `Connect ${o.name}`;
  $('#connect-sub').textContent = '';
  const n = el('div', 'notice flagged');
  n.innerHTML = '<b>Only the owner connects this, and it only reads.</b> Sign in with the Google account that runs your '
    + 'Google Analytics and Search Console. The Tool reads the last 90 days: website visits by where they came from and by '
    + 'campaign, and the searches and pages that brought people to your site. It changes nothing in Google.';
  const form = el('form', '');
  form.innerHTML = `<label for='gm-in'><b>Your Google account</b></label>`
    + `<input id='gm-in' type='email' autocomplete='email' spellcheck='false' required `
    + `style='display:block;margin:.5rem 0 1rem;width:100%;max-width:28rem;font:inherit;padding:.6rem;border:1px solid currentColor;border-radius:6px;background:none;color:inherit'>`
    + `<div class='actions'><button class='go' type='submit'>Sign in with Google</button></div>`;
  form.querySelector('#gm-in').value = shape?.viewer?.email || '';
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const btn = form.querySelector('button[type=submit]');
    const a = form.querySelector('#gm-in').value.trim().toLowerCase();
    btn.textContent = 'Opening Google…';
    beginConnect({ name: o.name, type: 'google_marketing' }, 'individual', a, btn, () => { btn.textContent = 'Sign In with Google'; }, a);
  });
  stage.append(n, form);
}

function stageKey(groupKey, o) {
  const stage = $("#connect-stage");
  stage.innerHTML = "";
  $("#connect-head").textContent = `Connect ${o.name}`;
  $("#connect-sub").textContent = "";
  const n = el("div", "notice flagged");
  n.innerHTML = `<b>${escape(o.name)} has no per-person boundary.</b> A key opens the whole account, so only you `
    + `connect it and only your questions read it. ` + (o.key === "elasticemail"
      ? `The Tool reads your sending history and results; it sends only campaigns you approve, none until you switch sending on, and keeps unsubscribes in step both ways.`
      : `The Tool only reads; it never changes anything in ${escape(o.name)}.`);
  const how = el("p", "quiet");
  how.textContent = KEY_HOW[o.key] ?? "";
  const form = el("form", "");
  const wp = o.key === "wordpress";
  // seat wordpress-site (2026-11-01): the address box takes any address on the site, with or without https:// (the browser's url box
  // refused "hirekraft.ai"); system-read cuts it back to the site (wpSite) and tries the root when a page address is given.
  const field = `display:block;margin:.5rem 0 1rem;width:100%;max-width:28rem;font:inherit;padding:.6rem;border:1px solid currentColor;border-radius:6px;background:none;color:inherit`;
  form.innerHTML = (wp ? `<label for="site-in"><b>Your website's address</b></label>`
      + `<input id="site-in" type="text" inputmode="url" autocomplete="url" spellcheck="false" autocapitalize="off" required placeholder="yourcompany.com" style="${field}">`
      + `<label for="user-in"><b>Your WordPress user name</b></label>`
      + `<input id="user-in" type="text" autocomplete="username" spellcheck="false" required style="${field}">` : "")
    + `<label for="key-in"><b>${wp ? "Paste the application password" : "Paste the key"}</b></label>`
    + `<input id="key-in" type="password" autocomplete="off" spellcheck="false" required `
    + `style="display:block;margin-top:.5rem;width:100%;max-width:28rem;font:inherit;padding:.6rem;`
    + `border:1px solid currentColor;border-radius:6px;background:none;color:inherit">`
    + `<div class="actions"><button class="go" type="submit">Connect</button></div>`;
  const out = el("div", "");
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const input = form.querySelector("#key-in");
    const key = wp ? JSON.stringify({ site: form.querySelector("#site-in").value.trim(), user: form.querySelector("#user-in").value.trim(), password: input.value.trim() })
      : input.value.trim();
    input.value = "";
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true; btn.textContent = "Checking the Key";
    try {
      const { data } = await sb.auth.getSession();
      const jwt = data?.session?.access_token;
      if (!jwt) throw new Error("you are not signed in on this browser");
      const r = await fetch(SYSTEM_READ_URL, { method: "POST",
        headers: { Authorization: `Bearer ${jwt}`, apikey: PUBLISHABLE_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ action: "connect", kind: o.key, key }) });
      const body = await r.json().catch(() => null);
      out.innerHTML = "";
      const msg = el("div", body?.ok ? "notice" : "notice flagged");
      msg.textContent = body?.ok
        ? `${o.name} is connected. ${connectedSaid(o.key, body)}${o.key === "wordpress" ? "Vera does not read it yet: answering from it is the next step." : o.key === "elasticemail" ? "Vera learns your sending history next; until then it is all on What Came Back." : "Ask Vera about it in your own words."}`
        : `Not connected: ${body?.reason ?? body?.error ?? "no reason was given"} Nothing was kept.`;
      out.appendChild(msg);
      if (body?.ok) await refreshBrain();
    } catch (e) {
      out.innerHTML = "";
      const msg = el("div", "notice flagged");
      msg.textContent = `Not connected: ${plainWords(String(e?.message ?? e))}. Nothing was kept.`;
      out.appendChild(msg);
    } finally { btn.disabled = false; btn.textContent = "Connect"; }
  });
  const back = el("button", "go ghost");
  back.type = "button"; back.textContent = "Back";
  back.addEventListener("click", () => stageProviders(groupKey, PICKERS[groupKey]));
  const extra = [];
  if (o.key === "slack") {
    const nameLab = el("label", "");
    nameLab.innerHTML = "<b>The app's name in Slack</b>";
    const nameIn = el("input", "");
    nameIn.type = "text"; nameIn.value = slackDefaultName(); nameIn.maxLength = 35;
    nameIn.style.cssText = "display:block;margin:.5rem 0 1rem;width:100%;max-width:28rem;font:inherit;padding:.6rem;border:1px solid currentColor;border-radius:6px;background:none;color:inherit";
    const steps = el("ol", "");
    for (const s of SLACK_STEPS) { const li = el("li", ""); li.textContent = s; steps.appendChild(li); }
    const ta = el("textarea", "");
    ta.readOnly = true; ta.value = slackManifest(nameIn.value); ta.rows = 12;
    nameIn.addEventListener("input", () => { ta.value = slackManifest(nameIn.value); });
    extra.push(nameLab, nameIn, steps);
    ta.style.cssText = "display:block;width:100%;max-width:28rem;font:12px/1.4 ui-monospace,monospace;padding:.6rem;border:1px solid currentColor;border-radius:6px;background:none;color:inherit";
    const copy = el("button", "go ghost"); copy.type = "button"; copy.textContent = "Copy the Manifest";
    copy.addEventListener("click", async () => { try { await navigator.clipboard.writeText(ta.value); copy.textContent = "Copied"; } catch (_) { ta.select(); } });
    extra.push(ta, copy);
  }
  stage.append(n, how, ...extra, form, out, back);
  form.querySelector(wp ? "#site-in" : "#key-in").focus();
}

// The account-shaped truth is told at the moment it applies, not in a policy page.
function stageScope(groupKey, provider) {
  const stage = $("#connect-stage");
  stage.innerHTML = "";

  if (provider.account) {
    $("#connect-head").textContent = `Connect ${provider.name}`;
    $("#connect-sub").textContent = "";
    const n = el("div", "notice flagged");
    n.innerHTML = `<b>${escape(provider.name)} has no per-person boundary.</b> It connects at owner `
      + `level, so anyone who can reach it here sees all of it. There is no way to show one person `
      + `only their part, and this screen will not pretend otherwise. Only you can connect it.`;
    stage.appendChild(n);
    stage.appendChild(consentButton(provider, "admin", groupKey));
    const back = el("button", "go ghost");
    back.type = "button"; back.textContent = "Back";
    back.addEventListener("click", () => stageProviders(groupKey, PICKERS[groupKey]));
    stage.appendChild(back);
    return;
  }

  // Mail no longer comes through here: it is one field (stageAddress). The old
  // "Whose account?" fork for mail was removed with the provider tiles, 2026-10-08.
  return stageConsent(provider, "individual", groupKey);
}

function stageConsent(provider, scope, groupKey) {
  const stage = $("#connect-stage");
  stage.innerHTML = "";
  $("#connect-head").textContent = `Sign in with ${provider.name}`;
  $("#connect-sub").textContent = "";

  const n = el("div", "notice");
  n.innerHTML = `You sign in on ${escape(provider.name)}'s own page. Your password is never seen `
    + `here and never stored. Tool reaches only what that account already reaches, and you can `
    + `withdraw it from your ${escape(provider.name)} account at any time.`;
  stage.appendChild(n);

  // Drive names no mailbox, so without this the person is handed to Google with no
  // statement of whose account is about to be used - which is how a connect reads
  // as something happening TO you rather than something you did.
  if (provider.type === "drive") {
    const who = shape?.viewer?.email;
    const w = el("div", "notice flagged");
    w.innerHTML = `<b>You are signing in as ${escape(who ?? "your own Google account")}.</b> `
      + `Connecting a drive under a different Google account is not built yet: this is `
      + `recorded under the account above whichever one you pick on Google's screen, so `
      + `use this one.`
      + `<br><br>Signing in stores the permission and nothing more. It does not add a drive `
      + `to the list, and it does not start reading one. Each drive says on its own line `
      + `where it stands.`;
    stage.appendChild(w);
  }

  stage.appendChild(consentButton(provider, scope, groupKey));

  const back = el("button", "go ghost");
  back.type = "button"; back.textContent = "Back";
  back.addEventListener("click", () => stageScope(groupKey, provider));
  stage.appendChild(back);
}

// ── connect mail by address ─────────────────────────────────────────────────
// She types her address. oauth-start (?address=) says who holds that mail from where the
// domain's mail is delivered; only the domain leaves, never the address. If it cannot
// tell, the screen asks THEN, never up front. The typed address is the mailbox expected:
// the provider's page opens with that account chosen, and the callback refuses a sign-in
// as any other account (oauth-callback right-account check), so this screen is the
// convenience and the callback is the control.
const GMAIL = { name: "Google", type: "gmail" };
const MAIL_BY = { google: "Google", microsoft: "Microsoft", yahoo: "Yahoo" };

function stageAddress(stage) {
  const form = el("form", "");
  form.innerHTML = `<label for="addr-in"><b>Your email address</b></label>`
    + `<input id="addr-in" type="email" autocomplete="email" required `
    + `placeholder="name@yourcompany.com" style="display:block;margin-top:.5rem;width:100%;`
    + `max-width:24rem;font:inherit;padding:.6rem;border:1px solid currentColor;`
    + `border-radius:6px;background:none;color:inherit">`
    + `<div class="actions"><button class="go" type="submit">Continue</button></div>`;
  const out = el("div", "");
  form.addEventListener("submit", (ev) => { ev.preventDefault(); lookUpAddress(form, out); });
  stage.append(form, out);

  const back = el("button", "go ghost");
  back.type = "button"; back.textContent = "Back to All Sources";
  back.addEventListener("click", stageTypes);
  stage.appendChild(back);
  form.querySelector("#addr-in").focus();
}

function addrSay(out, html, flagged) {
  out.innerHTML = "";
  const n = el("div", flagged ? "notice flagged" : "notice");
  n.innerHTML = html;
  out.appendChild(n);
  return n;
}

async function lookUpAddress(form, out) {
  const address = form.querySelector("#addr-in").value.trim().toLowerCase();
  const btn = form.querySelector("button[type=submit]");
  btn.disabled = true; btn.textContent = "Checking…";
  const restore = () => { btn.disabled = false; btn.textContent = "Continue"; };
  let r;
  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/oauth-start?address=${encodeURIComponent(address)}`);
    r = await res.json();
  } catch (_e) {
    r = { ok: false, reason: "lookup_failed" };
  }
  const where = escape(r.domain ?? address.split("@")[1] ?? "that address");

  if (!r.ok && r.reason === "not_an_address") {
    restore();
    return addrSay(out, "That does not look like an email address. Check it and try again.", true);
  }
  if (!r.ok && r.reason === "no_mail_records") {
    restore();
    return addrSay(out, `<b>${where} does not receive email,</b> so there is no mailbox to `
      + `connect. Check the spelling.`, true);
  }
  if (!r.ok) {
    restore();
    return askMailProvider(out, address, `Who handles mail for ${where} could not be looked up just now.`);
  }
  if (!MAIL_BY[r.provider]) {
    restore();
    return askMailProvider(out, address, `Mail for ${where} goes through a service that could not be recognized.`);
  }
  if (!r.supported) {
    restore();
    return mailNotBuilt(out, address, MAIL_BY[r.provider]);
  }
  startMailConnect(out, address, btn, restore);
}

function mailNotBuilt(out, address, name) {
  addrSay(out, (name
    ? `<b>${escape(address)} is ${escape(name)} mail.</b> Connecting ${escape(name)} mail is not built yet`
    : `<b>Only Google mail can be connected so far.</b> Other providers are not built yet`)
    + `, so nothing here pretends otherwise. Nothing was stored.`, true);
}

function startMailConnect(out, address, btn, restore) {
  addrSay(out, `<b>${escape(address)} is Google mail.</b> Opening Google's page with this `
    + `account chosen. Sign in as ${escape(address)}: a sign-in as any other account is refused `
    + `and nothing is kept.`);
  if (btn) btn.textContent = "Opening Google…";
  beginConnect(GMAIL, "admin", address, btn, restore, address);
}

// Asked only when the Tool could not tell, never up front.
function askMailProvider(out, address, why) {
  const n = addrSay(out, `${why} Which company handles this mail?`);
  const box = el("div", "choices");
  for (const [key, name] of Object.entries({ google: "Google", microsoft: "Microsoft", other: "Someone Else" })) {
    const b = el("button", "choice");
    b.type = "button";
    b.innerHTML = `<span aria-hidden="true"></span><span><span class="c-name">${name}</span></span>`;
    b.addEventListener("click", () => key === "google"
      ? startMailConnect(out, address, b, null)
      : mailNotBuilt(out, address, key === "microsoft" ? "Microsoft" : null));
    box.appendChild(b);
  }
  n.appendChild(box);
}

// ONE PATH TO THE PROVIDER, whether the address came from a click on the list or
// from the box. Two copies of this would be two truths, and the one nobody used
// would be the one that rotted.
// hint: an address the person typed on this screen. It is echoed to the provider so the
// right account is pre-chosen; nothing read from the brain is ever put into it.
async function beginConnect(provider, scope, mailbox, btn, restore, hint) {
  if (btn) btn.disabled = true;
  const giveBack = () => { if (btn) btn.disabled = false; if (restore) restore(); };
  try {
    // source_begin resolves the acting identity from the token. There is no
    // identity to pass, which is the point. And nothing on the far side of the
    // consent hop knows this surface's address, so this page says where to come
    // back to rather than anyone hard-coding it.
    const { data, error } = await sb.rpc("source_begin", {
      p_source_type: provider.type, p_scope: scope, p_mailbox: mailbox || null,
      p_return_to: location.origin + location.pathname,
    });
    if (error) throw error;

    // A typed address tries the owner path first: an owner's own sign-in is then read
    // through that sign-in. Anyone else is connected for themselves.
    if (!data?.ok && data?.reason === "owner_only" && hint && scope === "admin") {
      return beginConnect(provider, "individual", mailbox, btn, restore, hint);
    }

    if (!data?.ok) {
      giveBack();
      return stageStopped({
        unbound:    "You are not signed in to a brain identity, so nothing can be connected. Sign in first.",
        owner_only: "Connecting on behalf of the firm is an owner-level act, and this identity is not an owner.",
        not_wired:  "That provider is not wired up, so there is nothing to consent to yet.",
        no_mailbox: "No address to connect. Pick a mailbox, or type one.",
        own_address_only: "A Google sign-in for calendar and contacts can only be started for your own address.",
      }[data?.reason] ?? `It stopped short: ${data?.reason ?? "unknown"}.`);
    }

    if (data.existing) {
      const n = el("div", "notice flagged");
      n.innerHTML = `<b>This source is already connected.</b> ${escape(data.note)}`;
      $("#connect-stage").appendChild(n);
    }
    // Hand off to the provider. The consent itself is a human act, by design.
    window.location.href = `${SUPABASE_URL}/functions/v1/oauth-start`
      + `?source_id=${encodeURIComponent(data.source_id)}`
      + (hint ? `&login_hint=${encodeURIComponent(hint)}` : "");
  } catch (e) {
    giveBack();
    stageStopped(`The connect could not be started: ${plainWords(String(e?.message ?? e))}`);
  }
}

// The one Google sign-in per person (seat calendar-contacts): always the signed-in person's own address,
// through the same path as every other connect.
function googleConnect(btn, restore) {
  const me = shape?.viewer?.email || null;
  return beginConnect({ name: "Google", type: "google" }, "individual", me, btn, restore, me);
}

function consentButton(provider, scope, groupKey) {
  const wrap = el("div", "actions");
  const b = el("button", "go");
  b.type = "button";
  b.textContent = `Continue to ${provider.name}`;
  b.addEventListener("click", () => {
    const label = b.textContent;
    b.textContent = "Preparing\u2026";
    beginConnect(provider, scope, $("#mbx")?.value?.trim() || null, b,
      () => { b.textContent = label; });
  });
  wrap.appendChild(b);
  return wrap;
}

function stageStopped(msg) {
  const n = el("div", "notice flagged");
  n.textContent = msg;
  $("#connect-stage").appendChild(n);
}

// WHAT READING WILL COST, BEFORE IT IS READ (seat read-estimate, 2026-10-23). The figure comes from lens-ask
// {read_estimate}: what one email or file actually cost to read in this business (the vendor's meter), times what is
// counted. Owner only; anyone else sees nothing here. No measurement, no figure: the reason is shown instead.
// Superseded 2026-10-23: the 'Not finished in this build: the cost figure itself is not calculated yet' notice that
// stood here since the Loose files tile was drawn. The figure is real now; keeping a drop is the part still to build.
const money2 = (n) => '$' + Number(n || 0).toFixed(2);
const perItem = (n) => '$' + Number(n || 0).toFixed(Number(n) < 0.1 ? 3 : 2);
async function readEstimate(q) { return await askBody({ read_estimate: q }); }
function estimateLine(r, what) {
  const e = r?.estimate, b = r?.balance || {};
  if (!r || r.ok !== true) return r?.error && !String(r.error).startsWith('not_owner') ? `No figure: ${r.error}` : null;
  if (!e || e.ok !== true) return `No figure: ${e?.reason ?? 'it could not be worked out'}.`;
  const bal = b.balance_left_usd !== undefined && b.balance_left_usd !== null ? ` Your AI balance is ${money2(b.balance_left_usd)}.` : '';
  return what(e) + bal;
}
async function readCostNote(stage, groupKey) {
  if (groupKey !== 'email' && groupKey !== 'drives') return;
  const n = el('p', 'quiet working no-late'); n.textContent = 'Working out what reading costs here';
  stage.appendChild(n);
  const r = await readEstimate({});
  n.classList.remove('working', 'no-late');
  const line = estimateLine(r, (e) => groupKey === 'email'
    ? `Reading mail costs about ${perItem(e.per_message_usd)} a message with its attachments, measured from your own reading. `
      + `Once a mailbox is pointed at, it is counted first (free, nothing is read) and the box can tell you the figure: ask 'what would it cost to read this mailbox back to 2024?'.`
    : `Reading a drive costs about ${perItem(e.per_file_usd)} a file, measured from your own reading; pictures and video are not read and cost nothing.`);
  if (!line) { n.remove(); return; }
  // Superseded 2026-10-24 (seat read-approval): 'Today reading starts as soon as a source is connected; approving the
  // figure first is the next step.' A mailbox now holds its older mail until the owner chooses; a drive does not yet.
  n.textContent = line + (groupKey === 'email'
    ? ' When a mailbox is connected, new mail is read from then on; its older mail waits until you choose, on the Brain tab, whether to make it searchable or have it understood, each with its price.'
    : ' A drive is still read in full as soon as it is connected; choosing first is built for mailboxes so far.');
}

// Loose files: the owner picks files; this page counts them and their kinds (nothing is uploaded to count them) and
// shows what reading them would cost. Keeping a drop in the brain is not built yet, and it says so.
const NOT_READ = /^(image|video)[/]/;
function stageLoose(stage) {
  const n = el('div', 'notice');
  n.innerHTML = `<b>See what reading a set of files costs, before anything is read.</b> Pick the files: they are counted `
    + `here, on this computer, and nothing is sent or read to count them.`;
  const pick = el('input', ''); pick.type = 'file'; pick.multiple = true; pick.hidden = true;
  const go = el('button', 'go'); go.type = 'button'; go.textContent = 'Pick Files to Count';
  go.addEventListener('click', () => pick.click());
  const out = el('div', '');
  pick.addEventListener('change', async () => {
    const files = [...pick.files]; pick.value = '';
    if (!files.length) return;
    const readable = files.filter((f) => !NOT_READ.test(f.type || ''));
    const skipped = files.length - readable.length;
    const mb = files.reduce((a, f) => a + f.size, 0) / 1000000;
    out.innerHTML = '';
    const w = el('p', 'working'); w.textContent = `Counting ${files.length} ${files.length === 1 ? 'file' : 'files'}`;
    out.appendChild(w);
    const r = await readEstimate({ drop_files: readable.length });
    w.remove();
    const line = estimateLine(r, (e) => {
      const d = (e.sources || [])[0] || {};
      return `${readable.length} ${readable.length === 1 ? 'file' : 'files'} to read (${mb.toFixed(1)} MB in all)`
        + (skipped ? `, and ${skipped} ${skipped === 1 ? 'picture or video' : 'pictures or videos'} that would not be read` : '')
        + `. Reading them costs about ${money2(d.first_read_usd)}, between ${money2(d.first_read_low_usd)} and ${money2(d.first_read_high_usd)}. `
        + `A drop is read once, so nothing comes after it.`;
    });
    const p = el('div', line && !line.startsWith('No figure') ? 'notice' : 'notice flagged');
    p.textContent = line || 'No figure: you are not the owner, so what reading costs is not shown.';
    const later = el('p', 'quiet');
    later.textContent = 'Keeping a set of files in the brain is not built yet, so nothing is read from here. '
      + 'To have files read now, add them to a question with the + in Vera’s box: they are read with that question and not kept.';
    out.append(p, later);
  });
  const back = el('button', 'go ghost');
  back.type = 'button'; back.textContent = 'Back to All Sources';
  back.addEventListener('click', stageTypes);
  const acts = el('div', 'actions'); acts.append(go, back);
  stage.append(n, pick, acts, out);
}

// ── what this screen did, said in the conversation panel ─────────────────────
// It reports what this surface DID (a source resumed, a mailbox adopted, a sign-in declined).
function say(text, asked) {
  const log = $("#dock-turns");
  if (asked) { const q = el("div", "turn asked"); q.textContent = asked; log.appendChild(q); }
  const a = el("div", "turn said");
  a.textContent = text;
  log.appendChild(a);
  openPanel();
  a.scrollIntoView({ block: "nearest" });
}

// ── THE CONVERSATION PANEL (seat conversation-panel, Alex 2026-10-12) ──────────
// SHOW only: where the one conversation is drawn and whether it is on screen. It asks nothing and keeps
// nothing (ask() and keepTurn() do). Three states, all reversible without a refresh: open (on the right; the
// tab reflows beside it on a wide screen, it overlays a narrow one, it is the whole screen on a phone), full
// (widened over the tab), and put away (a tab on the right edge, named after the conversation, which reopens
// it with the same scroll). Esc puts it away. The state is per page; nothing is stored.
let panelScroll = 0;
function panelTitle(t) {
  if (!$("#panel")) return;
  const s = String(t || "").trim();
  const name = s ? (s.length > 48 ? s.slice(0, 46).trimEnd() + "..." : s) : "New Conversation";
  $("#panel-title").textContent = name;
  $("#panel-tab-name").textContent = name;
  $("#panel-tab").setAttribute("aria-label", "Open the conversation: " + name);
}
function panelOpen() { return !!$("#panel") && !$("#panel").hidden; }
function openPanel() {
  const p = $("#panel");
  if (!p) return;
  if (p.classList.contains("in-work")) { drawBox(); return; }   // on Work the conversation is the page itself
  if (p.hidden) {
    p.hidden = false;
    $("#panel-tab").hidden = true;
    document.body.dataset.panel = p.classList.contains("full") ? "full" : "open";
    $("#panel-body").scrollTop = panelScroll;
  }
  drawBox();
}
function putAway() {
  const p = $("#panel");
  if (!p || p.hidden || p.classList.contains("in-work")) return;
  panelScroll = $("#panel-body").scrollTop;
  p.hidden = true;
  delete document.body.dataset.panel;
  // The tab on the edge only when there is something to come back to.
  const has = !!$("#answer-in").children.length || !!$("#dock-turns").children.length;
  $("#panel-tab").hidden = !has;
  if (has) $("#panel-tab").focus({ preventScroll: true });
  drawBox();
}
function fullPanel(on) {
  const p = $("#panel");
  const full = on ?? !p.classList.contains("full");
  p.classList.toggle("full", full);
  $("#panel-full").setAttribute("aria-pressed", String(full));
  $("#panel-full").setAttribute("aria-label", full ? "Back beside the tab" : "Full screen");
  $("#panel-full").title = full ? "Back beside the tab" : "Full screen";
  if (!p.hidden) document.body.dataset.panel = full ? "full" : "open";
}
(function wirePanel() {
  if (!$("#panel")) return;
  $("#panel-away").addEventListener("click", putAway);
  $("#panel-full").addEventListener("click", () => fullPanel());
  $("#panel-new").addEventListener("click", () => newChat(null));
  $("#panel-work")?.addEventListener("click", () => { userMoved = true; goTab('work'); });
  $("#panel-list")?.addEventListener("click", () => $("#s-work")?.classList.toggle("list-open"));
  $("#work-view-close")?.addEventListener("click", closeWide);
  $("#panel-tab").addEventListener("click", () => { openPanel(); $("#panel-input").focus({ preventScroll: true }); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !panelOpen() || e.defaultPrevented) return;
    // Esc first closes what is open on top (a menu, the box's examples); only then the panel.
    if (document.querySelector(".work-menu") || !$("#onebox-tips").hidden) return;
    putAway();
  });
  // On a phone: pull the panel down by its handle or header to put it away.
  let y0 = null;
  const start = (e) => { if (window.innerWidth <= 720) y0 = e.touches[0].clientY; };
  const move = (e) => {
    if (y0 === null) return;
    const dy = e.touches[0].clientY - y0;
    if (dy > 0) $("#panel").style.transform = "translateY(" + dy + "px)";
  };
  const end = (e) => {
    if (y0 === null) return;
    const dy = (e.changedTouches[0]?.clientY ?? y0) - y0;
    y0 = null;
    $("#panel").style.transform = "";
    if (dy > 90) putAway();
  };
  for (const h of [$("#panel-handle"), document.querySelector(".panel-head")]) {
    h.addEventListener("touchstart", start, { passive: true });
    h.addEventListener("touchmove", move, { passive: true });
    h.addEventListener("touchend", end);
  }
})();

// WHAT VERA NEEDS FROM THIS FILE, IN ONE PLACE (seat vera-one-door, 2026-11-14). fill/vera.js is the conversation's face on every tab;
// it opens and puts away this one panel, posts a send through the person's own session, and brings back the conversation she was
// in. SUPERSEDES vera.js pressing the tabs' hidden Ask button to open the panel (seat vera-on-brain-2's live objection).
window.toolLens = {
  open: () => openPanel(), away: () => putAway(), isOpen: () => panelOpen(),
  post: async (path, body) => {
    const { data } = await sb.auth.getSession();
    const jwt = data?.session?.access_token;
    if (!jwt) return { status: 401, j: { ok: false, error: "You are not signed in on this browser, so there is nobody to act as." } };
    const r = await fetch(SUPABASE_URL + path, { method: "POST", headers: { Authorization: `Bearer ${jwt}`, apikey: PUBLISHABLE_KEY, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return { status: r.status, j: await r.json().catch(() => null) };
  },
  // ONE CONTINUING CONVERSATION (decision 1175.1, 1113.1): after a reload the conversation she was in today comes back, unless one
  // is already on screen. Only her own general conversation (not an email's or an order's own chat), last used within 12 hours;
  // older ones stay in Work. Reads work_list and work_open as her; a refusal leaves a new conversation, said nowhere.
  latest: async () => {
    if (workChat || workOrder || asking || $("#answer-in")?.children.length) return false;
    let data = null;
    try { const r = await sb.rpc("work_list", {}); data = r.error ? null : r.data; } catch (_) { data = null; }
    if (!data?.ok) return false;
    const c = (data.chats || []).filter((x) => !x.about && x.updated_at && Date.now() - Date.parse(x.updated_at) < 12 * 3600000)
      .sort((a, b) => Date.parse(b.updated_at) - Date.parse(a.updated_at))[0];
    if (!c || workChat || asking || $("#answer-in")?.children.length) return false;
    const was = panelOpen();
    await openChat(c.id);
    if (!was && !$("#panel").classList.contains("in-work")) putAway();
    return true;
  },
};

// -- the ask ----------------------------------------------------------------
// THE SERVER SETS THE STATE AND THIS FILE MAY NOT. lens-ask returns one of four
// states and carries an `answer` field in exactly ONE of them. So nothing below
// needs a rule saying "do not present retrieval as an answer": in the other three
// states there is no field here to present. The code reads `state` and never
// infers one by counting records.
//
// The answer lands in the conversation panel, under the question that asked it, on every tab
// (seat conversation-panel, 2026-10-12).

const ASK_URL = `${SUPABASE_URL}/functions/v1/lens-ask`;
let asking = false;
let lastAsked = "";

const ASK_HEAD = {
  answered:        "Answer",
  records_only:    "What the record says",
  word_match_only: "A word match, not an answer",
  nothing_close:   "Nothing close to this",
};

function yearOf(iso) { return iso ? String(iso).slice(0, 4) : ""; }

// THE ANSWER LEADS. Everything else sits under it or behind a click.
//
// What this replaced, so it is not reinstated by someone reading only the code:
// twelve records were dumped down the page, ten of them titled "Untitled" and
// several showing raw HTML markup; the answer took three paragraphs to say it had
// found nothing; and "12 of 24 records were not read" - the most important line on
// the screen - sat at the bottom in grey.

// Markup never reaches the screen. A stored passage that is really an HTML email
// body is not text a person can read, so it is not shown as if it were.
function stripMarkup(s) {
  return String(s ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function looksLikeMarkup(s) {
  const t = String(s ?? "");
  if (!t) return false;
  return /<\/?(div|span|p|table|tr|td|th|br|img|a|html|body|head|style|font|meta|o:p)\b/i.test(t)
    || /style\s*=\s*["']/i.test(t)
    || (t.match(/&[a-z#0-9]+;/gi) || []).length > 2;
}

// TITLES CUT AT WORD BOUNDARIES, NEVER MID-WORD. Locked 2026-08-18.
function cutWords(s, max) {
  const t = String(s ?? "").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const sp = cut.lastIndexOf(" ");
  return (sp > 20 ? cut.slice(0, sp) : cut).replace(/[\s,;:.\-]+$/, "") + "\u2026";
}

// "Untitled" is not a name, it is the absence of one shown ten times over. A record
// with no title gets one derived from its own readable text, and failing that from
// the source it came from.
function titleFor(e) {
  const given = String(e.doc ?? "").trim();
  if (given && !/^untitled$/i.test(given)) return given;
  const clean = stripMarkup(e.snippet);
  if (clean.length > 12) return cutWords(clean, 64);
  const src = String(e.source ?? "").trim();
  return src ? "A record from " + src : "A record with no name";
}

// THE MODEL WRITES MARKDOWN AND THIS RENDERS IT. Until 2026-09-24 it did not, so a
// six-column table of contractor agreements arrived on screen as a single run of
// pipes and dashes, "**Contractor Agreements**" arrived with its asterisks, and
// "---" arrived as three hyphens. The content was right and unreadable.
//
// Markdown is rendered STRUCTURALLY, never by writing the model's text as HTML: the
// parser emits elements and every scrap of model text lands as a text node. So a
// table in the answer cannot inject markup, which is the reason the old renderer
// refused markdown in the first place. Refusing to PARSE it was the wrong fix for a
// real concern.
//
// Supported because the model emits it: headings, GFM tables, bullet and numbered
// lists, horizontal rules, inline bold, and [n] citations. Anything else stays text.

// Inline: [3] becomes a citation, **text** becomes emphasis, the rest is a text node.
// ORIGINS (lens-ask v17, seat answer-like-claude, Alex 2026-10-07). [w2] is a web page from this answer's own
// search, drawn as a mark that opens it in the list below; [g] is the model's general knowledge. Only [n] is a
// record of the company. QUIET MARKS (seat teach-process, 2026-10-13, Alex 2026-10-12: answers should read "more
// like what you would say when I ask you"): [g] and [bN] are a small superscript sign with their meaning on hover,
// explained ONCE under the answer by markNote, instead of "(general knowledge)" / "(read live)" on every line. The
// label is kept (decision 2026-10-07: general knowledge is never presented as a company fact); only its volume moved. Split by hand, not by pattern, so this file stays
// writable (see PATTERNS ARE BUILT, below).
function inlineInto(parent, text) {
  const s = String(text);
  let i = 0, plain = "";
  const flush = () => { if (plain) { inlineBase(parent, plain); plain = ""; } };
  while (i < s.length) {
    if (s[i] === "[") {
      const j = s.indexOf("]", i);
      const inner = j > i ? s.slice(i + 1, j) : "";
      if (inner === "g") {
        flush();
        const m = el("sup", "cite-q"); m.textContent = QUIET_MARK.g; m.dataset.k = "g"; m.title = QUIET_SAYS.g;
        parent.appendChild(m); i = j + 1; continue;
      }
      // [b2] (lens-ask v22/v23): a figure read live from a connected system (QuickBooks, Wise, HubSpot) when she
      // asked; which system is named in the first line under the answer. A quiet sign, like [g].
      if (inner[0] === "b" && inner.length > 1 && inner.length <= 3 && String(Number(inner.slice(1))) === inner.slice(1)) {
        flush();
        const m = el("sup", "cite-q"); m.textContent = QUIET_MARK.b; m.dataset.k = "b"; m.title = QUIET_SAYS.b;
        parent.appendChild(m); i = j + 1; continue;
      }
      const n = inner.slice(1);
      if (inner[0] === "w" && n.length > 0 && n.length <= 2 && String(Number(n)) === n) {
        flush(); spaceBefore(parent);
        const a = el("a", "cite cite-web"); a.href = "#"; a.dataset.web = n; a.textContent = "web " + n; a.title = "A web page found for this question";
        parent.appendChild(a); i = j + 1; continue;
      }
    }
    plain += s[i]; i++;
  }
  flush();
}
const QUIET_MARK = { g: "†", b: "‡" };
const QUIET_SAYS = { g: "From what I know in general, not from your business",
                     b: "Read from your connected accounts just now" };
// One line under the answer for each kind of quiet sign it carries, so the meaning is said once.
function markNote(slot) {
  for (const k of ["g", "b"]) {
    if (!slot.querySelector('sup.cite-q[data-k="' + k + '"]')) continue;
    const p = el("p", "ans-meta ans-mark-note");
    p.textContent = QUIET_MARK[k] + " " + QUIET_SAYS[k] + ".";
    slot.appendChild(p);
  }
}
function spaceBefore(parent) {
  const prev = parent.lastChild;
  if (prev && !(prev.nodeType === 3 && prev.textContent.endsWith(" "))) parent.appendChild(document.createTextNode(" "));
}
function inlineBase(parent, text) {
  for (const part of String(text).split(/(\[\d+\]|\*\*[^*]+\*\*)/)) {
    if (!part) continue;
    const c = /^\[(\d+)\]$/.exec(part);
    if (c) {
      // SOURCE NUMBERS NEVER TOUCH A NAME OR EACH OTHER (seat show, 2026-10-01): "[15][16]"
      // after a bold name drew as one run of digits glued to the name.
      const prev = parent.lastChild;
      if (prev && !(prev.nodeType === 3 && prev.textContent.endsWith(" "))) parent.appendChild(document.createTextNode(" "));
      const a = el("a", "cite");
      a.href = "#rec-" + c[1];
      a.textContent = c[1];
      a.dataset.rec = c[1];
      parent.appendChild(a);
      continue;
    }
    const b = /^\*\*([^*]+)\*\*$/.exec(part);
    if (b) {
      const s = el("strong");
      s.textContent = b[1];
      parent.appendChild(s);
      continue;
    }
    parent.appendChild(document.createTextNode(part));
  }
}
// Kept so older call sites and the harness keep working.
function citedInto(parent, block) { inlineInto(parent, block); }

function splitRow(line) {
  return line.replace(/^\s*\|/, "").replace(/\|\s*$/, "").split("|").map((s) => s.trim());
}

// A SET IS A TABLE WHEN THE MODEL SENDS ONE. Each cell carries its column name so the
// table can restack as labelled rows on a phone rather than scrolling off the side.
function tableOf(head, rows) {
  const box = el("div", "ans-table-wrap");
  const t = el("table", "ans-table");
  const thead = el("thead"), htr = el("tr");
  for (const h of head) { const th = el("th"); th.textContent = h; htr.appendChild(th); }
  thead.appendChild(htr); t.appendChild(thead);
  const tb = el("tbody");
  for (const r of rows) {
    const tr = el("tr");
    for (let i = 0; i < head.length; i++) {
      const td = el("td");
      td.dataset.label = head[i] || "";
      inlineInto(td, r[i] ?? "");
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
  t.appendChild(tb); box.appendChild(t);
  return box;
}

// PATTERNS ARE BUILT, NOT WRITTEN, and that is on purpose.
// The file-writing tool mangles escaped characters, which is what stopped this
// function landing for two days. Written as literals it carries backslashes,
// brace quantifiers and unicode escapes, and the write fails. Assembled from
// plain strings at runtime it carries none, and the write goes through.
// If you rewrite these as literal regexes you will not be able to save the file.
const BS = String.fromCharCode(92);
const RX = {
  rule:   new RegExp("^(-{3,}|[*]{3,}|_{3,})$"),
  head:   new RegExp("^#{1,6}" + BS + "s+(.*)$"),
  bold:   new RegExp("^[*][*](.+?)[*][*]:?$"),
  row:    new RegExp("^[|].*[|]" + BS + "s*$"),
  sep:    new RegExp("^[|][" + BS + "s:|-]+[|]" + BS + "s*$"),
  bullet: new RegExp("^([-*" + BS + "u2022]|" + BS + "d+[.)])" + BS + "s+"),
  digit:  new RegExp("^" + BS + "d"),
  stars:  new RegExp("[*][*]", "g"),
};

function mdOneBlock(wrap, lines, i, flush) {
  const t = lines[i].trim();

  // A rule between sections is redundant once the sections are headed.
  if (RX.rule.test(t)) { flush(); return i + 1; }

  const h = RX.head.exec(t) || RX.bold.exec(t);
  if (h) {
    flush();
    const hd = el("p", "ans-h");
    hd.textContent = h[1].replace(RX.stars, "").trim();
    wrap.appendChild(hd);
    return i + 1;
  }

  if (RX.row.test(t) && i + 1 < lines.length && RX.sep.test(lines[i + 1].trim())) {
    flush();
    const head = splitRow(t);
    let j = i + 2;
    const rows = [];
    while (j < lines.length && RX.row.test(lines[j].trim())) { rows.push(splitRow(lines[j].trim())); j++; }
    wrap.appendChild(tableOf(head, rows));
    return j;
  }

  if (RX.bullet.test(t)) {
    flush();
    const list = el(RX.digit.test(t) ? "ol" : "ul", "ans-list");
    let j = i;
    while (j < lines.length && RX.bullet.test(lines[j].trim())) {
      const li = el("li");
      inlineInto(li, lines[j].trim().replace(RX.bullet, ""));
      list.appendChild(li);
      j++;
    }
    wrap.appendChild(list);
    return j;
  }

  return -1;
}

function mdBlocks(text, cls) {
  const wrap = el("div", cls || "ans-prose");
  const lines = String(text).split(String.fromCharCode(10));
  let para = [];
  const flush = () => {
    if (!para.length) return;
    const p = el("p");
    inlineInto(p, para.join(" "));
    wrap.appendChild(p);
    para = [];
  };
  for (let i = 0; i < lines.length; ) {
    if (!lines[i].trim()) { flush(); i++; continue; }
    const next = mdOneBlock(wrap, lines, i, flush);
    if (next < 0) { para.push(lines[i].trim()); i++; continue; }
    i = next;
  }
  flush();
  return wrap;
}
function proseBlocks(text, cls) { return mdBlocks(text, cls); }

// EVIDENCE IS COLLAPSED BY DEFAULT, ALWAYS. Each record is its own disclosure, so a
// citation opens THAT passage rather than landing the reader in a wall of twelve.
function sourceName(s) {
  if (s.startsWith("gmail:")) return "Mail, " + s.slice(6);
  if (s.startsWith("drive:")) return "Files, " + s.slice(6);
  return s || "Other records";
}

function recordList(evidence, summaryText, notes) {
  const wrap = el("details", "recs");
  const sum = el("summary", "recs-sum");
  sum.textContent = `${summaryText} (${evidence.length})`;
  wrap.appendChild(sum);
  for (const n of Array.isArray(notes) ? notes : []) { const p = el("p", "quiet recs-note"); p.textContent = String(n); wrap.appendChild(p); }

  const ul = el("ul", "records");
  // GROUPED BY WHERE IT CAME FROM, newest first in each (seat answer, 2026-10-07: Alex asked for
  // "a quick summary of all the sources that touch on it"). Groups keep the order in which their
  // first record ranked; numbers and ids are unchanged, so every citation still finds its record.
  const order = [];
  const groups = new Map();
  for (const e of evidence) {
    const k = e.source ?? "";
    if (!groups.has(k)) { groups.set(k, []); order.push(k); }
    groups.get(k).push(e);
  }
  const sorted = [];
  for (const k of order) sorted.push(...groups.get(k).sort((a, b) => String(b.date ?? "").localeCompare(String(a.date ?? ""))));
  let lastGroup = null;
  for (const e of sorted) {
    if (order.length > 1 && (e.source ?? "") !== lastGroup) {
      lastGroup = e.source ?? "";
      const g = el("li", "record-group"); g.textContent = sourceName(lastGroup);
      ul.appendChild(g);
    }
    const li = el("li", "record");
    li.id = "rec-" + e.n;

    const d = el("details", "record-d");
    const s = el("summary", "record-head");
    const n = el("span", "record-n"); n.textContent = e.n;
    const doc = el("span", "record-doc"); doc.textContent = titleFor(e);
    const src = el("span", "record-src"); src.textContent = (e.date ? e.date + " · " : "") + (e.source ?? "");
    s.append(n, doc, src);
    d.appendChild(s);

    // Only an https url the server actually sent becomes a link. Anything else is
    // text: a dead link in an evidence panel teaches that citations are decorative.
    const openable = typeof e.open_url === "string" && /^https:\/\//.test(e.open_url);
    if (openable) {
      const go = el("a", "record-go");
      go.href = e.open_url; go.target = "_blank"; go.rel = "noopener noreferrer";
      go.textContent = "Open in " + (e.open_in || "the source");
      d.appendChild(go);
    }

    const raw = e.snippet ?? "";
    if (looksLikeMarkup(raw)) {
      const note = el("p", "record-note");
      note.textContent = openable
        ? "Stored as markup rather than readable text. Open the original to read it."
        : "Stored as markup rather than readable text.";
      d.appendChild(note);
    } else {
      const clean = stripMarkup(raw);
      if (clean) {
        const snip = el("p", "record-snip");
        snip.textContent = cutWords(clean, 700);
        d.appendChild(snip);
      }
    }

    li.appendChild(d);
    ul.appendChild(li);
  }
  wrap.appendChild(ul);
  return wrap;
}

function askProblem(slot, msg) {
  slot.innerHTML = "";
  const p = el("p", "ans-lead");
  p.textContent = msg || "That did not get an answer.";
  slot.appendChild(p);
}

// A SET ANSWER ARRIVES AS DATA AND IS DRAWN AS ONE TABLE (seat show, 2026-10-01).
// The target Alex agreed on 2026-10-01: the first line answers; one compact table, each
// name opening the email it came from; a dash where the record does not say; the
// not-counted rows behind one tap; one line for anything that could not be checked;
// ONE plain line on what was read. The boundary sits under the table here, not under
// the lead: that placement is the agreed target and supersedes, for set answers only,
// the 2026-09-14 rule that put the gap directly under the lead.
const DASH = String.fromCharCode(8211);
function tableAnswer(slot, body) {
  const t = body.table;
  const lead = el("p", "ans-lead");
  lead.textContent = String(t.lead || "");
  slot.appendChild(lead);

  const cols = Array.isArray(t.columns) ? t.columns : [];
  const rows = Array.isArray(t.rows) ? t.rows : [];
  if (rows.length) {
    // A fact search (lens-ask v43, seat super-search) names its own first two columns (Invoice and Customer, Subject and From).
    const two = Array.isArray(t.head) && t.head.length === 2 ? t.head.map(String) : ["Name", "Via"];
    const head = two.concat(cols);
    const box = el("div", "ans-table-wrap");
    const tb = el("table", "ans-table");
    const thead = el("thead"), htr = el("tr");
    for (const h of head) { const th = el("th"); th.textContent = h; htr.appendChild(th); }
    thead.appendChild(htr); tb.appendChild(thead);
    const body2 = el("tbody");
    for (const r of rows) {
      const tr = el("tr");
      const name = el("td"); name.dataset.label = two[0];
      name.appendChild(openName(r.name, r.open_url));
      const via = el("td"); via.dataset.label = two[1]; via.textContent = r.via || (t.head ? "" : "direct");
      tr.append(name, via);
      for (const c of cols) {
        const td = el("td"); td.dataset.label = c;
        const v = r.cells && typeof r.cells[c] === "string" ? r.cells[c] : "";
        td.textContent = v || DASH;
        tr.appendChild(td);
      }
      body2.appendChild(tr);
    }
    tb.appendChild(body2); box.appendChild(tb);
    slot.appendChild(box);
  }

  const nc = Array.isArray(t.not_counted) ? t.not_counted : [];
  if (nc.length) {
    const fold = el("details", "recs");
    const sum = el("summary", "recs-sum");
    sum.textContent = `${nc.length} more ${nc.length === 1 ? "was" : "were"} linked but not counted`;
    fold.appendChild(sum);
    const ul = el("ul", "ans-list");
    for (const r of nc) {
      const li = el("li");
      li.appendChild(openName(r.name, r.open_url));
      if (r.why) li.appendChild(document.createTextNode(": " + r.why));
      ul.appendChild(li);
    }
    fold.appendChild(ul);
    slot.appendChild(fold);
  }

  if (t.not_checked) {
    const p = el("p", "ans-meta"); p.textContent = String(t.not_checked); slot.appendChild(p);
  }
  if (t.boundary) {
    const p = el("p", "ans-gap-lead"); p.textContent = String(t.boundary); slot.appendChild(p);
  }
}

// A name opens its source only when the server sent an https link for it.
function openName(name, url) {
  if (typeof url === "string" && url.startsWith("https://")) {
    const a = el("a");
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.textContent = String(name || "");
    return a;
  }
  return document.createTextNode(String(name || ""));
}

// THE EMAILS AN ANSWER RESTS ON (seat talk-to-the-tool, 2026-10-12, Alex 2026-10-11: "whenever I ask the tool
// anything, it goes back to the email screen"). A find is no longer a jump to Mail decided by the first word:
// every question goes to the conversation, and when the answer rests on emails, those emails are listed in it,
// each opening in its own mailbox on Mail. The list is read from the answer's own citations (lens-ask's open
// links into Gmail carry the mailbox and the email's id), so it shows exactly what the answer used and nothing
// the screen chose. The sources below still open each one in Gmail.
const GMAIL_OPEN = "https://mail.google.com/mail/u/";
function emailsOf(body) {
  const ev = (Array.isArray(body.citations) && body.citations.length) ? body.citations
    : (Array.isArray(body.evidence) ? body.evidence : []);
  const out = [], seen = new Set();
  for (const e of ev) {
    const u = String(e?.open_url || "");
    if (!u.startsWith(GMAIL_OPEN)) continue;
    const rest = u.slice(GMAIL_OPEN.length);
    const cut = rest.indexOf("/#all/");
    if (cut <= 0) continue;
    let mailbox = "";
    try { mailbox = decodeURIComponent(rest.slice(0, cut)); } catch (_) { continue; }
    const id = rest.slice(cut + 6);
    if (!mailbox.includes("@") || !id || seen.has(mailbox + "|" + id)) continue;
    seen.add(mailbox + "|" + id);
    out.push({ key: "gmail:" + mailbox, mailbox, id, title: String(e.doc || ""), snippet: String(e.snippet || "") });
  }
  return out;
}
const EMAILS_SHOWN = 8;
function emailList(mails) {
  const box = el("div", "ans-emails");
  const h = el("p", "ans-emails-head");
  h.textContent = mails.length === 1 ? "The email this rests on" : `The ${mails.length} emails this rests on`;
  box.appendChild(h);
  const ul = el("ul", "ans-emails-list");
  for (const m of mails.slice(0, EMAILS_SHOWN)) {
    const li = el("li");
    const b = el("button", "ans-email");
    b.type = "button";
    b.title = "Open this email";
    const t = el("span", "ans-email-subj"); t.textContent = m.title || "(No subject)";
    const w = el("span", "ans-email-box"); w.textContent = m.mailbox;
    b.append(t, w);
    const sn = m.snippet.split(String.fromCharCode(10)).map((s) => s.trim()).filter(Boolean).join(" ").slice(0, 140);
    if (sn) { const s = el("span", "ans-email-snip"); s.textContent = sn; b.appendChild(s); }
    b.addEventListener("click", () => openFromAnswer(m.key, m.id));
    li.appendChild(b);
    ul.appendChild(li);
  }
  box.appendChild(ul);
  if (mails.length > EMAILS_SHOWN) {
    const p = el("p", "quiet");
    p.textContent = `${mails.length - EMAILS_SHOWN} more are in the records below.`;
    box.appendChild(p);
  }
  // SOMEONE PRETENDING TO BE US (seat fraud-watch, 2026-10-27): when an answer rests on an email the brain flagged
  // as pretending to be a person of the business or pressing for a payment to someone new, it says so above the
  // emails and the email carries its warning. item_warnings decides who sees it (anyone who can open that mailbox);
  // a check that could not run is said, never shown as no warning.
  sb.rpc("item_warnings", { p_sources: mails.map((m) => m.key), p_ids: mails.map((m) => m.id) }).then(({ data, error }) => {
    if (error || !data || data.ok === false) {
      const p = el("p", "state stalled");
      p.textContent = "Whether these emails pretend to be someone could not be checked just now.";
      box.insertBefore(p, ul);
      return;
    }
    const ws = data.warnings || [];
    if (!ws.length) return;
    const lead = el("p", "ans-warning");
    lead.setAttribute("role", "alert");
    lead.textContent = (ws.length === 1 ? "One email this answer rests on is not from who it says." : `${ws.length} emails this answer rests on are not from who they say.`) + " Do not act on what they ask.";
    box.insertBefore(lead, ul);
    const byKey = new Map(ws.map((w) => [w.source + "|" + w.id, w]));
    ul.querySelectorAll("button.ans-email").forEach((b, i) => {
      const m = mails[i]; const w = m && byKey.get(m.key + "|" + m.id);
      if (!w) return;
      const s = el("span", "ans-email-warn"); s.textContent = w.line;
      b.appendChild(s); b.classList.add("warned");
    });
  }).catch(() => {});
  return box;
}
// The one move to Mail: she opened an email from an answer.
function openFromAnswer(key, id) { userMoved = true; goto("s-lens", "email"); openEmail(key, id); }

// HEARING A SPOKEN QUESTION where the browser cannot (box.js microphone, seat talk-to-the-tool): the recording
// goes to lens-ask, which writes it down and sends back only the words. As the signed-in person, like every ask.
async function hearSpoken(b64, mime) {
  const { data } = await sb.auth.getSession();
  const jwt = data?.session?.access_token;
  if (!jwt) return { state: "heard_failed", answer: "You are not signed in on this browser, so nothing can be written down. Sign in and try again." };
  const r = await fetch(ASK_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${jwt}`, apikey: PUBLISHABLE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ listen: b64, mime_type: mime }),
  });
  const j = await r.json().catch(() => null);
  return j ?? { state: "heard_failed", answer: "The Tool did not answer. Nothing was changed; try again in a moment." };
}

// ANSWERS BECOME CHARTS AND FILES (seat work-outputs, 2026-10-10). Every answer drawn anywhere passes here once,
// so its chart and the PDF / Spreadsheet / Slides buttons come with it, kept answers and the email conversation
// included. outputs.js builds files in the browser from the body drawn here and sends nothing.
// FIND FIRST (seat find-first): what find.js needs from here, the same functions every answer uses.
const findCtx = (opts) => ({ el, askBody, renderAsk, keepTurn, rpc: (name, args) => sb.rpc(name, args), q: (opts && opts.q) || "" });
const OUT_CTX = { askUrl: ASK_URL, key: PUBLISHABLE_KEY, session: () => sb.auth.getSession(),
  // A PDF made from an answer also shows wide beside the conversation (seat conversation-panel, item 15).
  view: (title, url) => { const f = el('iframe', 'wide-pdf'); f.src = url; f.dataset.blob = url; f.title = title; showWide(title, f); } };
// ONE RENDERER, ONE SET OF ANSWER ACTIONS (seat teach-process, 2026-10-13). Save as test used to be added by ask()
// after this call, so answers on Mail and reopened chats had none. Now every answer drawn anywhere gets Teach and
// Save as test here, for the owner. opts.q is her question when the caller has it; otherwise it is read from the
// turn's own question line. A turn without a question line (Mail's automatic briefing) gets no actions.
function renderAsk(slot, body, opts) {
  // A draft written inside an order (lens-ask state 'draft', asked with the order's email as its anchor; seat work-tab).
  if (body && body.state === "draft" && body.draft) {
    // Outside an order the draft is Vera's one-off action (seat vera-one-door, decision 1175.2): To, subject, words, Send, Change, Not Now (fill/act.js through vera.js).
    if (!workOrder && typeof window.veraDraft === "function") { slot.innerHTML = ""; window.veraDraft(slot, body, !!opts); costLine(slot, body); return; }   // opts: asked just now; a kept draft opened again is shown, not sendable
    draftCard(slot, body, workOrder); return;
  }
  drawAsk.opts = opts || null;
  drawAsk(slot, body);
  dropEchoHeading(slot);
  try { attachOutputs(slot, body, OUT_CTX); }
  catch (e) { const p = el("p", "quiet"); p.textContent = `The chart or the file buttons could not be drawn: ${plainWords(String(e?.message ?? e))}`; slot.appendChild(p); }
  wideButtons(slot);
  markNote(slot);
  costLine(slot, body);
  reusedLine(slot, body, opts);
  answerActions(slot, body, opts);
}
// GIVEN AGAIN (seat versions-reuse, 2026-10-23, decision 1011 item 6). lens-ask v38 may answer a question nearly the same as
// one answered before for someone with exactly her access, when nothing that answer read has changed since: it comes back at
// once and costs nothing. Said under the answer, with one press to have it worked out again.
function reusedLine(slot, body, opts) {
  const r = body && body.reused;
  if (!r) return;
  const q = (opts && opts.q) || slot.closest(".answer-turn")?.querySelector(".answer-asked")?.textContent || "";
  const box = el("div", "ans-reused");
  const p = el("p", "quiet");
  p.textContent = "Answered " + String(r.when || "earlier") + "; nothing it used has changed since, so it is shown again at no cost.";
  box.appendChild(p);
  if (q.trim()) {
    const b = el("button", "go ghost");
    b.type = "button";
    b.textContent = "Ask Fresh";
    b.title = "Work this answer out again from your records";
    b.addEventListener("click", async () => {
      b.disabled = true;
      const wait = el("p", "quiet working"); wait.textContent = "Asking fresh. This takes about 10 to 30 seconds.";
      box.appendChild(wait);
      const res = await askBody({ question: q, tz: zone(), plan_first: true, fresh: true });
      if (!res || res.ok !== true) { wait.classList.remove("working"); wait.textContent = (res && res.error) || "The fresh answer could not be had just now."; b.disabled = false; return; }
      slot.innerHTML = "";
      renderAsk(slot, res, opts);
    });
    box.appendChild(b);
  }
  slot.appendChild(box);
}
// WHAT THIS ANSWER COST (seat model-costs, 2026-10-22): one quiet grey line under the answer, owner only. lens-ask
// puts the cost on the owner's replies only, so nobody else ever receives it. Less than a cent is said in words.
// Work whose price did not come back is said, never counted as free.
function costLine(slot, body) {
  const c = body && body.cost;
  if (!c || typeof c.usd !== "number") return;
  const p = el("p", "quiet ans-cost");
  p.textContent = c.reused === true ? "Given again: no AI was asked, so it cost nothing" + (typeof c.saved_usd === "number" && c.saved_usd >= 0.005 ? " (the first time it cost $" + c.saved_usd.toFixed(2) + ")." : ".")
    : (c.usd < 0.005 ? "This answer cost less than a cent." : "This answer cost $" + c.usd.toFixed(2) + ".")
    + (Number(c.unpriced_calls) > 0 ? " Part of the work for it has no price yet." : "");
  slot.appendChild(p);
}
// OWNER ONLY, as a courtesy: lens-ask refuses a non-owner's teaching (teach_refused) and stored_test_create refuses
// a non-owner's test, each with a reason. Not drawn under a teaching exchange itself or a who-sees-what preview.
function answerActions(slot, body, opts) {
  if (!shape?.viewer?.all_access || !body) return;
  const st = String(body.state || "");
  if (st.startsWith("teach_") || st.startsWith("plan") || st === "access_instruction") return;
  const q = (opts && opts.q) || slot.closest(".answer-turn")?.querySelector(".answer-asked")?.textContent || "";
  if (!q.trim()) return;
  const bar = el("div", "ans-actions");
  bar.append(teachButton(q), saveAsTest(q, opts?.follows ?? null));
  slot.appendChild(bar);
}

// TEACH WHERE TO LOOK (seat teach-process, 2026-10-13; Alex 2026-10-12 23:25 PT: "If I say there's a bill rate and a
// pay rate for <contractor>, go out and find it. You should find it in an SOW..."). She says, in her words, where
// answers to this KIND of question live and how to put them together. lens-ask reads it back in one sentence
// (teach_readback); nothing is kept until she says yes (teach_confirm). What she taught then steers every later
// question of that kind. Typing "next time, look in ..." in the box does the same. One exchange, drawn by
// teachAnswer, whichever way it started.
function teachButton(q) {
  const wrap = el("div", "t-teach");
  const open = el("button", "go ghost");
  open.type = "button";
  open.textContent = "Teach";
  open.title = "Tell the Tool where answers like this one live";
  open.addEventListener("click", () => { open.hidden = true; wrap.appendChild(teachForm(q)); }, { once: true });
  wrap.appendChild(open);
  return wrap;
}
function teachForm(q) {
  const box = el("div", "t-form");
  box.innerHTML = `
    <p class="quiet">For questions like this one, where should I look first, and how do I put it together?
      Say it the way you would tell a new assistant.</p>
    <label class="t-field">Where the answer lives
      <textarea rows="3" class="t-words" placeholder="For example: it is in the signed agreement with the client, the invoices both ways, and the rates spreadsheet."></textarea></label>
    <div class="actions"><button class="go t-read" type="button">Read it back to me</button></div>
    <div class="t-back" aria-live="polite"></div>`;
  const words = box.querySelector(".t-words");
  setTimeout(() => words.focus(), 0);
  box.querySelector(".t-read").addEventListener("click", async (e) => {
    const btn = e.currentTarget, back = box.querySelector(".t-back");
    const w = words.value.trim();
    if (!w) { back.textContent = "Say where to look first."; return; }
    btn.disabled = true; back.innerHTML = ""; const wait = el("p", "quiet working"); wait.textContent = "Reading it back."; back.appendChild(wait);
    const res = await askBody({ teach: { words: w, question: q } });
    back.innerHTML = "";
    teachAnswer(back, res, () => { btn.disabled = false; words.focus(); });
    if (res?.state !== "teach_readback") btn.disabled = false;
  });
  return box;
}
// lens-ask with her own sign-in, for a body that is not an ordinary question. Never throws.
async function askBody(payload) {
  try {
    const { data } = await sb.auth.getSession();
    const jwt = data?.session?.access_token;
    if (!jwt) return { ok: false, error: "You are not signed in on this browser. Sign in and try again." };
    const r = await fetch(ASK_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${jwt}`, apikey: PUBLISHABLE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(Object.assign({ tz: zone() }, payload)),
    });
    return (await r.json().catch(() => null)) ?? { ok: false, error: "The Tool did not answer. Nothing was changed; try again in a moment." };
  } catch (e) { return { ok: false, error: `The Tool could not be reached: ${plainWords(String(e?.message ?? e))}` }; }
}
// One teaching exchange. teach_readback: her words read back with Yes / Not quite. Yes keeps it (teach_kept) and
// offers to save her known answer as a test, linked to what she taught (teach_attach). Every other teach_ state is
// the server's own sentence. onRetry lets the form take her corrected words.
function teachAnswer(slot, body, onRetry) {
  if (!body || body.ok !== true) {
    const p = el("p", "state stalled"); p.textContent = body?.error ?? "Nothing came back. Nothing was kept."; slot.appendChild(p); return;
  }
  const lead = el("p", "ans-lead"); lead.textContent = String(body.answer || body.state_reason || "");
  slot.appendChild(lead);
  if (body.state !== "teach_readback" || !body.teach) return;
  const acts = el("div", "actions");
  const yes = el("button", "go"); yes.type = "button"; yes.textContent = "Yes, Keep It";
  const no = el("button", "go ghost"); no.type = "button"; no.textContent = "Not Quite";
  acts.append(yes, no);
  slot.appendChild(acts);
  const said = el("div", "t-said"); said.setAttribute("aria-live", "polite"); slot.appendChild(said);
  no.addEventListener("click", () => {
    acts.remove();
    const p = el("p", "quiet"); p.textContent = "Nothing was kept. Say it again in your own words and I will read it back.";
    said.replaceChildren(p);
    if (onRetry) onRetry(); else $("#panel-input")?.focus();
  });
  yes.addEventListener("click", async () => {
    yes.disabled = true; no.disabled = true;
    const w = el("p", "quiet working"); w.textContent = "Keeping it."; said.replaceChildren(w);
    const kept = await askBody({ teach_confirm: body.teach });
    said.innerHTML = "";
    if (!kept || kept.ok !== true || kept.state !== "teach_kept") {
      teachAnswer(said, kept); yes.disabled = false; no.disabled = false; return;
    }
    acts.remove();
    const p = el("p", "ans-lead"); p.textContent = String(kept.answer || "Kept."); said.appendChild(p);
    const q = String(body.teach.question || "").trim();
    if (!q || !kept.teach?.id) return;
    const offer = el("p", "quiet"); offer.textContent = "If you know the right answer to that question, save it as a test, so I check myself against it after every change.";
    said.appendChild(offer);
    said.appendChild(saveAsTest(q, null, async (testId) => {
      const linked = await askBody({ teach_attach: { id: kept.teach.id, test: testId } });
      const l = el("p", "quiet"); l.textContent = linked?.ok === true ? String(linked.answer || "The test is kept with what you taught.") : (linked?.error ?? "The test was saved but not linked.");
      said.appendChild(l);
    }));
  });
}
// PLAN FIRST (seat plan-first, 2026-10-13, decision 1000; Alex: "Lay out first what the tool is going to do... is there
// any specific place I should look"). lens-ask v32 answers a question that combines sources, calculates or lists across
// people or time with a plan (state 'plan'), and nothing is computed until she presses Go. Change takes her words; the
// plan comes back revised and, for the owner, what she said is offered as "Learned: ..." to keep for that kind of
// question (the same teach_confirm the Teach button uses). A way she has agreed several times runs after a short pause
// unless she taps Change. The turn is kept in Work once, with the answer, not with the plan.
// WHAT WAS NOT READ, OR CUT (seat lens-ask-by-mechanism, 2026-10-30, finding 3 of seat legs-said): ONE part draws the server's
// completeness lines, for an answer and for a plan alike. Until now only the answer drew them, so a plan whose reading of the places
// she can reach failed said nothing about it. Never computed on this side; the server sends the lines empty when nothing was lost.
function gapBox(body) {
  if (!Array.isArray(body.completeness) || !body.completeness.length) return null;
  const box = el("div", "ans-gap");
  const first = el("p", "ans-gap-lead");
  first.textContent = String(body.completeness[0]);
  box.appendChild(first);
  if (body.completeness.length > 1) {
    const ul = el("ul", "ans-gap-list");
    for (const line of body.completeness.slice(1)) {
      const li = el("li"); li.textContent = String(line); ul.appendChild(li);
    }
    box.appendChild(ul);
  }
  return box;
}

function planCard(slot, body, opts) {
  const plan = body.plan;
  const q = (opts && opts.q) || slot.closest(".answer-turn")?.querySelector(".answer-asked")?.textContent || "";
  const card = el("div", "plan-card");
  if (plan.auto?.line) { const a = el("p", "ans-lead"); a.textContent = plan.auto.line; card.appendChild(a); }
  const gap = gapBox(body);
  if (gap) card.appendChild(gap);
  const rows = [["What I understood", plan.understood], ["Where I'll look", null], ["How I'll put it together", plan.how]];
  if (plan.unsure) rows.push(["What I'm not sure of", plan.unsure]);
  for (const [k, v] of rows) {
    const h = el("p", "plan-k"); h.textContent = k; card.appendChild(h);
    if (v === null) {
      const ul = el("ul", "plan-places");
      for (const p of plan.places) { const li = el("li"); li.textContent = p; ul.appendChild(li); }
      card.appendChild(ul);
    } else { const p = el("p", "plan-v"); p.textContent = v; card.appendChild(p); }
  }
  // THE CHEAPER PATH, OFFERED ONCE (seat find-first, brief item 7b): a plan over everything about one party offers to bring
  // together just that material first. It never refuses the broad way: Go still runs the plan as it is.
  if (plan.find_first && plan.find) {
    const cheap = el("div", "plan-find");
    const t = el("p", "plan-v"); t.textContent = "Cheaper first: I can bring together " + plan.find_first + ", then answer from that.";
    const b = el("button", "go ghost"); b.type = "button"; b.textContent = "Bring It Together First";
    b.addEventListener("click", async () => {
      stopAuto(); b.disabled = true; go.disabled = true;
      const wait = el("p", "answer-wait working"); wait.textContent = "Bringing it together."; slot.replaceChildren(wait);
      const res = await askBody({ question: q, find: plan.find });
      if (!res || res.ok !== true) { askProblem(slot, res?.error ?? "That could not be brought together just now."); return; }
      renderAsk(slot, res, opts);
      await keepTurn(slot, q, res);
    });
    cheap.append(t, b); card.appendChild(cheap);
  }
  const askLine = el("p", "plan-ask"); askLine.textContent = "Anywhere specific I should look?"; card.appendChild(askLine);
  const acts = el("div", "actions");
  const go = el("button", "go"); go.type = "button"; go.textContent = "Go";
  const change = el("button", "go ghost"); change.type = "button"; change.textContent = "Change";
  acts.append(go, change);
  card.appendChild(acts);
  const form = el("div", "t-form"); form.hidden = true;
  form.innerHTML = `<label class="t-field">Where to look, or what to change
      <textarea rows="2" class="plan-words" placeholder="For example: the rates are in the payroll spreadsheet; leave out last year's contracts."></textarea></label>
    <div class="actions"><button class="go plan-redo" type="button">Change the plan</button></div>`;
  card.appendChild(form);
  const said = el("div", "t-said"); said.setAttribute("aria-live", "polite"); card.appendChild(said);
  slot.appendChild(card);

  let timer = null;
  const stopAuto = () => { if (timer) { clearInterval(timer); timer = null; } const c = card.querySelector(".plan-count"); if (c) c.remove(); };
  const openChange = () => { stopAuto(); form.hidden = false; setTimeout(() => form.querySelector(".plan-words").focus(), 0); };
  change.addEventListener("click", openChange);
  go.addEventListener("click", () => { stopAuto(); runPlan(slot, q, plan, opts, false); });
  form.querySelector(".plan-words").addEventListener("input", stopAuto);
  form.querySelector(".plan-redo").addEventListener("click", async (e) => {
    const btn = e.currentTarget, w = form.querySelector(".plan-words").value.trim();
    if (!w) { said.textContent = "Say where to look, or what to change."; return; }
    btn.disabled = true; go.disabled = true;
    const wait = el("p", "quiet working"); wait.textContent = "Changing the plan."; said.replaceChildren(wait);
    const res = await askBody({ question: q, follows: opts?.follows || undefined, plan_change: { plan, words: w } });
    btn.disabled = false; go.disabled = false;
    if (!res || res.ok !== true || res.state !== "plan" || !res.plan) {
      const p = el("p", "state stalled"); p.textContent = res?.answer || res?.error || "The plan could not be changed just now."; said.replaceChildren(p); return;
    }
    slot.innerHTML = "";
    planCard(slot, res, opts);
    if (res.teach?.learned) learnedLine(slot.querySelector(".plan-card .t-said"), res.teach);
  });

  if (plan.auto?.seconds) {
    let left = Number(plan.auto.seconds) || 5;
    const c = el("p", "quiet plan-count working"); card.insertBefore(c, acts);
    const tick = () => { c.textContent = "Starting in " + left + " seconds. Tap Change to stop."; };
    tick();
    timer = setInterval(() => { left -= 1; if (left <= 0) { stopAuto(); runPlan(slot, q, plan, opts, true); } else tick(); }, 1000);
  }
}
// "Learned: ..." in one line, kept for that kind of question only on her yes.
function learnedLine(where, teach) {
  if (!where || !teach) return;
  const p = el("p", "plan-learned"); p.textContent = teach.learned; where.appendChild(p);
  const acts = el("div", "actions");
  const keep = el("button", "go ghost"); keep.type = "button"; keep.textContent = "Keep It for Next Time";
  const once = el("button", "go ghost"); once.type = "button"; once.textContent = "Just This Once";
  acts.append(keep, once); where.appendChild(acts);
  once.addEventListener("click", () => { acts.remove(); p.textContent = "Used for this question only. Nothing was kept."; });
  keep.addEventListener("click", async () => {
    keep.disabled = true; once.disabled = true;
    const kept = await askBody({ teach_confirm: teach });
    acts.remove();
    const r = el("p", "quiet");
    r.textContent = kept?.ok === true && kept.state === "teach_kept" ? String(kept.answer || "Kept.") : (kept?.answer || kept?.error || "Not kept.");
    where.appendChild(r);
  });
}
// Go: the agreed plan travels with the question; the answer replaces the plan in the same turn and is kept in Work.
async function runPlan(slot, q, plan, opts, auto) {
  if (asking) return;
  asking = true;
  const wait = el("p", "answer-wait working"); wait.textContent = "Looking where we agreed.";
  slot.replaceChildren(wait);
  try {
    const body = await askBody({ question: q, follows: opts?.follows || undefined, go: Object.assign({}, plan, { auto: !!auto }) });
    if (!body || body.ok !== true) { askProblem(slot, body?.error ?? "The brain did not answer. Nothing was changed."); return; }
    renderAsk(slot, body, opts);
    drawBox();
    speakAnswer(slot);
    await keepTurn(slot, q, body);
  } finally { asking = false; }
}
// A FIRST HEADING THAT ONLY REPEATS HER QUESTION IS DROPPED (seat conversation-panel, round 4): her question already
// shows as the bubble above. "Repeats" means at least 70% of the heading's words are words of her question, ignoring
// small words; only the answer's first element, and only a heading.
const SMALL_WORDS = new Set(['a', 'an', 'the', 'my', 'your', 'our', 'for', 'with', 'to', 'of', 'and', 'on', 'in', 'me', 'you', 'we']);
const wordsOf = (t) => String(t || '').toLowerCase().split(new RegExp('[^a-z0-9]+')).filter((w) => w && !SMALL_WORDS.has(w));
function dropEchoHeading(slot) {
  const asked = slot.closest('.answer-turn')?.querySelector('.answer-asked')?.textContent;
  const first = slot.querySelector('.ans-lead-prose > .ans-h:first-child, .ans-h:first-child');
  if (!asked || !first || slot.querySelector('.ans-h') !== first) return;
  const q = new Set(wordsOf(asked)), h = wordsOf(first.textContent);
  if (h.length && h.filter((w) => q.has(w)).length / h.length >= 0.7) first.remove();
}
function drawAsk(slot, body) {
  slot.innerHTML = "";
  if (body.state === "answered" && body.table && typeof body.table === "object") { tableAnswer(slot, body); return; }
  // A typed instruction about who sees what (lens-ask v14): its line and the preview card.
  if (body.state === "access_instruction") { accessAnswer(slot, body); return; }
  // A teaching typed in the box ("next time, look in ...", lens-ask v31): read back, then kept on her yes.
  if (String(body.state || "").startsWith("teach_")) { teachAnswer(slot, body); return; }
  // A plan before the work (lens-ask v32, seat plan-first): nothing is computed until Go.
  if (body.state === "plan" && body.plan) { planCard(slot, body, drawAsk.opts); return; }
  // A found set (lens-ask, seat find-first): the material itself as cards, checked; one press works on what is kept.
  if (body.state === "found" && body.found) { foundCard(slot, body, findCtx(drawAsk.opts)); return; }
  // The month-end check (lens-ask v40, seat month-end): the table from the books, mail and files, each cell markable.
  if (body.state === "answered" && body.close && Array.isArray(body.close.rows)) { closeCard(slot, body, findCtx(drawAsk.opts)); return; }
  const state = body.state;
  // lens-ask v17: an answer from the web or general knowledge is drawn whatever the records gave. `state`
  // still says what the records gave, and the answer says it in its own first sentence.
  const answered = (state === "answered" || body.origins) && typeof body.answer === "string" && body.answer;

  // 1. THE LEAD. One or two sentences, and nothing above it. When the server
  //    composed an answer the answer IS the lead; a heading reading "Answer" above
  //    an answer is the page showing its working.
  let rest = null;
  if (answered) {
    const blocks = String(body.answer).split(/\n{2,}/);
    slot.appendChild(proseBlocks(blocks[0], "ans-lead-prose"));
    if (blocks.length > 1) rest = blocks.slice(1).join("\n\n");
  } else {
    const lead = el("p", "ans-lead");
    lead.textContent = body.state_reason || ASK_HEAD[state] || "Nothing to show.";
    slot.appendChild(lead);
  }

  // 2. WHAT IT DID NOT SEE, DIRECTLY UNDER THE LEAD AND IN FULL INK. This was at the
  //    bottom in grey while being the line that decided whether the answer could be
  //    trusted. The server sends `completeness` empty when nothing was lost, so
  //    anything here always means something. Never computed on this side.
  const gap = gapBox(body);
  if (gap) slot.appendChild(gap);

  // 3. THE REST OF THE ANSWER, below the lead. IN VERA'S COLUMN THE ANSWER IS SHORT (seat vera-one-door, 2026-11-14, decision 1175
  //    and its picture: "Short answers in her column ... a more link when you want detail"): the lead is the answer and the rest
  //    waits behind More; skin.css shows the rest at once in Work and at full screen, where there is room to read. The words are
  //    the same either way: nothing is asked again and nothing is cut.
  if (rest) {
    const more = el("div", "ans-rest"); more.appendChild(proseBlocks(rest));
    const b = el("button", "ans-more"); b.type = "button"; b.textContent = "More"; b.setAttribute("aria-expanded", "false");
    b.addEventListener("click", () => { const on = slot.classList.toggle("more-open"); b.textContent = on ? "Less" : "More"; b.setAttribute("aria-expanded", String(on)); });
    slot.append(b, more);
  }
  if (!answered && state === "records_only" && body.not_composed_because) {
    const n = el("p", "ans-meta");
    n.textContent = "Not composed because " + body.not_composed_because + ".";
    slot.appendChild(n);
  }

  // 3b. THE EMAILS IT RESTS ON, each opening on Mail (seat talk-to-the-tool). See emailsOf.
  const mails = emailsOf(body);
  if (mails.length) slot.appendChild(emailList(mails));

  // 4. SOURCES BEHIND A CLICK, with the audit line inside them rather than on the page.
  const ev = (Array.isArray(body.citations) && body.citations.length)
    ? body.citations
    : (Array.isArray(body.evidence) ? body.evidence : []);
  if (ev.length) {
    // The audit line (records looked at, closeness, floor) is gone from the page by
    // Alex's ruling of 2026-09-25: the reader is not only Alex, and it was the working.
    // The figures stay in body.retrieval for anyone measuring.
    // What was read and where she taught me to look go INSIDE the sources fold (seat teach-process, 2026-10-13):
    // provenance one tap away, never stamped on the answer. Both sentences are the server's.
    const notes = [];
    if (typeof body.reach === "string" && body.reach) notes.push(body.reach);
    const taught = Array.isArray(body.about?.taught) ? body.about.taught.filter(Boolean) : [];
    if (taught.length) notes.push("I looked first where you taught me to look for " + taught.join(", ") + ".");
    slot.appendChild(recordList(ev, answered && state === "answered" ? "Where this comes from" : "What Came Back", notes));
  }

  // 5. THE WEB (lens-ask v17): each page this answer's search used, by its title, opening in a new tab.
  if (Array.isArray(body.web) && body.web.length) {
    const box = el("details", "recs");
    const sum = el("summary"); sum.textContent = "From the Web (" + body.web.length + ")"; box.appendChild(sum);
    const ol = el("ol", "record-list");
    for (const w of body.web) {
      const li = el("li"); li.dataset.webn = String(w.n);
      const u = String(w.url || "");
      if (u.startsWith("https://") || u.startsWith("http://")) {
        const a = el("a"); a.href = u; a.target = "_blank"; a.rel = "noopener noreferrer"; a.textContent = w.n + ". " + String(w.title || u); li.appendChild(a);
      } else li.textContent = w.n + ". " + String(w.title || "");
      ol.appendChild(li);
    }
    box.appendChild(ol); slot.appendChild(box);
  }
}

// A citation opens the one passage it points at, rather than scrolling the reader
// into a list and leaving them to find it.
document.addEventListener("click", (e) => {
  const a = e.target.closest ? e.target.closest("a.cite") : null;
  if (a && a.dataset.web) {
    e.preventDefault();
    const scope = a.closest(".answer-slot") || document;
    const li = scope.querySelector("li[data-webn='" + a.dataset.web + "']");
    if (!li) return;
    const d = li.closest("details"); if (d) d.open = true;
    li.scrollIntoView({ block: "center", behavior: "smooth" });
    return;
  }
  if (!a || !a.dataset.rec) return;
  const li = document.getElementById("rec-" + a.dataset.rec);
  if (!li) return;
  e.preventDefault();
  const outer = li.closest("details.recs");
  if (outer) outer.open = true;
  const inner = li.querySelector("details.record-d");
  if (inner) inner.open = true;
  li.scrollIntoView({ block: "center", behavior: "smooth" });
});

// FILES ADDED WITH THE QUESTION (seat add-files, 2026-10-13): box.js hands them over with the question; they go to
// lens-ask with it, are named under her question here, and the answer says what was read. Nothing keeps them here.
async function ask(question, files, into) {   // into: keep the turn in that chat (keepTurn), e.g. the Credit badge's one chat
  const q = (question ?? "").trim();
  if (!q || asking) return;
  const added = Array.isArray(files) ? files : [];
  // WHAT VERA IS LOOKING AT GOES WITH THE QUESTION (seat vera-one-door, 2026-11-14; decisions 1130 and 1175). fill/vera.js keeps what
  // the person pointed at (an email, a box, selected words). An email goes as lens-ask's anchor, the same door and reasoning as a
  // question on the open email, so a reply asked for comes back as a draft; anything else goes as one line in front of the question
  // (she sees only her own words). SUPERSEDES vera.js's wrapper round fetch, which sent a field (screen) the deployed lens-ask does
  // not read (read at source 2026-11-14: no line of it names that field).
  const vc = !workOrder && typeof window.veraContext === "function" ? window.veraContext() : null;
  asking = true;

  const sec = $("#s-answer");
  const mount = $("#answer-in");
  if (!mount.querySelector(".answer-asked") && !workChat && !workOrder) panelTitle(q);   // her own first question names the conversation (a line of Vera's before it does not count)
  workHelloShow(false);
  sec.hidden = false;
  openPanel();

  // THE CONVERSATION SURVIVES. Each question appends a turn and nothing clears
  // what came before. Until now every new question ran mount.innerHTML = "", so
  // asking a second thing destroyed the first answer and its records with it -
  // which is the one thing a person needs when checking a second answer against
  // a first. Navigation was never the problem: goto() only hides section.step and
  // this section is not one.
  const turn = el("div", "answer-turn");
  const asked = el("p", "answer-asked"); asked.textContent = q;
  const slot = el("div", "answer-slot");
  const wait = el("p", "answer-wait working"); wait.textContent = added.length ? "Reading what you added and your records." : "Reading your records.";
  slot.appendChild(wait);
  const requestId = (crypto && crypto.randomUUID) ? crypto.randomUUID() : "";
  const stopSteps = followSteps(requestId, wait, slot);
  turn.append(asked);
  if (added.length) { const w = el("p", "answer-with"); w.textContent = "With " + added.map((f) => f.name).join(", "); turn.append(w); }
  turn.append(slot);
  mount.appendChild(turn);
  turn.scrollIntoView({ block: "start", behavior: "smooth" });

  try {
    const { data } = await sb.auth.getSession();
    const jwt = data?.session?.access_token;
    if (!jwt) {
      askProblem(slot, "You are not signed in on this browser, so there is nobody for the brain "
        + "to answer as. Sign in and ask again.");
      return;
    }
    const r = await fetch(ASK_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${jwt}`, apikey: PUBLISHABLE_KEY, "Content-Type": "application/json" },
      // The previous question on this page travels as context, so "i meant the X role"
      // is answered as the question it continues. lens-ask decides whether it does.
      // Her time zone travels with every question so lens-ask resolves 'last month' against her
      // today, never against the dates in the records (seat chat-layout, 2026-10-06).
      // plan_first (seat plan-first): this box can show a plan, so lens-ask may answer bigger work with one first.
      // request_id (seat box-agent): when the box answers through the agent, it notes each step under this id; followSteps says it.
      // Inside an order (seat work-tab): the question is anchored to the order's email, as answer.js anchors one on Mail;
      // lens-ask checks she may open that mailbox, and the conversation's last turns travel with it.
      body: JSON.stringify(workOrder
        ? Object.assign({ question: q, tz: zone(), anchor: orderAnchor(workOrder), turns: workOrderTurns.slice(-6) }, requestId ? { request_id: requestId } : {})
        : vc && vc.anchor && !added.length
        ? Object.assign({ question: (vc.lead ? vc.lead + String.fromCharCode(10, 10) : "") + q, tz: zone(), anchor: vc.anchor, turns: (vc.turns || []).slice(-6) }, vc.draft ? { draft: vc.draft } : {}, requestId ? { request_id: requestId } : {})
        : Object.assign({ question: (vc && vc.lead ? vc.lead + String.fromCharCode(10, 10) : "") + q, tz: zone(), plan_first: true }, requestId ? { request_id: requestId } : {}, lastAsked ? { follows: lastAsked } : {}, added.length ? { files: added } : {})),
    });
    const body = await r.json().catch(() => null);
    stopSteps();
    if (!body) { askProblem(slot, "The brain did not answer. Nothing was changed; try again in a moment."); return; }
    if (body.ok !== true) { askProblem(slot, body.error ?? "The brain did not take this question. Nothing was changed."); return; }
    // Save as test and Teach are drawn by renderAsk for the owner (seat teach-process). lastAsked is still the
    // previous question here, so the test form knows when this one was a follow-on.
    if (vc && vc.about) body.pointed = vc.about;   // which email a draft answers, taken when the question was asked (she may point elsewhere while it is being written)
    renderAsk(slot, body, { q, follows: lastAsked });
    if (vc && typeof window.veraHeard === "function") window.veraHeard(q, body);
    afterAnswer(q, body, slot);   // a 'why did we' with no thought of hers under it: said once (seat thoughtgram)
    drawBox();   // the top box now says it continues this conversation
    speakAnswer(slot);   // read aloud when she switched it on (box.js); never for a reopened, kept answer
    lastAsked = q;
    if (workOrder) workOrderTurns.push({ q, a: String(body.answer || body.state_reason || (body.draft && body.draft.text) || '').slice(0, 1500) });
    // A plan is kept with its answer after Go (runPlan), not on its own.
    if (body.state !== "plan") await keepTurn(slot, q, body, into);
  } catch (e) {
    askProblem(slot, `The brain could not be reached. ${plainWords(String(e?.message ?? e ?? ""))}`);
  } finally {
    stopSteps();
    asking = false;
  }
}

// WHAT THE BOX IS DOING (seat box-agent, 2026-11-01, decision 1051 slice 3). When the box answers through the agent, each step it takes
// is noted in the brain as a code under this question's id (ask_progress, read as her: only her own question's row). The working sign
// next to her question says the step in her words (these phrases are screen words, so words.js puts them in her language) with a count
// of lookups, and after about 10 seconds says the answer takes a while. Nothing is noted when the box answers the earlier way, so the
// sign then stays as it was. Part of SHOW; the working sign is seat working-sign's, not a second one.
const STEP_SAYS = {
  start: "Reading the question",
  find: "Searching your mail, files and records",
  facts_invoice: "Listing the invoices",
  facts_bill: "Listing the bills",
  facts_payment: "Listing the payments received",
  facts_bill_payment: "Listing the payments made",
  facts_credit_memo: "Listing the credit notes",
  facts_customer: "Listing the customers",
  facts_vendor: "Listing the suppliers",
  facts_email: "Listing the emails",
  facts_resume: "Listing the resumes",
  contact: "Looking up the contact",
  calendar: "Reading the calendar",
  attention: "Reading what needs your attention",
  guide: "Reading the guide to the Tool",
  checking: "Checking what came back",
  writing: "Writing the answer",
  done: "Writing the answer",
};
function followSteps(requestId, wait, slot) {
  if (!requestId) return () => {};
  const t0 = Date.now();
  let stopped = false, slow = null, timer = null;
  const tick = async () => {
    if (stopped) return;
    if (!slow && Date.now() - t0 > 10000) {
      slow = el("p", "quiet answer-slow"); slow.textContent = "This kind of answer takes up to a minute.";
      wait.after(slow);
    }
    try {
      const { data } = await sb.rpc("ask_progress_read", { p_request: requestId });
      if (!stopped && data && data.code) {
        const code = String(data.code);
        const words = STEP_SAYS[code] || (code.startsWith("live_") ? "Reading a connected system" : code.startsWith("facts_") ? "Listing the records" : "Looking it up");
        wait.textContent = words + (Number(data.step) > 0 ? " (" + Number(data.step) + ")" : "");
      }
    } catch (_) { /* the sign stays as it was; the answer is not affected */ }
    if (!stopped) timer = setTimeout(tick, 1500);
  };
  timer = setTimeout(tick, 1200);
  return () => { stopped = true; if (timer) clearTimeout(timer); if (slow) slow.remove(); };
}

// THE PREPARED QUESTIONS ARE GONE, removed 2026-09-27 at Alex's instruction.
// They cost more than they gave: ask_openers ran on every load, raced the statement
// timeout, and printed "canceling statement due to statement timeout" onto the page
// as a suggestion. A box that sometimes offers questions and sometimes offers a
// database error teaches people not to read it.
// The input placeholder used to be derived from the same call and is now fixed text.
// If a derived placeholder is wanted again it needs a reading that cannot time out,
// not this one brought back.

// THE BOX IS WIRED BY box.js (seat one-box, 2026-10-08): it decides find, ask or do and hands an
// ask to ask() here, or to mail.js on the Mail tab. SUPERSEDES wireAsk, which sent everything to ask().

// The sources tab was a second build of this same lens and is retired. What it
// derived came across into brain_shape: the credential mechanism, the drill-in
// labels, the faults grouped by cause, and the count that separates what needs you
// from what is ours.

// ── TESTS (seat testing-tab, 2026-10-02, ruling 903) ─────────────────────────
// THE OWNER SEES EACH TEST IN FULL HERE: the question, the right answer and the date it is
// true as of, what came back, passed or failed, and when. The studio surface shows the same
// tests by a neutral label only; questions and answers never leave this brain.
// OWNER ONLY, ENFORCED IN THE BRAIN: stored_test_owner_view() and stored_test_set_answer()
// refuse anyone who is not all-access, with a reason. The entry is hidden for everyone else
// as a courtesy, not as the guard.
// Run now calls the stored-tests runner with this person's own sign-in; the runner accepts
// an owner's sign-in or the brain's gate key and nothing else. Results land one by one.
const TESTS_URL = `${SUPABASE_URL}/functions/v1/stored-tests`;
const TEST_TONE = { passing: "tone-green", failing: "tone-red", error: "tone-red", owed: "tone-amber",
                    "never run": "tone-plain", "waiting for a run": "tone-plain" };
const TEST_WORD = { passing: "passed", failing: "failed", error: "could not run", owed: "waiting for your right answer",
                    "never run": "saved, not run yet", "waiting for a run": "answer saved, not run yet" };
let testsRead = null;

function testWhen(iso) { return iso ? fmtWindow(iso) : "never"; }

function rightAnswerText(t) {
  const k = t.known_answer;
  if (!k) return "Not given yet.";
  const asOf = t.answer_as_of ? ` As of ${fmtDay(t.answer_as_of)}.` : "";
  if (typeof k.n === "number") return `${k.n}.${asOf}`;
  if (Array.isArray(k.names)) return `${k.names.length} named: ${k.names.join(", ")}.${asOf}`;
  if (typeof k.period === 'string') return `The answer says it means ${k.period}.${asOf}`;
  if (Array.isArray(k.state_in)) return `The Tool must reply: ${k.state_in.join(" or ")}.`;
  if (Array.isArray(k.phrases)) return `The answer must give ${k.phrases.join(", ")}.${asOf}`;
  return "Stored in a shape this screen does not recognize.";
}

function cameBackText(t) {
  if (!t.last_run_at) return "Not run yet.";
  const g = t.last_got || {};
  const parts = [t.last_reason || ""];
  if (Array.isArray(g.missing) && g.missing.length) parts.push(`Missing: ${g.missing.join(", ")}.`);
  if (Array.isArray(g.extra) && g.extra.length) parts.push(`Not expected: ${g.extra.join(", ")}.`);
  return parts.filter(Boolean).join(" ");
}

function answerForm(t, li) {
  const box = el("div", "t-form");
  box.innerHTML = `
    <p class="quiet">Give the right answer as it stands on a date. Use a number for "how many",
      or a list of names, one per line, for "who".</p>
    <label class="t-field">The right answer
      <textarea rows="3" class="t-answer" placeholder="A number, or names one per line"></textarea></label>
    <label class="t-field">True as of
      <input type="date" class="t-asof"></label>
    <div class="actions"><button class="go t-save" type="button">Save the answer</button></div>
    <p class="quiet t-said" aria-live="polite"></p>`;
  const asof = box.querySelector(".t-asof");
  asof.value = new Date().toISOString().slice(0, 10);
  asof.max = asof.value;
  box.querySelector(".t-save").addEventListener("click", async (e) => {
    const btn = e.currentTarget, said = box.querySelector(".t-said");
    const raw = box.querySelector(".t-answer").value.trim();
    const ans = parseAnswer(raw);
    if (!ans) { said.textContent = "Type the answer first."; return; }
    btn.disabled = true; said.textContent = "Saving.";
    try {
      const { data, error } = await sb.rpc("stored_test_set_answer", {
        p_test: t.id,
        p_judge: ans.judge,
        p_known: ans.known,
        p_as_of: asof.value || null,
      });
      if (error) throw error;
      said.textContent = data?.ok ? `${data.note}` : (data?.note ?? data?.reason ?? "Not saved, and no reason was given.");
      if (data?.ok) await loadTests();
    } catch (err) {
      said.textContent = `Not saved: ${err?.message ?? err}`;
    } finally { btn.disabled = false; }
  });
  li.appendChild(box);
}

// A number is a count; lines that each carry a figure ("bill rate 95") are the figures the answer must give, checked
// by value (judge 'says', seat teach-process 2026-10-13); anything else is a list of names, one per line. One reading
// of what was typed, used by the answer form on a test and by Save as test (seat save-as-test, 2026-10-02).
function parseAnswer(raw) {
  const lines = String(raw ?? "").split(String.fromCharCode(10)).map((s) => s.trim()).filter(Boolean);
  if (!lines.length) return null;
  const isNumber = lines.length === 1 && String(Number(lines[0])) === lines[0] && Number(lines[0]) >= 0;
  if (isNumber) return { judge: "count", known: { n: Number(lines[0]) } };
  const figs = lines.map(figuresIn);
  if (figs.every((f) => f.length)) return { judge: "says", known: { phrases: figs.flat().slice(0, 20) } };
  return { judge: "set", known: { names: lines } };
}
// The figures in a line, as plain number strings: "$1,234.50/hr" gives "1234.50". Digits, with commas and one point
// inside; scanned by hand so this file stays writable (see PATTERNS ARE BUILT).
function figuresIn(line) {
  const out = []; let cur = "";
  const end = () => { const t = cur.split(",").join(""); const v = t.endsWith(".") ? t.slice(0, -1) : t; if (v && String(Number(v)) !== "NaN") out.push(v); cur = ""; };
  for (const ch of String(line)) {
    if (ch >= "0" && ch <= "9") cur += ch;
    else if ((ch === "," || ch === ".") && cur) cur += ch;
    else if (cur) end();
  }
  if (cur) end();
  return out;
}

// SAVE AS TEST (seat save-as-test, 2026-10-02, Alex's rulings of that day). On every answer, for
// the owner. The button is shown only to the all-access viewer as a courtesy; stored_test_create()
// in the brain refuses anyone else with a reason. Alex types the right answer and the date it is
// true as of. A neutral label is suggested from the QUESTION by the stored-tests runner, which
// offers it only if the brain's label check passes it; he can change it, and the brain checks it
// again when he saves. The brain adds "(up to and including <date>)" to the stored question, so
// later records cannot change its right answer.
function saveAsTest(q, follows, onSaved) {
  const wrap = el("div", "t-save-as");
  const open = el("button", "go ghost");
  open.type = "button";
  open.textContent = "Save as Test";
  open.addEventListener("click", () => { open.hidden = true; wrap.appendChild(saveForm(q, follows, onSaved)); }, { once: true });
  wrap.appendChild(open);
  return wrap;
}

async function suggestLabelFor(q) {
  const { data } = await sb.auth.getSession();
  const jwt = data?.session?.access_token;
  if (!jwt) return { ok: false, error: "Not signed in on this browser." };
  const r = await fetch(TESTS_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${jwt}`, apikey: PUBLISHABLE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ action: "suggest_label", question: q }),
  });
  const body = await r.json().catch(() => null);
  // A runner older than this action reads the call as "run the tests". Say so rather than
  // presenting a run's reply as a missing label.
  if (body?.started) return { ok: false, error: "The label suggestion is not switched on yet, so a test run was started instead." };
  return body ?? { ok: false, error: "No reply came back. Nothing was changed; try again in a moment." };
}

function saveForm(q, follows, onSaved) {
  const box = el("div", "t-form");
  box.innerHTML = `
    <p class="quiet">Keep this question as a test. Give the right answer as it stands on a date.
      The question is kept up to that date, so records arriving later do not change it.
      For figures, put each on its own line; they are checked by value, the words around them are not.</p>
    ${follows ? `<p class="quiet">This question followed an earlier one. Make it stand on its own before saving.</p>` : ""}
    <label class="t-field">The question
      <textarea rows="2" class="t-q"></textarea></label>
    <label class="t-field">The right answer
      <textarea rows="3" class="t-answer" placeholder="A number, names one per line, or the figures one per line"></textarea></label>
    <label class="t-field">True as of
      <input type="date" class="t-asof"></label>
    <label class="t-field">Label. The only part of a test the studio sees: lowercase words, no names, figures or dates.
      <input type="text" class="t-label" maxlength="120"></label>
    <p class="quiet t-label-said" aria-live="polite">Suggesting a label.</p>
    <div class="actions"><button class="go t-save" type="button">Save the test</button></div>
    <p class="quiet t-said" aria-live="polite"></p>`;
  box.querySelector(".t-q").value = q;
  const asof = box.querySelector(".t-asof");
  asof.value = new Date().toISOString().slice(0, 10);
  asof.max = asof.value;
  const label = box.querySelector(".t-label");
  const labelSaid = box.querySelector(".t-label-said");
  suggestLabelFor(q).then((s) => {
    if (s?.ok && s.label) {
      if (!label.value) label.value = s.label;
      labelSaid.textContent = "Suggested. Change it if you like.";
    } else {
      labelSaid.textContent = `${s?.error ?? "No label was suggested."} Write one.`;
    }
  }).catch((e) => { labelSaid.textContent = `No label was suggested (${plainWords(String(e?.message ?? e))}). Write one.`; });

  box.querySelector(".t-save").addEventListener("click", async (e) => {
    const btn = e.currentTarget, said = box.querySelector(".t-said");
    const ans = parseAnswer(box.querySelector(".t-answer").value);
    if (!ans) { said.textContent = "Type the right answer first."; return; }
    btn.disabled = true; said.textContent = "Saving.";
    try {
      const { data, error } = await sb.rpc("stored_test_create", {
        p_question: box.querySelector(".t-q").value.trim(),
        p_judge: ans.judge, p_known: ans.known,
        p_as_of: asof.value || null, p_label: label.value.trim(),
      });
      if (error) throw error;
      if (!data?.ok) { said.textContent = data?.note ?? data?.reason ?? "Not saved, and no reason was given."; btn.disabled = false; return; }
      said.textContent = data.note;
      const go = el("button", "go ghost");
      go.type = "button"; go.dataset.goto = "s-tests"; go.textContent = "Open Tests";
      said.after(go);
      btn.hidden = true;
      if (testsRead) await loadTests();
      // Linked to what she just taught (seat teach-process). An older brain sends no id: say so, never guess one.
      if (onSaved) {
        if (data.id) await onSaved(data.id);
        else { const n = el("p", "quiet"); n.textContent = "Saved, but it could not be linked to what you taught: your brain needs an update for that."; go.after(n); }
      }
    } catch (err) {
      said.textContent = `Not saved: ${err?.message ?? err}`;
      btn.disabled = false;
    }
  });
  return box;
}

function testItem(t) {
  const li = el("li");
  if (t.kind !== "test" || !t.newly_broken) li.className = "ours";
  const ctl = t.kind !== "test";
  const word = t.newly_broken ? "newly broken: it passed before and fails now"
    : ctl ? (t.state === "never run" ? "never run" : (t.doing_its_job ? "doing its job" : "not doing its job"))
    : (TEST_WORD[t.state] ?? t.state);
  const tone = t.newly_broken ? "tone-red"
    : ctl ? (t.doing_its_job ? "tone-green" : (t.state === "never run" ? "tone-plain" : "tone-red"))
    : (TEST_TONE[t.state] ?? "tone-plain");
  li.innerHTML = `
    <p class="a-title">${escape(t.label)}</p>
    <p class="state ${tone}"><span class="dot"></span>${escape(word)}</p>
    <p class="a-detail"><b>Asked as:</b> ${escape(t.asks_as === "owner" ? "the owner" : "a person with limited access")}${t.pair ? ` &middot; one half of a security pair` : ""}</p>
    <p class="a-detail"><b>Question:</b> ${escape(t.question)}</p>
    <p class="a-detail"><b>Right answer:</b> ${escape(rightAnswerText(t))}</p>
    <p class="a-detail"><b>What came back:</b> ${escape(cameBackText(t))}</p>
    <p class="a-detail"><b>When:</b> ${escape(testWhen(t.last_run_at))}${t.last_trigger === "deploy" ? " (after a change)" : ""}</p>`;
  if (t.kind === "test" && !t.known_answer) answerForm(t, li);
  return li;
}

function drawTests(v) {
  const mount = $("#tests");
  mount.innerHTML = "";
  if (!v.ok) {
    const n = el("p", "notice"); n.textContent = v.note ?? `Refused: ${v.reason ?? "no reason given"}.`;
    mount.appendChild(n); $("#tests-run").hidden = true; return;
  }
  $("#tests-run").hidden = false;
  const c = v.counts?.tests ?? {}, k = v.counts?.controls ?? {};
  const failing = Number(c.failing ?? 0) + Number(c.error ?? 0);
  const head = el("p", "quiet");
  head.textContent = `${c.passing ?? "?"} passing, ${failing} failing, ${c.answer_owed ?? "?"} waiting for your right answer. `
    + (k.discriminates ? "The controls are doing their job, so these results can be trusted."
                       : "The controls are not doing their job, so no result can be trusted until they are.")
    + ` Read ${fmtWindow(v.read_at)}.`;
  mount.appendChild(head);
  const tests = (v.tests ?? []).filter((t) => t.kind === "test");
  const ctls = (v.tests ?? []).filter((t) => t.kind !== "test");
  const ul = el("ul", "attn");
  tests.forEach((t) => ul.appendChild(testItem(t)));
  if (!tests.length) { const n = el("p", "notice"); n.textContent = "No tests yet. Each scenario you judge here becomes one."; mount.appendChild(n); }
  else mount.appendChild(ul);
  if (ctls.length) {
    const d = el("details", "t-controls");
    d.innerHTML = `<summary class="quiet">Controls (${ctls.length}): the checks on the checks, not your tests</summary>`;
    const cu = el("ul", "attn");
    ctls.forEach((t) => cu.appendChild(testItem(t)));
    d.appendChild(cu); mount.appendChild(d);
  }
}

async function loadTests() {
  const mount = $("#tests");
  if (!mount) return;
  if (!testsRead) mount.innerHTML = `<p class="quiet">Reading your tests.</p>`;
  try {
    const { data, error } = await sb.rpc("stored_test_owner_view");
    if (error) throw error;
    testsRead = data;
    drawTests(data);
  } catch (e) {
    mount.innerHTML = "";
    const n = el("p", "notice flagged");
    n.textContent = `The tests could not be read, so nothing here is known: ${plainWords(String(e?.message ?? e))}`;
    mount.appendChild(n);
  }
}

(function wireTestsRun() {
  const btn = $("#tests-run");
  if (!btn) return;
  btn.addEventListener("click", async () => {
    const said = $("#tests-said");
    btn.disabled = true; said.textContent = "Starting.";
    try {
      const { data } = await sb.auth.getSession();
      const jwt = data?.session?.access_token;
      if (!jwt) { said.textContent = "Not signed in on this browser, so the tests cannot be run."; return; }
      const r = await fetch(TESTS_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${jwt}`, apikey: PUBLISHABLE_KEY, "Content-Type": "application/json" },
        body: JSON.stringify({ trigger: "on_demand" }),
      });
      const body = await r.json().catch(() => null);
      if (!body?.ok) { said.textContent = body?.error ?? "The tests did not start. Nothing was changed; try again in a moment."; return; }
      said.textContent = "Started. Each test asks the Tool as the person it names; results land one by one. This list refreshes on its own for a few minutes.";
      const before = testsRead?.counts?.last_run_at ?? null;
      for (let i = 0; i < 12; i++) {
        await new Promise((ok) => setTimeout(ok, 15000));
        await loadTests();
        const now = testsRead?.counts?.last_run_at ?? null;
        if (now && now !== before) said.textContent = `Results arriving. Last result ${fmtWindow(now)}.`;
      }
    } catch (e) {
      said.textContent = `The tests did not start: ${plainWords(String(e?.message ?? e))}`;
    } finally { btn.disabled = false; }
  });
})();

// -- WHO SEES WHAT (seat who-sees-what Phase B, 2026-10-06) --
// Capability: "I decide who in my company sees what", the owner's view. OWNER ONLY, ENFORCED
// IN THE BRAIN: access_people, access_person, access_rule_change and access_rule_retire refuse
// anyone who is not an owner, with a reason. The way in is hidden for everyone else as a
// courtesy, not as the guard.
// NOTHING CHANGES WITHOUT A PREVIEW. Every change is first asked of the same function that
// makes it with confirm false, which counts the effect through the door and writes nothing;
// one tap confirms. A typed instruction ("Erin shouldn't see pay figures") arrives from
// lens-ask as a proposal and goes through exactly the same card; lens-ask changes nothing.
// What a person sees from Google is the brain's sentence, shown as it is.
async function accessCall(fn, args) {
  const { data, error } = await sb.rpc(fn, args);
  if (error) throw error;
  return data;
}
const countOf = (n) => Number(n ?? 0).toLocaleString('en-US');   // American, like every date (fill/dates.js)

// One change, previewed, then confirmed or left. p: { action: "withhold", person_id, kind,
// source } or { action: "restore", rule_id }. Drawn into `mount`; returns the card.
function changeCard(p, mount) {
  const box = el("div", "notice access-card");
  const said = el("p");
  said.textContent = "Working out what this would change.";
  const acts = el("div", "actions");
  box.append(said, acts);
  mount.appendChild(box);
  const call = (confirm) => p.action === "restore"
    ? accessCall("access_rule_retire", { p_rule: p.rule_id, p_confirm: confirm })
    : accessCall("access_rule_change", { p_identity: p.person_id, p_content_kind: p.kind,
        p_source_key: p.source ?? null, p_confirm: confirm });
  (async () => {
    let v;
    try { v = await call(false); }
    catch (e) { said.textContent = `What this would change could not be worked out, so nothing is offered: ${plainWords(String(e?.message ?? e))}`; return; }
    if (!v?.ok) { said.textContent = v?.note ?? "This cannot be changed, and no reason was given."; return; }
    said.textContent = v.words;
    const yes = el("button", "go"); yes.type = "button"; yes.textContent = "Confirm";
    const no = el("button", "go ghost"); no.type = "button"; no.textContent = "Leave It as It Is";
    acts.append(yes, no);
    no.addEventListener("click", () => { acts.innerHTML = ""; said.textContent = "Nothing was changed."; });
    yes.addEventListener("click", async () => {
      yes.disabled = true; no.disabled = true;
      let d;
      try { d = await call(true); }
      catch (e) { yes.disabled = false; no.disabled = false; said.textContent = `Not changed: ${plainWords(String(e?.message ?? e))}`; return; }
      acts.innerHTML = "";
      if (!d?.ok) { said.textContent = d?.note ?? "Not changed, and no reason was given."; return; }
      said.textContent = d.words;
      if (p.action !== "restore" && d.rule_id) {
        const undo = el("button", "go ghost"); undo.type = "button"; undo.textContent = "Undo";
        undo.addEventListener("click", () => { undo.remove(); changeCard({ action: "restore", rule_id: d.rule_id }, mount); });
        acts.appendChild(undo);
      }
      if ($("#s-security") && !$("#s-security").hidden) loadPeople();   // the people list lives in People and access now
    });
  })();
  return box;
}

// A typed instruction, answered: lens-ask's one line, then the card when it sent a proposal.
function accessAnswer(slot, body) {
  const lead = el("p", "ans-lead");
  lead.textContent = String(body.answer || body.state_reason || "");
  slot.appendChild(lead);
  if (body.proposal && typeof body.proposal === "object") changeCard(body.proposal, slot);
}

// SUPERSEDED 2026-10-27 (seat people-and-access, decision 1028): loadAccess/drawAccess, the people list folded at the
// bottom of the Security tab, are removed. The list, its Undo and "Exactly what, and why" (personDetail, below) are
// drawn by fill/people.js in Security, People and access, from people_access.

// One person: exactly what they can and cannot see, and why, counted by the brain.
async function personDetail(p, mount) {
  mount.innerHTML = `<p class="quiet">Reading.</p>`;
  let v;
  try { v = await accessCall("access_person", { p_identity: p.id }); }
  catch (e) { mount.innerHTML = ""; const n = el("p", "quiet"); n.textContent = `This could not be read: ${plainWords(String(e?.message ?? e))}`; mount.appendChild(n); return; }
  mount.innerHTML = "";
  if (!v?.ok) { const n = el("p", "quiet"); n.textContent = v?.note ?? "Not shown, and no reason was given."; mount.appendChild(n); return; }
  const part = (head, lines) => {
    if (!lines.length) return;
    const h = el("p", "a-detail"); const b = el("b"); b.textContent = head; h.appendChild(b);
    const u = el("ul", "ans-list");
    for (const line of lines) { const li = el("li"); li.textContent = line; u.appendChild(li); }
    mount.append(h, u);
  };
  const cap = (s) => String(s ?? "").charAt(0).toUpperCase() + String(s ?? "").slice(1);
  part("Sees", [
    ...(v.sees_words ? [v.sees_words] : []),
    ...(v.sees ?? []).map((s) => `${cap(s.words)}, ${countOf(s.records)} records. ${s.why}`),
    ...(Number(v.records_about_this_person) > 0 ? [`${countOf(v.records_about_this_person)} records about this person in other places.`] : []),
  ]);
  part("Kept back by your changes", (v.withheld ?? []).map((w) =>
    `${countOf(w.records)} records: ${String(w.reason ?? "").split("refused: ").join("")}`));
  part("Cannot see", (v.cannot ?? []).map((c) =>
    `${cap(c.words)}${c.detail && !String(c.detail).includes(":") ? ` (${c.detail})` : ""}. ${c.why}`));
  const acts = el("div", "actions");
  const slot = el("div");
  for (const [kind, label] of [["pay_and_rates", "pay and rate figures"], ["everything", "everything"]]) {
    const b = el("button", "go ghost"); b.type = "button"; b.textContent = `Keep ${label} from ${v.name}`;
    b.addEventListener("click", () => { slot.innerHTML = ""; changeCard({ action: "withhold", person_id: v.id, kind, source: null }, slot); });
    acts.appendChild(b);
  }
  mount.append(acts, slot);
}

// -- SECURITY AND ADMIN (seat security-tab, Alex 2026-10-08; panel by seat security-panel, 2026-10-10) --
// Capabilities "Know who can see what, and what is more open than I meant" and "I decide who in my
// company sees what". Every part is read from a brain function that refuses anyone but the owner with
// a reason (audit_panel, refusal_watch, access_people, security_watch_extras). This screen decides
// nothing about access and computes no finding. Empty is said in words, never left blank; a part that
// cannot be read says so and why, and the other parts still draw.
// SUPERSEDED 2026-10-10 (Alex, on screen: "really not workable... I have to see WHERE they are"): the
// findings list drawn from audit_latest, which listed files one by one, is retired from this tab. The
// panel (gauges, openings by place, the grid, conflicts) is drawn by security.js. audit_latest still
// answers "how secure is my business?" in the box.

function secNote(mount, text, flagged) {
  const n = el("p", flagged ? "notice flagged" : "quiet"); n.textContent = text; mount.appendChild(n); return n;
}
function secRefused(mount, v, what) {
  secNote(mount, v?.note ?? `${what} could not be shown${v?.reason ? ` (${v.reason})` : ""}.`, true);
}
function secState(tone, text) {
  const s = el("p", `state ${tone}`); s.innerHTML = `<span class="dot"></span>`;
  s.appendChild(document.createTextNode(text)); return s;
}
function secLine(cls, text) { const p = el("p", cls); p.textContent = text; return p; }
async function secCall(fn, args) {
  const { data, error } = await sb.rpc(fn, args ?? {});
  if (error) throw error;
  return data;
}

// SUPERSEDED 2026-10-27 (seat people-and-access): drawSecConnected and CAN_TELL ("What is connected", folded at the
// bottom of Security) are removed. Which sources follow Google is one sentence in People and access; the systems that
// cannot tell people apart are listed there from the brain's all_access_system.

function drawSecWatch(v) {
  const mount = $("#sec-watch"); mount.innerHTML = "";
  if (!v?.ok) { secRefused(mount, v, "Refused attempts"); return; }
  const people = v.people ?? [];
  if (!people.length) { secNote(mount, "No one has been refused this week."); }
  else {
    const ul = el("ul", "attn");
    for (const p of people) {
      const li = el("li");
      li.appendChild(secLine("a-title", p.name));
      const kinds = (p.by_kind ?? []).map((k) => k.words ?? k.kind).filter(Boolean);
      li.appendChild(secLine("a-detail", `Refused ${countOf(p.today)} ${Number(p.today) === 1 ? "time" : "times"} today and ${countOf(p.week)} this week.`
        + (kinds.length ? ` On: ${kinds.join(", ")}.` : "")));
      if (p.alert) li.appendChild(secState("tone-red", `Alert: ${p.alert_why ?? "keeps trying"}.`));
      ul.appendChild(li);
    }
    mount.appendChild(ul);
  }
  secNote(mount, "Alerts show here. Alerts by email are not built yet.");
}

function drawSecExtras(v) {
  const sends = $("#sec-sends"), door = $("#sec-door");
  sends.innerHTML = ""; door.innerHTML = "";
  if (!v?.ok) { secRefused(sends, v, "The send record"); secRefused(door, v, "The Tool's Own Checks"); return; }
  const s = v.sends ?? {};
  if (!Number(s.total)) secNote(sends, "Nothing has been sent from the Tool yet.");
  else {
    secNote(sends, `${countOf(s.total)} ${Number(s.total) === 1 ? "email" : "emails"} sent from the Tool so far. The latest:`);
    const ul = el("ul", "attn");
    for (const x of s.last ?? []) { const li = el("li"); li.appendChild(secLine("a-detail", `${fmtWindow(x.at)}: ${x.who}, from ${x.mailbox} (${x.status}).`)); ul.appendChild(li); }
    sends.appendChild(ul);
  }
  const d = v.door ?? {};
  if (!d.ran_at) { secNote(door, "The Tool's own checks have never run, so nothing here is known.", true); return; }
  if (d.stale) secNote(door, `The Tool's own checks have not run since ${fmtWindow(d.ran_at)}, so what follows may be out of date.`, true);
  const lines = d.lines ?? [];
  const failing = lines.filter((x) => !x.ok);
  if (failing.length) {
    const ul = el("ul", "attn");
    for (const l of failing) { const li = el("li"); li.appendChild(secState("tone-amber", l.text)); ul.appendChild(li); }
    door.appendChild(ul);
  }
  const det = el("details", "recs");
  const sum = el("summary", "recs-sum"); sum.textContent = `${countOf(d.passing)} passing, last checked ${fmtWindow(d.ran_at)}`; det.appendChild(sum);
  const pl = el("ul", "ans-list");
  for (const l of lines.filter((x) => x.ok)) { const li = el("li"); li.textContent = l.text; pl.appendChild(li); }
  det.appendChild(pl); door.appendChild(det);
}

function secFailed(id, what) {
  return (e) => {
    const m = $(id); if (!m) return;
    m.innerHTML = "";
    const msg = String(e?.message ?? e);
    secNote(m, msg.includes("Could not find the function")
      ? `${what}: this part is not switched on yet.`
      : `${what} could not be read, so nothing here is known: ${msg}`, true);
  };
}
function secBusy(id, text) { const m = $(id); if (m && !m.childElementCount) secNote(m, text); }

async function loadSecurity() {
  initPanel({ sb, zone, el, $, countOf, reveal });
  showSubtabs($("#s-security"), "security", shape?.viewer?.email);
  initPeople({ sb, el, $, countOf, personDetail, changeCard, signinUrl: location.origin + location.pathname });
  loadPeople();
  secBusy("#sec-watch", "Reading refused attempts.");
  secBusy("#sec-sends", "Reading the send record.");
  secBusy("#sec-door", "Reading the Tool's own checks.");
  loadPanel();
  secCall("refusal_watch", { p_tz: zone() }).then((v) => { setLive("refused", v); drawSecWatch(v); }).catch(secFailed("#sec-watch", "Refused attempts"));
  secCall("security_watch_extras", { p_tz: zone() }).then((v) => { setLive("door", v); drawSecExtras(v); }).catch((e) => {
    secFailed("#sec-sends", "The send record")(e); secFailed("#sec-door", "The Tool's Own Checks")(e);
  });
}

// ── steps ───────────────────────────────────────────────────────────────────

// The page opens on the holding state, so this must ALWAYS land somewhere - a
// route that declines to move now leaves the person waiting rather than on a
// merely-wrong screen.
let routed = false;
// BACK FROM A PROVIDER'S SIGN-IN (seat setup-one-path, decision 1150.1): where the round trip ends is chosen by routeOnState, once
// the brain is read: Getting started at the Connect step while the brain is not Ready, the Brain (or Systems) after. It used to
// go straight to the Brain page, which during setup was the second page with the second numbering.
let landedBack = null;
const connectedCount = () => (shape?.groups ?? []).reduce((n, g) => n + (g.count ?? 0), 0);
// IS SHE STILL IN SETUP? One promise, settled once by the opening below (true: Getting Started is the page; false: the Tool is open).
// A function declaration, so whatever calls it first finds it (seat ready-alive 2026-11-14).
function setupGate() { if (!window.toolSetupGate) { let res; const p = new Promise((r) => { res = r; }); window.toolSetupGate = { p, res }; } return window.toolSetupGate; }
const READY_JS = './ready.js?v=2026-12-12-fix-four-bugs';   // seat getting-ready-screen; token seat setup-screens-2
let readyMod = null;
// THE FRONT DOOR, How Verrandi Works (fill/setup.js, seat setup-front-door): from #how and the Brain at any time. Get started
// opens Getting started at step 1; someone who is not the owner sees it without prices or Get started.
const openDoor = () => import("./setup.js?v=2026-11-10-setup-front-door").then((S) => S.openStory({ owner: !!shape?.viewer?.all_access, start: () => goto('s-ready') })).catch(() => { /* the story is extra; the screen still lands */ });
const readyCtx = () => ({ sb, el, $, askBody, ask: (q) => ask(q), isOwner: () => !!shape?.viewer?.all_access, readSources, goto, goTab, roomPage: (k, a) => { room(); roomPage(k, a); },
  // OVER THE STEP (seat setup-one-path): the room is drawn where it lives and only its side panel shows (skin.css body.gr-over)
  overRoom: (k) => { room(); drawRoom(false); if (k) roomPage(k); }, overClose: () => roomClose() });
const readyGate = () => import(READY_JS).then((G) => { readyMod = G; return G.notReady(readyCtx()); }).catch(() => false);
// SETTINGS (seat setup-screens-2, decision 1138): after Ready, the same page becomes Settings (fill/settings.js, #s-settings,
// #settings). The masthead carries one link: Getting started until Ready, Settings after (settings.js mastLink).
const SETTINGS_JS = './settings.js?v=2026-12-12-fix-four-bugs';
let settingsMod = null;
const setupLink = (notReady) => import(SETTINGS_JS).then((M) => M.mastLink(readyCtx(), notReady)).catch(() => { /* the Brain button still leads back */ });
async function routeOnState(mode) {
  if (routed) return;                           // this chooses the OPENING screen, once
  if (userMoved) return;                        // never move someone who has chosen
  routed = true; if (location.hash === '#accessmap' && $('#s-accessmap')) { goto('s-accessmap'); return; }   // the Access Map story, linked from the Brain tab and the setup (seat access-map-page, 2026-11-05)
  if (location.hash === "#sources") { goto("s-summary"); return; }
  if (location.hash === "#tests" && $("#s-tests")) { goto("s-tests"); return; }
  if (location.hash === "#totest" && $("#s-totest")) { goto("s-totest"); return; }   // seat test-list
  if ((location.hash === "#security" || location.hash.startsWith("#security/")) && $("#s-security")) { goto("s-security"); return; }   // #security/<part> opens a sub-tab (seat people-and-access)
  { const [t0, s0] = location.hash.slice(1).split("?")[0].split("/"); const tt = SUB_TABS[t0] && TABS.find((x) => x.key === t0 && (!x.owner || shape?.viewer?.all_access));
    if (s0 && tt) { goTab(t0); return; } }   // #money/<part>, #chats/<part> open a sub-tab (seat tab-split)
  // Nobody signed in: the introduction is the honest screen, and it claims nothing
  // about data because there is no identity to claim it about.
  if (mode === "unbound") { goto("s-intro"); return; }
  // The reading failed, so the state is unknown. Show the lens carrying its own
  // failure rather than a first-run screen, which would assert an empty brain on
  // the strength of a request that never came back.
  if (mode === "unknown") { goto("s-summary"); return; }
  // s-intro stays the screen for nobody signed in (above).
  // SUPERSEDED (seat setup-front-door, 2026-11-10, HQ brief): the old one-step-per-screen setup (#s-setup, setup.js STEPS)
  // and its sign-in return marker. Getting started (fill/ready.js) is the one setup; #setup and a brain with nothing
  // connected open it, and the front door "How Verrandi Works" (fill/setup.js) opens over it for an owner, once per browser.
  if (location.hash === "#how") openDoor();
  // #settings opens Settings directly, also before Ready (so an owner can look at it while setting up); the masthead link
  // still says Getting started until Ready (seat setup-screens-2).
  if (location.hash === "#settings" && $("#s-settings") && connectedCount()) { goto('s-settings'); readyGate().then((nr) => { setupGate().res(!!nr); setupLink(!!nr); }); return; }
  if (location.hash === "#setup" || !connectedCount()) { setupGate().res(true); setupLink(true); goto('s-ready'); return; }
  // GETTING READY (seat getting-ready-screen, 2026-11-07, decision 1124): until the brain is Ready the Tool opens on the
  // Getting ready screen (fill/ready.js), not on a tab. A reading that fails opens the Tool as before.
  const stillSetup = !!(await readyGate()); setupGate().res(stillSetup);   // told to what speaks unasked (fill/news.js): nothing of the kind during setup (seat ready-alive 2026-11-14)
  if (stillSetup) { setupLink(true); if (landedBack && readyMod?.stepAt) readyMod.stepAt('connect'); landedBack = null; goto('s-ready'); return; }
  setupLink(false);
  if (landedBack) { const g = landedBack; landedBack = null; if (g === 'google') goto('s-lens', 'systems'); else goto('s-summary'); return; }
  // THE TAB SHE USED LAST, in this browser; Mail the first time (seat conversation-panel, Alex 2026-10-12).
  // An owner-only tab remembered by someone who is not the owner falls back to Mail.
  let last = null;
  try { last = localStorage.getItem(TAB_KEY); } catch (_) { /* storage off: Mail */ }
  const t = TABS.find((x) => x.key === last && (!x.owner || shape?.viewer?.all_access));
  goTab(t ? t.key : 'email');
}

// THE BRAIN TAB SHOWS CONNECTING AND WHAT IS CONNECTED TOGETHER (Alex, 2026-10-02,
// seat tool-tabs). Either id shows both, so every existing call site still lands on
// the Brain tab unchanged. This is still the only router: a tab is a goto() call.
// SUPERSEDED 2026-10-28 (seat brain-and-drives, decision 1030): connecting is now the Add a source part OF the Brain tab, so
// s-connect is an alias that opens it; the pair that showed both sections at once is gone.
// TABS WITH PARTS (decision 1029): the tab key and its section, for links like #money/pay (seat tab-split, 2026-10-28; Security
// by seat people-and-access). Calendar and Contacts are not here on purpose: each does one job today (see the seat report).
const SUB_TABS = { security: 's-security', money: 's-money', chats: 's-chats', brain: 's-summary', drives: 's-drives' };   // brain and drives: seat brain-and-drives
let lensKey = null;
function goto(id, key) {
  if (id === 's-access') id = 's-security';   // who sees what moved to the Security tab (seat security-tab)
  let part = null;
  if (id === 's-connect') { id = 's-summary'; part = 'add'; }   // connecting is Brain's Add a source part (seat brain-and-drives)
  // The Brain tab of a brain with nothing connected is the setup (seat brain-tab-setup). Only when the reading came back:
  // a failed reading keeps the Brain tab carrying its own failure, never a first-run screen.
  if (id === 's-summary' && !part && key !== 'panel' && readingState === 'live' && shape && !connectedCount()) id = 's-ready';   // seat setup-front-door: Getting started, not the retired #s-setup
  // ONE PATH UNTIL READY (seat setup-one-path, decision 1150.1): while Getting started is shown and the brain is not Ready, ready.js
  // decides: the Brain's Add a source opens over the step, Settings and the stories open, everything else stays shut with one line.
  if (readyMod?.held && readyMod.held(id, part)) return;
  // A sub-tab link (#security/audit) is kept only while that tab is shown (seat people-and-access).
  if (/^#[a-z]+[/]/.test(location.hash) && location.hash.slice(1).split('/')[0] !== (Object.keys(SUB_TABS).find((k) => SUB_TABS[k] === id) ?? '')) { try { history.replaceState(null, '', location.pathname + location.search); } catch (_) { /* link stays */ } }
  document.querySelectorAll("section.step").forEach((s) => { s.hidden = s.id !== id; });
  window.scrollTo({ top: 0 });
  if (id === 's-summary') {
    const sec = $('#s-summary');
    if (!sec.dataset.wired) { sec.dataset.wired = '1'; sec.addEventListener('subtab', (e) => { if (e.detail?.sub === 'add' && !$('#connect-stage').children.length) stageTypes(); }); }
    if (part) { try { history.replaceState(null, '', '#brain/' + part); } catch (_) { /* link stays */ } }
    showSubtabs(sec, 'brain', shape?.viewer?.email);
    room();
    if (part === 'add') roomPage('add'); else { roomClose(); drawRoom(false); }   // seat brain-tab-room: connecting opens the room's Add a source page
  }
  if (id === 's-drives') {
    const sec = $('#s-drives');
    if (!sec.dataset.wired) { sec.dataset.wired = '1'; sec.addEventListener('subtab', (e) => { if (e.detail?.sub === 'organize') drawOrganize($('#drives-organize'), { sb, el }); }); }
    showSubtabs(sec, 'drives', shape?.viewer?.email);
    drawBrain(false);
  }
  if (id === 's-ready') import(READY_JS).then((G) => { readyMod = G; return G.mount(readyCtx()); }).catch((e) => { const m = $('#gr-left'); if (m) m.textContent = 'Getting ready could not be loaded: ' + plainWords(String(e?.message ?? e)); });   // seat getting-ready-screen
  else if (readyMod) readyMod.unmount();
  if (id === 's-settings') import(SETTINGS_JS).then((M) => { settingsMod = M; M.mount(readyCtx()); }).catch((e) => { const m = $('#st'); if (m) m.textContent = 'Settings could not be loaded: ' + plainWords(String(e?.message ?? e)); });   // seat setup-screens-2
  else if (settingsMod) settingsMod.unmount();
  if (id === "s-tests") loadTests();
  if (id === "s-totest") import("./totest.js?v=2026-10-29-ask-agent").then((T) => { T.initToTest({ sb, el, $ }); T.loadToTest(); }).catch((e) => { const m = $("#totest"); if (m) m.textContent = "The test list could not be loaded: " + plainWords(String(e?.message ?? e)); });   // seat test-list
  if (id === "s-security") loadSecurity();
  if (id === 's-lens') { lensKey = key ?? lensKey; drawLens(); }
  onMail = id === 's-lens' && lensKey === 'email';
  // seat brain-status-2: the first answer (first.js) left with #brain-old; the road replaces it (inventory row 34).
  workPanel(id === 's-work');
  if (id === 's-money') { initMoney({ sb, el, $, countOf, zone }); loadMoney(); showSubtabs($('#s-money'), 'money', shape?.viewer?.email);   // seat tab-split
    // seat contractor-ledger 2026-10-12: where we stand with each contractor, drawn into #money-ledger (runway's mount).
    import("./ledger.js?v=2026-11-14-day-one-fixes-3").then((L) => { L.initLedger({ sb, el, $, countOf }); L.loadLedger(); }).catch((e) => { const m = $("#money-ledger"); if (m) m.textContent = "Where we stand with each contractor could not be loaded: " + plainWords(String(e?.message ?? e)); }); }
  if (id === 's-recognition') { initProfile({ sb, el, $, countOf }); loadProfile(); }
  if (id === 's-thoughts') loadThoughts(key); if (id === 's-work') { loadWork(); countOpenWork(); if (!workOrder && !$('#answer-in').children.length) workHelloShow(true); } if (id === 's-chats') { initChats({ sb, el, $, zone, url: SUPABASE_URL, key: PUBLISHABLE_KEY, name: BRAIN.name }); loadChats(); showSubtabs($('#s-chats'), 'chats', shape?.viewer?.email); }
  const tabNow = id === 's-lens' ? lensKey : id === 's-drives' ? 'drives' : id === 's-work' ? 'work' : id === 's-security' || id === 's-accessmap' ? 'security' : id === 's-money' ? 'money' : id === 's-chats' ? 'chats' : id === 's-thoughts' ? 'thoughts' : id === 's-ready' ? 'ready' : 'brain';
  const isDoor = !!TABS.find((x) => x.key === tabNow)?.door;
  markTab(isDoor ? 'brain' : tabNow);   // a door is part of Brain (seat brain-tab-room)
  doorBack(id, isDoor);
  document.body.dataset.tab = tabNow;
  // Remembered so the Tool opens where she was (seat conversation-panel); first-run screens are not tabs.
  if (!['s-intro', 's-kinds', 's-setup', 's-ready', 's-settings'].includes(id)) { try { localStorage.setItem(TAB_KEY, tabNow); } catch (_) { /* this page only */ } }
  drawBox();
}

// THE BRAIN ENGINE ROOM'S WIRING (seat brain-tab-room, 2026-11-05, decision 1086). fill/brainroom.js draws the room from the
// readings the Tool already makes; these are the presses it hands back to the one router and the one connect flow.
let roomReady = false;
const roomBlocks = {};
function room() {
  if (roomReady) return;
  roomReady = true;
  initRoom({ sb, el, $, askBody, isOwner: () => !!shape?.viewer?.all_access, viewDeps, readSources, drawGroup, goto, goTab,
    me: () => ({ name: shape?.viewer?.name ?? shape?.viewer?.display_name ?? null }),
    aiBlocks: roomBlocks,
    door: (key) => { userMoved = true; const [t, sub] = String(key).split('/'); if (sub) { location.hash = '#' + t + '/' + sub; if (document.body.dataset.tab !== t) goTab(t); } else goTab(t); },
    connectSystem: (name) => connectSystem(name),
    openStory: () => openDoor(),   // How Verrandi Works, the front door (seat setup-front-door)
    // Add a source: the part that was Brain's third sub-tab moves onto the room's page, and back when the page closes.
    openAdd: (host) => { const part = $('#s-summary [data-sub="add"]'); if (!part) return null; const home = part.parentElement, next = part.nextSibling; host.appendChild(part); part.hidden = false; if (!$('#connect-stage').children.length) stageTypes(); return { part, home, next }; },
    closeAdd: (m) => { if (m?.home) { m.home.insertBefore(m.part, m.next); m.part.hidden = true; } },
    // the side panels (seat brain-status-2): the Drives tabs, Loose files counting, Connect an assistant, the Google
    // sign-in and the adopt-a-mailbox offer, each drawn by the part that already draws it, into the panel
    drawDrives: (box, d) => drawDrives(box, { ...d, choose: () => stageDrivePicker(driveAccountKey()) }), drawOrganize,
    stageLoose: (host) => stageLoose(host),
    connectAssistant: (host) => { initChats({ sb, el, $, zone, url: SUPABASE_URL, key: PUBLISHABLE_KEY, name: BRAIN.name }); return connectPart(host); },
    googleSignin: (host) => import('./google.js?v=2026-11-18-calendar-walk-2').then((G) => G.drawGoogleSignin(host, { sb, el, connect: googleConnect })).catch((e) => { host.textContent = 'Your Google sign-in could not be shown: ' + plainWords(String(e?.message ?? e)); }),
    adopt: () => fillAdoptable(),
    onState: drawEngine });
  // the AI tab's own blocks (the three lines, the limit, the balance), so the room's money pages are the AI tab's
  import('./ai.js?v=2026-11-14-day-one-fixes-3').then((A) => { Object.assign(roomBlocks, { boughtLines: A.boughtLines, limitBlock: A.limitBlock, balance: A.balance }); }).catch(() => { /* the pages say so */ });
}
// THE BRAIN BUTTON IN THE MASTHEAD AND THE LINE UNDER THE TABS (seat brain-status-build, decision 1110). The engine light:
// on every screen and the phone, its state in words and a ring that fills (Ready green; Learning, step N of 4 yellow; Needs
// you (n) red; Stopped red). Pressing it opens the Brain. While not Ready, one line under the tabs says so in words. The
// state is brainroom.js's own (brainState), from the same readings the Brain page shows, so the two cannot disagree.
function drawEngine(st) {
  if (!st) return;
  const head = $('.masthead');
  if (!head) return;
  let b = $('#brain-engine');
  if (!b) {
    b = el('button', 'engine'); b.type = 'button'; b.id = 'brain-engine';
    b.addEventListener('click', () => { userMoved = true; goTab('brain'); });
    const mark = head.querySelector('.wordmark');
    if (mark && mark.nextSibling) head.insertBefore(b, mark.nextSibling); else head.appendChild(b);
  }
  const tone = st.kind === 'ready' ? 'ok' : st.kind === 'learning' ? 'yel' : 'bad';
  b.className = 'engine engine-' + tone;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 36 36'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'engine-ring');
  const done = st.kind === 'ready' ? 4 : Math.max(0, st.step - 1) + 0.5;
  const ring = (cls, dash) => { const c = document.createElementNS(NS, 'circle'); for (const [k, v] of [['cx', '18'], ['cy', '18'], ['r', '15'], ['fill', 'none'], ['class', cls], ['stroke-width', '4']]) c.setAttribute(k, v); if (dash) { c.setAttribute('stroke-linecap', 'round'); c.setAttribute('transform', 'rotate(-90 18 18)'); c.setAttribute('stroke-dasharray', dash); } return c; };
  svg.append(ring('engine-bg'), ring('engine-fg', (94.2 * done / 4).toFixed(1) + ' 95'));
  const t = el('span', 'engine-t');
  const w = el('b'); w.textContent = 'Brain ' + String.fromCharCode(183) + ' ' + st.word;
  // A connection that needs her is not the Tool half running (seat fix-four-bugs, go#4): while every step is done, the button
  // and the line under the tabs name what needs her and nothing else.
  const onlyNeeds = st.kind === 'needs' && st.learning === false;
  const sm = el('small'); sm.textContent = st.kind === 'ready' ? 'Everything you chose is understood' : st.kind === 'stopped' ? 'Answers are not reliable until it is fixed' : onlyNeeds ? (st.need === 1 ? 'One connection needs you' : st.need + ' connections need you') : 'Not ready yet ' + String.fromCharCode(183) + ' answers may be incomplete';
  t.append(w, sm);
  b.replaceChildren(svg, t);
  b.setAttribute('aria-label', 'Your brain: ' + st.word + '. ' + sm.textContent + '. Open your Brain');
  let line = $('#brain-banner');
  if (!line) { line = el('p', 'brain-banner'); line.id = 'brain-banner'; line.setAttribute('role', 'status'); $('#tabs')?.insertAdjacentElement('afterend', line); }
  line.hidden = st.kind === 'ready';
  if (st.kind === 'needs') {
    // seat fix-four-bugs (go#4): name each connection that needs her, in the Brain's own words, with the way to it. The press that
    // fixes it stays on the Brain (her press, never the Tool's). The learning sentence follows only while a step is still not done.
    const GRP = { email: 'Mail', drives: 'Drive', calendar: 'Calendar', contacts: 'Contacts', systems: 'Systems', loose: 'Loose files' };
    const lead = el('b'); lead.textContent = st.need === 1 ? 'One connection needs you:' : st.need + ' connections need you:';
    // each piece its own node, so words.js puts the Tool's words (the place, the Brain's line) in her language and leaves the name as written
    const parts = [];
    for (const it of (st.items || [])) {
      parts.push(document.createTextNode(' '));
      if (GRP[it.grp]) { const g = el('span'); g.textContent = GRP[it.grp]; parts.push(g); }
      if (it.name) { const n = el('span'); n.setAttribute('translate', 'no'); n.textContent = ' (' + it.name + ')'; parts.push(n); }
      if (it.line) { const l = el('span'); l.textContent = it.line; parts.push(document.createTextNode(': '), l); }
      // seat fix-connection (go#5): the Brain's lines end in their own period ("Not connected."), so a second one is added only
      // when the line has none (Alex's screen 2026-12-13 read "Not connected..").
      const endsDone = it.line && ['.', '!', '?'].includes(String(it.line).trim().slice(-1));
      if (!endsDone) parts.push(document.createTextNode('.'));
    }
    const go = el('button', 'brain-banner-go'); go.type = 'button'; go.textContent = 'Fix It on the Brain';
    go.addEventListener('click', () => { userMoved = true; goTab('brain'); });
    const rest = el('span'); rest.textContent = st.learning ? 'Your Tool is also still learning, so answers that count, total or compare will be incomplete until it is ready.' : 'Everything else is working.';
    line.replaceChildren(lead, ...parts, document.createTextNode(' '), rest, document.createTextNode(' '), go);
  } else if (st.kind !== 'ready') {
    const lead = el('b');
    lead.textContent = st.kind === 'stopped' ? 'Your Tool has stopped, so answers are not reliable.' : 'Your Tool is still learning, so it is only half running.';
    const go = el('button', 'brain-banner-go'); go.type = 'button'; go.textContent = 'See What Is Left';
    go.addEventListener('click', () => { userMoved = true; goTab('brain'); });
    line.replaceChildren(lead, document.createTextNode(' Search works. Answers that count, total or compare will be incomplete until it is ready. '), go);
  }
}

// A system pressed on the room's grouped Add a system list: the same steps as pressing it on the connect stage.
function connectSystem(name) {
  const p = PICKERS.systems;
  const o = p.options.find((x) => x.name === name);
  goto('s-connect');
  if (!o) return;
  stageProviders('systems', p);
  if (o.gm) stageGoogleMarketing(o); else if (o.key) stageKey('systems', o); else if (o.wired) stageScope('systems', o);
}
// A door shows the way back to Brain at its top, and only while it is opened as a door.
function doorBack(id, show) {
  document.querySelectorAll('.door-back').forEach((b) => { b.hidden = true; });
  if (!show) return;
  const sec = $('#' + id);
  if (!sec) return;
  let b = sec.querySelector(':scope > .door-back');
  if (!b) {
    b = el('button', 'go ghost door-back'); b.type = 'button'; b.textContent = String.fromCharCode(8592) + ' Brain';
    b.addEventListener('click', () => { userMoved = true; goTab('brain'); });
    sec.prepend(b);
  }
  b.hidden = false;
}

// -- tabs (seat tool-tabs, 2026-10-02) --
// Alex's order and his words. Every tab shows from day one. A source tab shows what
// the Brain tab's own list shows for that source, drawn by the same drawMembers, or
// one line saying it is not connected and pointing to Brain. No lens features here:
// each tab is fleshed out later, one at a time.
// ORDER (seat conversation-panel, Alex 2026-10-12): the daily tabs first (Mail, Work, Money, Drives, Calendar,
// Contacts), then Brain, Chats, Security, Systems, Loose files. Owner-only tabs are shown once the reading says
// she is an owner (Security: seat security-tab, 2026-10-08; Money: seat runway, 2026-10-10).
const GROUP_TAB = (k, label) => ({ key: k, label: label ?? GROUPS.find((g) => g.key === k).label });
// THE THINKROOMS TAB (seat thinkrooms-a, 2026-10-29, decision 1035; first built as Thoughts by seat thoughtgram): beside Mail; drawn by fill/thoughts.js.
// DOORS (seat brain-tab-room, 2026-11-05, decisions 1079 and 1086): Drives, Systems, Loose files and AI left the tab row; each
// opens in one press from a square or layer of the Brain tab, as the same page it was, with a way back to Brain. They stay in
// TABS (door: true) so goTab, #links and the remembered tab still reach them; drawTabs leaves them out of the row.
// Money reads Accounting on the row (decision 1077); its key stays money, so #money/<part> links still work.
// seat brain-status-build (2026-11-06): the picture's order. BRAIN LEAVES THE ROW (decision 1110): it is the button in the
// masthead now; goTab('brain'), #brain links and the remembered tab still reach it. THE DRIVE TAB RETURNS (decision 1112,
// reverses the tab part of 1079): for now it is the s-drives page as it is; its own picture comes later.
// BRAIN IS A TAB AGAIN, FROM READY (seat setup-one-path, 2026-11-11, decision 1150.1, over the row part of 1110): until Ready it is
// not in the row (skin.css body.gr-pending); at Ready it appears as its own tab. The masthead button stays.
const TABS = [GROUP_TAB('email', 'Mail'), GROUP_TAB('drives', 'Drive'), GROUP_TAB('calendar'), GROUP_TAB('contacts'), { key: 'thoughts', label: 'Thinkrooms' }, { key: 'work', label: 'Work' }, { key: 'money', label: 'Accounting', owner: true },
  { key: 'marketing', label: 'Marketing and Sales' },   // Marketing and sales: seat job-alerts, 2026-10-30, decision 1039 (fill/marketing.js)
  // THE AGENTS TAB (seat agents-tab, 2026-11-05, decisions 1092-1102): her team of seven experts, between Marketing and sales and Brain; drawn by fill/agents.js.
  { key: 'agents', label: 'Agents' },
  { key: 'brain', label: 'Brain' }, { key: 'chats', label: 'Chats' }, { key: 'security', label: 'Security', owner: true },
  { ...GROUP_TAB('systems'), door: true }, { ...GROUP_TAB('loose'), door: true },
  // THE AI TAB (seat ai-tab, 2026-10-23, decision 1007; working name, Alex may rename): owner only, drawn by fill/ai.js.
  { key: 'ai', label: 'AI', owner: true, door: true }];
const TAB_KEY = 'tool.tab';
// The daily tabs: on a phone these sit in the bottom bar; the rest go under More (seat phone, 2026-10-13).
const DAY_TABS = ['email', 'drives', 'calendar', 'contacts'];   // Drives left for a door inside Brain (seat brain-tab-room)   // Thoughts sits under More on a phone: a seventh slot clipped its name and Calendar's (seat thoughtgram, measured at 390 px)
function goTab(key) {
  if (key === 'brain') goto('s-summary'); else if (key === 'drives') goto('s-drives'); else if (key === 'work') goto('s-work');
  else if (key === 'security') goto('s-security'); else if (key === 'money') goto('s-money'); else if (key === 'chats') goto('s-chats'); else if (key === 'thoughts') goto('s-thoughts'); else goto('s-lens', key);
}

function markTab(key) {
  document.querySelectorAll('#tabs .tab').forEach((b) => {
    if (b.dataset.tab === key) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
  // On a phone the tab she is on may sit under More: More then reads as where she is (seat phone).
  const more = $('#tabs .tab-more');
  if (more) more.classList.toggle('here', !DAY_TABS.includes(key));
  $('#tabs')?.classList.remove('more-open');
  more?.setAttribute('aria-expanded', 'false');
}

function drawTabs() {
  const nav = $('#tabs');
  if (!nav) return;
  nav.innerHTML = '';
  for (const t of TABS) {
    if (t.door) continue;   // a door inside Brain, not a tab (seat brain-tab-room)
    const b = el('button', 'tab');
    b.type = 'button';
    b.dataset.tab = t.key;
    b.textContent = t.label;
    if (t.owner) b.hidden = !shape?.viewer?.all_access;
    if (DAY_TABS.includes(t.key)) b.classList.add('tab-day');
    b.addEventListener('click', () => { userMoved = true; goTab(t.key); });
    nav.appendChild(b);
  }
  // A PHONE (seat phone, Alex 2026-10-13, decision 1004): the same buttons, not a second set. skin.css lays them out
  // as a bar at the bottom within thumb reach: the daily tabs, then More, which opens the rest above the bar. Ask
  // opens the conversation from any tab in one tap. Both are hidden at desktop width.
  const more = el('button', 'tab tab-more');
  more.type = 'button'; more.textContent = 'More';
  more.setAttribute('aria-expanded', 'false');
  more.addEventListener('click', () => { const open = nav.classList.toggle('more-open'); more.setAttribute('aria-expanded', String(open)); });
  nav.appendChild(more);
  const ask = el('button', 'tab tab-ask');
  ask.type = 'button'; ask.textContent = 'Ask';
  ask.setAttribute('aria-label', 'Ask or tell the Tool');
  ask.addEventListener('click', () => { nav.classList.remove('more-open'); openPanel(); $('#panel-input')?.focus(); });
  nav.appendChild(ask);
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#tabs')?.classList.remove('more-open'); });

// TABS THAT KEEP THEIR OWN STATE (seat conversation-panel, round 4). Every lensKey branch of drawLens, checked:
//   email    keeps its own state (the open email, the inbox page, a find): a reading redraws only the mailbox column,
//            which is the part that comes from the reading. Until now every reading rebuilt the open email, reloading
//            its frame and losing its scroll.
//   contacts keeps its own state (the card she looked up): a reading draws nothing. Until now every reading cleared
//            the card and looked the person up again, so a slow lookup never stayed on screen.
//   drives, calendar, systems, loose: drawn from the reading itself; redrawn, with keepOpen putting back what she opened.
const OWN_STATE = { email: () => mailReading(), contacts: () => {}, ai: () => {}, marketing: () => {}, agents: () => {} };   // agents: seat agents-tab (a making in progress stays)   // marketing: seat job-alerts (an open item stays open)

function drawLens() {
  const t = TABS.find((x) => x.key === lensKey);
  const body = $('#lens-body');
  if (!t || !body) return;
  // MAIL IS AN INBOX YOU CAN WORK IN (seat mail-redesign, Alex 2026-10-06): three columns
  // across the window, drawn by mail.js. The tab itself names it, so no heading.
  $('#lens-head').hidden = lensKey === 'email' || lensKey === 'agents';   // agents: the tab draws its own title (seat agents-tab)
  if (lensKey === 'email') { drawMail(body); return; }
  $('#lens-head').textContent = t.label;
  body.innerHTML = '';
  // THE CONTACTS TAB (seat contacts, 2026-10-13): a lookup of anyone or any company the business has dealt with, from
  // every connected system and mail, drawn by contacts.js from the brain's contact_card. It does not wait for Google
  // Contacts to be connected: CATS, HubSpot and mail already hold the people.
  // YOUR GOOGLE SIGN-IN (seat calendar-contacts, 2026-10-13): each person's own sign-in for calendar, contacts and
  // added files, drawn by google.js on Systems (above the systems) and on Calendar (instead of "Nothing connected").
  if (lensKey === 'systems' || lensKey === 'calendar') {
    const g = el('div');
    body.appendChild(g);
    import('./google.js?v=2026-11-18-calendar-walk-2').then((G) => G.drawGoogleSignin(g, { sb, el, connect: googleConnect }))
      .catch((e) => { const p = el('p', 'notice flagged'); p.textContent = 'Your Google sign-in could not be shown: ' + plainWords(String(e?.message ?? e)); g.appendChild(p); });
    if (lensKey === 'calendar') return;
  }
  // THE AI TAB (seat ai-tab, 2026-10-23): which AI does each kind of work, its test score, its cost, the other choices,
  // one press to change. Owner only (lens-ask refuses anyone else; the tab is hidden for them too). Keeps its own state:
  // a reading does not redraw it (OWN_STATE), so an open choice is not lost.
  if (lensKey === 'ai') {
    import('./ai.js?v=2026-11-14-day-one-fixes-3').then((A) => A.drawAI(body, { el, askBody, ask, isOwner: () => !!shape?.viewer?.all_access }))
      .catch((e) => { const p = el('p', 'notice flagged'); p.textContent = 'The AI tab could not be loaded: ' + plainWords(String(e?.message ?? e)); body.appendChild(p); });
    return;
  }
  // SIGNALS AND OUTREACH (seat job-alerts, 2026-10-30): companies hiring where the business knows someone, a note per person, Hand to a colleague.
  if (lensKey === 'marketing') {
    import('./marketing.js?v=2026-11-14-day-one-fixes-2').then((M) => M.drawMarketing(body, { sb, el, $, url: SUPABASE_URL, key: PUBLISHABLE_KEY, viewer: () => shape?.viewer }))
      .catch((e) => { const p = el('p', 'notice flagged'); p.textContent = 'The Marketing and sales tab could not be loaded: ' + plainWords(String(e?.message ?? e)); body.appendChild(p); });
    return;
  }
  // THE AGENTS TAB (seat agents-tab, 2026-11-05): the team, making an agent, each expert's page. Keeps its own state (OWN_STATE).
  if (lensKey === 'agents') {
    import('./agents.js?v=2026-11-14-day-one-fixes-2').then((G) => G.drawAgents(body, { sb, el, $, url: SUPABASE_URL, key: PUBLISHABLE_KEY, followSteps, renderAsk, ask, isOwner: () => !!shape?.viewer?.all_access, goTab }))
      .catch((e) => { const p = el('p', 'notice flagged'); p.textContent = 'The Agents tab could not be loaded: ' + plainWords(String(e?.message ?? e)); body.appendChild(p); });
    return;
  }
  if (lensKey === 'contacts') {
    import('./contacts.js?v=2026-11-18-connect-joins-3').then((C) => C.drawContacts(body, { sb, el, $, countOf, ask, askBody, renderAsk, isOwner: () => !!shape?.viewer?.all_access }))
      .catch((e) => { const p = el('p', 'notice flagged'); p.textContent = 'The Contacts tab could not be loaded: ' + plainWords(String(e?.message ?? e)); body.appendChild(p); });
    return;
  }
  const data = groupsFor().find((x) => x.key === lensKey);
  const line = el('p', 'quiet');
  if (!data) {
    line.textContent = readingState === null ? 'Reading your brain. This fills in when the reading lands.'
      : readingState === 'unbound' ? 'Nobody is signed in on this browser, so there is nothing to show.'
      : readingState === 'signedout' ? 'You are signed out, so there is nothing to show. Sign in at the top.'
      : 'Your brain could not be read just now, so nothing here is a claim either way.';
    body.appendChild(line);
    return;
  }
  if (!data.connected) {
    line.textContent = 'Nothing connected here yet.';
    const b = el('button', 'go ghost');
    b.type = 'button';
    b.textContent = 'Connect It in Brain';
    b.addEventListener('click', () => { userMoved = true; openConnect(lensKey); });
    body.append(line, b);
    return;
  }
  // The group's one-line overview, from the same reading. seat brain-status-2: the old tree it was copied from left with
  // #brain-old, so the same two functions draw it into a tree that is never in the page.
  const off = el("div"); drawTreeFrame(off); if (shape) fillTree(off);
  const cell = off.querySelector(`[data-group='${lensKey}'] [data-shape]`);
  line.innerHTML = cell ? cell.innerHTML : '';
  const list = el('div');
  body.append(line, list);
  drawMembers(lensKey, list);
}

// -- DRIVES AS FOLDERS (seat conversation-panel, 2026-10-12) was RETIRED 2026-10-28 by seat brain-and-drives (decision 1030):
// the Drives tab is its own section (s-drives), drawn by fill/brainview.js from sources_view, grouped Shared drives and
// Folders in someone's drive, each named with what it is, whose, who can open it and one of three states; Organize beside it.

// -- WORK (seat work-tab, 2026-10-06, Alex's rulings 2026-10-02 and 2026-10-06) --
// Every question asked in the Tool is kept as a chat, whichever tab it was asked from, because
// there is one Ask and it calls keepTurn() after each answer.
// THE ARRANGEMENT EVERY AI CHAT SHARES (Alex 2026-10-08, seat work-chat; refines his 2026-10-06
// ruling): "They all look the same because millions of people know it is the best way to work.
// Meet the customer where they are." The convention, in the Tool's own look: a sidebar that folds,
// with New chat, a search over her chats, Projects, Pinned, then her chats by day (Today,
// Yesterday, Previous 7 days, Previous 30 days, then by month, in HER time zone); each row has a
// small menu to rename, pin, move to a project or delete. The conversation in the middle at a
// readable width, and the input UNDER it. SUPERSEDES the 2026-10-08 one-box note that the box no
// longer moves: it is still the one box, at the top of every other tab, docked under the
// conversation here because that is where every chat puts it.
// ONE RENDERER: turns are drawn only by renderAsk, into the conversation panel, asked only by ask(),
// routed only by box.js. Work is the list (seat conversation-panel, 2026-10-12): opening a chat redraws
// its turns in the panel FROM WHAT WAS KEPT, on whatever tab she is on, without asking again; the next
// question continues that chat. A chat is titled from its first question (work_keep), or by its email.
// DELETE IS AN ARCHIVE (Alex 2026-10-01): work_discard retires the chat; it leaves her list and her
// search and stays in the brain. SEARCH reads chat titles and her own questions, never answers, so
// an answer withheld after her access narrowed cannot be found by its words (work_list, p_q).
// PRIVATE TO THE PERSON, ENFORCED IN THE BRAIN: every work_* function resolves the person from the
// sign-in and refuses anything else with a reason. Nothing here filters by person.
let workChat = null;      // the chat the Ask is continuing, or null for a new one
let workInto = null;      // a project a NEW chat goes into once its first turn is kept
let workView = null;      // the project shown in the middle, or null for the conversation
let workRead = null;      // the last work_list() reply
let workQ = '';           // what the sidebar search is looking for, or ''
let workOrder = null;     // the order whose conversation is open (seat work-tab), or null
let workOrderTurns = [];  // that conversation's turns, sent with the next question as lens-ask's anchor turns

// WORK'S OWN PAGES (seat work-tab, 2026-11-05, decision 1103): Open work and Projects take the middle in place of the
// conversation; choosing a conversation, a new one or an order gives the middle back to it. Drawn by fill/work.js.
function workPage(v) {
  const page = $('#work-page'), w = $('#s-work');
  if (!page || !w) return;
  page.hidden = !v;
  $('#work-page-open').hidden = v !== 'open';
  $('#work-page-projects').hidden = v !== 'projects';
  w.classList.toggle('paging', !!v);
  if (v) w.classList.remove('list-open');
  document.querySelectorAll('#s-work [data-wpage]').forEach((b) => { if (b.dataset.wpage === v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (v === 'open') drawOpenWork($('#work-page-open'));
}
// The greeting with three questions, on a new conversation on Work (the picture's "new"). Hidden once she asks.
function workHelloShow(on) {
  const h = $('#work-hello');
  if (!h) return;
  h.hidden = !on;
  if (on) {
    let hour = 12; try { hour = Number(new Date().toLocaleString('en-US', { timeZone: zone(), hour: 'numeric', hour12: false })) % 24; } catch (_) { /* noon */ }
    h.innerHTML = ''; h.appendChild(workHello(shape?.viewer?.name ?? shape?.viewer?.display_name ?? '', hour));
  }
}
function workOrderShow(o) {
  const top = $('#work-order-top');
  workOrder = o || null;
  if (!top) return;
  top.innerHTML = '';
  top.hidden = !o;
  if (o) top.appendChild(orderTop(o, (item) => { const keep = workOrder?.keep; workOrderShow(Object.assign(item, { keep })); }));
}
// AN ORDER OPENS AS ITS CONVERSATION (1098, 1099): the folded Order details line on top, then what was asked about it
// before (kept as this person's chat about work_order:<id>, work_about), and the box asks within the order.
async function openOrder(o) {
  workPage(null);
  const about = 'work_order:' + o.wo_id;
  const { data } = await sb.rpc('work_about', { p_about: about });
  const keep = { chat: data?.chat_id ?? null, about, title: o.what };
  if (keep.chat) { await openChat(keep.chat, Object.assign({}, o, { keep })); return; }
  newChat(null);
  workOrderShow(Object.assign({}, o, { keep })); workOrderTurns = [];
  workHelloShow(false);
  panelTitle(o.what);
}

function workSaid(text) { const s = $('#work-said'); if (s) s.textContent = text || ''; }

// THE CONVERSATION, FULL SIZE ON WORK (seat conversation-panel, item 15). On Work the one panel element moves into the
// middle of the page (#work-convo-slot) and becomes the conversation at reading width; leaving Work it goes back to the
// right edge, open if there is a conversation. One renderer: the same element, moved, never a copy.
let panelHome = null;
function workPanel(onWork) {
  const p = $('#panel'), slot = $('#work-convo-slot');
  if (!p || !slot) return;
  if (onWork && p.parentElement !== slot) {
    if (!panelHome) { panelHome = document.createComment('the conversation panel lives here'); p.before(panelHome); }
    slot.appendChild(p);
    p.classList.add('in-work'); p.classList.remove('full'); p.style.transform = '';
    p.hidden = false; $('#panel-tab').hidden = true;
    delete document.body.dataset.panel;
    // On a phone, arriving with nothing open shows the list; with a conversation open, the conversation.
    const has = !!$('#answer-in').children.length || !!$('#dock-turns').children.length;
    $('#s-work')?.classList.toggle('list-open', !has);
    drawBox();
  } else if (!onWork && p.parentElement === slot) {
    panelHome.after(p);
    p.classList.remove('in-work');
    p.hidden = true;
    closeWide();
    const has = !!$('#answer-in').children.length || !!$('#dock-turns').children.length;
    // On a phone the sheet would cover the tab she just chose: leave it on the edge, one tap away.
    if (has) { openPanel(); if (window.innerWidth <= 720) putAway(); } else drawBox();
  }
}

// WIDE VIEW BESIDE THE CONVERSATION (seat conversation-panel, item 15): a table or chart from an answer, or a PDF made
// from it, shown wide on the right of Work. Asked for from another tab, it opens Work first. Closed, the conversation
// takes the width. What it shows is a copy of what is already drawn in the answer, never a new reading.
function showWide(title, node) { if (document.body.dataset.tab === 'ready') return;   // on Getting ready nothing in Vera's column changes tab, so no wide view (seat getting-ready-fix-1, Alex 2026-11-06 16:42 PT)
  if ($('#s-work')?.hidden) { userMoved = true; goTab('work'); }
  const v = $('#work-view'), body = $('#work-view-body');
  if (!v || !body) return;
  body.innerHTML = '';
  body.appendChild(node);
  $('#work-view-title').textContent = title || 'From the answer';
  v.hidden = false;
  $('#s-work').classList.add('viewing');
}
function closeWide() {
  const v = $('#work-view');
  if (!v || v.hidden) return;
  const f = v.querySelector('iframe[data-blob]');
  if (f) { try { URL.revokeObjectURL(f.dataset.blob); } catch (_) { /* gone already */ } }
  v.hidden = true; $('#work-view-body').innerHTML = '';
  $('#s-work')?.classList.remove('viewing');
}
// "Open wide" under every table and chart in an answer.
function wideButtons(slot) {
  const asked = slot.closest('.answer-turn')?.querySelector('.answer-asked')?.textContent || '';
  for (const box of slot.querySelectorAll('.ans-table-wrap, .out-chart')) {
    if (box.nextElementSibling?.classList.contains('wide-open')) continue;
    const b = el('button', 'wide-open'); b.type = 'button'; b.textContent = 'Open Wide';
    b.addEventListener('click', () => showWide(asked, box.cloneNode(true)));
    box.after(b);
  }
}

// On Mail an open email keeps its own conversation in the reading column (mail.js, seat email-workspace,
// Alex 2026-10-07); everything else she asks there goes to the panel. Set by goto().
// (workDock and mailDock, which moved or parked the conversation per tab, retired 2026-10-12 by seat
// conversation-panel: the panel is the one place the conversation is shown, on every tab.)
let onMail = false;

// into: { chat, about, title } keeps the turn in a chat of its own (the conversation about one email,
// answer.js) instead of the Work chat that happens to be open; work_keep finds or makes this person's
// chat about that email and into.chat remembers it. Without into, as before.
async function keepTurn(slot, q, body, into) {
  if (!into && workOrder) into = workOrder.keep;   // an order's conversation is its own chat (about work_order:<id>; seat work-tab)
  try {
    if (into) {
      const { data, error } = await sb.rpc('work_keep', Object.assign({ p_chat: into.chat ?? null, p_question: q, p_answer: body },
        into.about ? { p_about: into.about, p_title: into.title ?? null } : {}));
      if (error) throw error;
      if (!data?.ok) throw new Error(data?.note ?? data?.reason ?? 'no reason was given');
      into.chat = data.chat_id;
      if ((workOrder && into === workOrder.keep) || into.continues) workChat = data.chat_id;   // continues: her next question goes on in that chat
      if (!$('#s-work').hidden) loadWork();
      return;
    }
    const fresh = !workChat;
    const { data, error } = await sb.rpc('work_keep', { p_chat: workChat, p_question: q, p_answer: body });
    if (error) throw error;
    if (!data?.ok) throw new Error(data?.note ?? data?.reason ?? 'no reason was given');
    workChat = data.chat_id;
    if (fresh && workInto) {
      const m = await sb.rpc('work_move', { p_chat: workChat, p_project: workInto });
      if (m.error || !m.data?.ok) throw new Error(`kept, but not put in the project: ${m.error?.message ?? m.data?.note}`);
    }
    workInto = null;
    if (!$('#s-work').hidden) loadWork();
  } catch (e) {
    const p = el('p', 'quiet'); p.textContent = `This answer was not kept in Work: ${plainWords(String(e?.message ?? e))}`;
    slot.appendChild(p);
  }
}

function newChat(projectId) {
  workChat = null; lastAsked = ''; workInto = projectId ?? null;
  workOrderShow(null); workOrderTurns = []; workPage(null);
  const mount = $('#answer-in'); if (mount) mount.innerHTML = '';
  $('#dock-turns').innerHTML = '';
  $('#s-answer').hidden = true;
  panelScroll = 0;
  const p = workInto && workRead?.projects.find((x) => x.id === workInto);
  panelTitle(p ? `New conversation in ${p.name}` : '');
  openPanel(); markOpen(); closeWide(); $('#s-work')?.classList.remove('list-open');
  workHelloShow(!$('#s-work').hidden && !workInto);
  drawBox();
  $('#panel-input')?.focus();
}

async function openChat(id, order) {
  workPage(null);
  workSaid('Opening.'); $('#work-said').classList.add('working');
  const { data, error } = await sb.rpc('work_open', { p_chat: id });
  $('#work-said').classList.remove('working');
  if (error || !data?.ok) { workSaid(error?.message ?? data?.note ?? 'That chat could not be opened.'); return; }
  workSaid('');
  // A chat about an order opens as that order (seat work-tab): its details on top, its questions anchored to its email.
  const ab = String(data.chat.about || '');
  if (!order && ab.startsWith('work_order:')) {
    const o = await findOrder(ab.slice('work_order:'.length));
    if (o) order = Object.assign({}, o, { keep: { chat: data.chat.id, about: ab, title: o.what } });
  }
  workOrderShow(order || null); workHelloShow(false);
  workOrderTurns = (data.turns || []).map((t) => ({ q: t.question, a: String((t.answer && (t.answer.answer || t.answer.state_reason || (t.answer.draft && t.answer.draft.text))) || '').slice(0, 1500) }));
  const mount = $('#answer-in'); mount.innerHTML = '';
  $('#dock-turns').innerHTML = '';
  $('#s-answer').hidden = false;
  panelTitle(data.chat.title); openPanel();
  closeWide(); $('#s-work')?.classList.remove('list-open');
  for (const t of data.turns) {
    const turn = el('div', 'answer-turn');
    const asked = el('p', 'answer-asked'); asked.textContent = t.question;
    const slot = el('div', 'answer-slot');
    turn.append(asked, slot); mount.appendChild(turn);
    if (t.withheld || t.answer?.state === 'withheld') { const p = el('p', 'quiet'); p.textContent = t.answer?.note ?? 'No longer shown.'; slot.appendChild(p); }
    else { try { renderAsk(slot, t.answer); } catch (e) { const p = el('p', 'quiet'); p.textContent = `This kept answer could not be drawn: ${plainWords(String(e?.message ?? e))}`; slot.appendChild(p); } }
    const when = el('p', 'quiet work-when');
    when.textContent = `As shown on ${fmtDate(t.asked_at, 'when')}. Not asked again.`;
    slot.appendChild(when);
  }
  workChat = data.chat.id; workInto = null;
  lastAsked = data.turns.length ? data.turns[data.turns.length - 1].question : '';
  drawBox();
  markOpen();
  mount.lastElementChild?.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

function markOpen() {
  document.querySelectorAll('#s-work [data-chat]').forEach((b) => {
    if (b.dataset.chat === workChat && !workView) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  });
  document.querySelectorAll('#s-work [data-project]').forEach((b) => {
    if (b.dataset.project === workView) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  });
}

// One chat in the sidebar: its title opens it; the small menu renames, pins, moves or deletes it.
function chatRow(c, projects) {
  const li = el('li', 'work-chat');
  const b = el('button', 'work-open'); b.type = 'button'; b.dataset.chat = c.id; b.textContent = c.title;
  b.title = c.title;
  b.addEventListener('click', () => openChat(c.id));
  const more = el('button', 'work-more'); more.type = 'button'; more.textContent = '···';
  more.setAttribute('aria-label', `More for ${c.title}`); more.setAttribute('aria-haspopup', 'menu');
  more.addEventListener('click', (e) => { e.stopPropagation(); chatMenu(li, c, projects); });
  li.append(b, more);
  return li;
}

async function workSet(id, args) {
  const { data, error } = await sb.rpc('work_set', Object.assign({ p_chat: id }, args));
  if (error || !data?.ok) { workSaid(error?.message ?? data?.note ?? 'Not changed, and no reason was given.'); return false; }
  return true;
}

function closeMenus() { document.querySelectorAll('#s-work .work-menu').forEach((m) => m.remove()); }

function chatMenu(li, c, projects) {
  const open = li.querySelector('.work-menu');
  closeMenus();
  if (open) return;
  const m = el('div', 'work-menu'); m.setAttribute('role', 'menu');
  const item = (label, fn) => {
    const i = el('button', 'work-item'); i.type = 'button'; i.setAttribute('role', 'menuitem'); i.textContent = label;
    i.addEventListener('click', async (e) => { e.stopPropagation(); closeMenus(); await fn(); });
    m.appendChild(i);
  };
  item('Rename', () => renameRow(li, c));
  item(c.pinned_at ? 'Unpin' : 'Pin', async () => { if (await workSet(c.id, { p_pinned: !c.pinned_at })) loadWork(); });
  for (const p of projects.filter((x) => x.id !== c.project_id)) {
    item(`Move to ${p.name}`, () => moveChat(c.id, p.id));
  }
  if (c.project_id) item('Take Out of the Project', () => moveChat(c.id, null));
  item('Delete', async () => {
    if (!window.confirm(`Delete "${c.title}"? It leaves your chats and is kept in the archive.`)) return;
    const { data, error } = await sb.rpc('work_discard', { p_chat: c.id });
    if (error || !data?.ok) { workSaid(error?.message ?? data?.note ?? 'Not deleted, and no reason was given.'); return; }
    if (workChat === c.id) newChat(null);
    loadWork();
  });
  li.appendChild(m);
  m.querySelector('button')?.focus();
}

async function moveChat(id, project) {
  const { data, error } = await sb.rpc('work_move', { p_chat: id, p_project: project });
  if (error || !data?.ok) { workSaid(error?.message ?? data?.note ?? 'Not moved, and no reason was given.'); return; }
  loadWork();
}

// Rename in place: the title becomes a field; Enter keeps the new name, Escape keeps the old one.
function renameRow(li, c) {
  const b = li.querySelector('.work-open'); if (!b) return;
  const f = el('input', 'work-rename'); f.type = 'text'; f.value = c.title; f.maxLength = 120;
  f.setAttribute('aria-label', 'New name for this chat');
  b.replaceWith(f); f.focus(); f.select();
  let done = false;
  const finish = async (keep) => {
    if (done) return; done = true;
    const t = f.value.trim();
    if (keep && t && t !== c.title) { if (await workSet(c.id, { p_title: t })) { loadWork(); return; } }
    f.replaceWith(b);
  };
  f.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    if (e.key === 'Escape') { e.preventDefault(); finish(false); }
  });
  f.addEventListener('blur', () => finish(true));
}

// Which day group a chat falls in, from when it last moved, counted in HER time zone.
function dayGroup(iso, now) {
  const z = zone();
  const key = (d) => { try { return d.toLocaleDateString('en-CA', { timeZone: z }); } catch (_) { return d.toISOString().slice(0, 10); } };
  const d = new Date(iso);
  const diff = Math.round((Date.parse(key(now)) - Date.parse(key(d))) / 86400000);
  if (diff <= 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff <= 7) return 'Previous 7 Days';
  if (diff <= 30) return 'Previous 30 Days';
  return fmtDate(d, 'monthLong', key(d).slice(0, 7));
}

function chatGroup(host, label, chats, projects) {
  if (!chats.length) return;
  const h = el('h3'); h.textContent = label;
  const ul = el('ul', 'work-chats');
  for (const c of chats) ul.appendChild(chatRow(c, projects));
  host.append(h, ul);
}

function openProject(id) {
  workView = id;
  const p = workRead?.projects.find((x) => x.id === id);
  const v = $('#work-project-view');
  if (!p) { workView = null; v.hidden = true; markOpen(); return; } v.hidden = false; v.innerHTML = '';
  const h = el('h2'); h.textContent = p.name;
  const go = el('button', 'go'); go.type = 'button'; go.textContent = `New Chat in ${p.name}`;
  go.addEventListener('click', () => newChat(id));
  const ul = el('ul', 'work-chats');
  const mine = workRead.chats.filter((c) => c.project_id === id);
  for (const c of mine) ul.appendChild(chatRow(c, workRead.projects));
  if (!mine.length) { const e = el('li', 'quiet'); e.textContent = 'No chats here yet. Start one, or move a chat here from Recents.'; ul.appendChild(e); }
  v.append(h, go, ul);
  markOpen();
}

async function loadWork() {
  const q = workQ;
  const { data, error } = await sb.rpc('work_list', q ? { p_q: q } : {});
  if (q !== workQ) return;   // she typed again while this was on its way; the newer reading wins
  if (error) { workSaid(`Your chats could not be read: ${error.message}`); return; }
  if (!data?.ok) { workSaid(data?.note ?? 'Your chats could not be read, and no reason was given.'); return; }
  workSaid('');
  if (!q) workRead = data;
  const projects = data.projects;
  const pl = $('#work-projects'); pl.innerHTML = '';
  for (const p of projects) {
    const li = el('li');
    const b = el('button', 'work-open'); b.type = 'button'; b.dataset.project = p.id;
    const n = (workRead?.chats ?? data.chats).filter((c) => c.project_id === p.id).length;
    b.textContent = p.name;
    const k = el('span', 'quiet work-count'); k.textContent = String(n);
    b.appendChild(k);
    b.addEventListener('click', () => openProject(p.id));
    li.appendChild(b); pl.appendChild(li);
  }
  if (!projects.length) { const e = el('li', 'quiet'); e.textContent = 'None yet.'; pl.appendChild(e); }
  const pin = $('#work-pinned'), rl = $('#work-recents');
  pin.innerHTML = ''; rl.innerHTML = '';
  if (q) {
    // A search shows every chat it found, in projects or not, and says what it looked through.
    chatGroup(rl, 'Found', data.chats, projects);
    const note = el('p', 'quiet work-searched');
    note.textContent = data.chats.length
      ? 'Searched your chat names and your own questions. Answers are not searched.'
      : `No chat name or question of yours contains "${q}". Answers are not searched.`;
    rl.appendChild(note);
  } else {
    chatGroup(pin, 'Pinned', data.chats.filter((c) => c.pinned_at), projects);
    const loose = data.chats.filter((c) => !c.project_id && !c.pinned_at);
    const now = new Date(), groups = new Map();
    for (const c of loose) {
      const g = dayGroup(c.updated_at, now);
      if (!groups.has(g)) groups.set(g, []);
      groups.get(g).push(c);
    }
    for (const [label, chats] of groups) chatGroup(rl, label, chats, projects);
    if (!data.chats.length) { const e = el('p', 'quiet'); e.textContent = 'Nothing asked yet. Anything you ask, on any tab, is kept here.'; rl.appendChild(e); }
  }
  if (workView && !q) openProject(workView); else markOpen();
}

(function wireWork() {
  initWorkTab({ sb, el, $, fmtDate, plainWords, openEmail: openFromAnswer, openOrder, ask: (q) => ask(q) });
  // The order's details and the greeting live in the one panel, above the conversation; shown only on Work (skin.css).
  const ans = $('#s-answer');
  if (ans && !$('#work-order-top')) {
    const top = el('div', 'work-order-top'); top.id = 'work-order-top'; top.hidden = true;
    const hi = el('div', 'work-hello-host'); hi.id = 'work-hello'; hi.hidden = true;
    ans.before(hi, top);
  }
  document.querySelectorAll('#s-work [data-wpage]').forEach((b) => b.addEventListener('click', () => workPage(b.dataset.wpage)));
  $('#work-nav-search')?.addEventListener('click', () => {
    const f = $('#work-search'), b = $('#work-nav-search');
    f.hidden = !f.hidden; b.setAttribute('aria-expanded', String(!f.hidden));
    if (!f.hidden) f.focus(); else if (workQ) { f.value = ''; workQ = ''; loadWork(); }
  });
  $('#work-new')?.addEventListener('click', () => newChat(null));
  $('#work-project-new')?.addEventListener('click', async () => {
    const name = (window.prompt('Name the project') ?? '').trim();
    if (!name) return;
    const { data, error } = await sb.rpc('work_project_new', { p_name: name });
    if (error || !data?.ok) { workSaid(error?.message ?? data?.note ?? 'Not created, and no reason was given.'); return; }
    await loadWork();
    openProject(data.project_id);
  });
  let wait = null;
  $('#work-search')?.addEventListener('input', (e) => {
    clearTimeout(wait);
    wait = setTimeout(() => { workQ = e.target.value.trim(); loadWork(); }, 250);
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.work-menu')) closeMenus(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenus(); });
})();

// ── boot ────────────────────────────────────────────────────────────────────

// TODAY IN THE HEADER (seat chat-layout, 2026-10-06, Alex's ruling that day). The date, time and
// time zone come from this computer, or from a zone she picks here, kept in this browser. The
// same zone travels with every question (ask), so the Tool and the header agree on today.
// The zone itself (this computer's, or the one she picked, kept under TZ_KEY) now lives in fill/dates.js with the one
// date formatter, so every date on screen and the header agree (seat calendar-contacts, 2026-10-22).
function drawClock() {
  const when = $('#clock-when'), zbtn = $('#clock-zone');
  if (!when || !zbtn) return;
  const z = zone(), now = new Date();
  try {
    const day = fmtDate(now, 'long');
    const time = fmtDate(now, 'timeZone');
    when.textContent = `${day}, ${time}`;
  } catch (_) { when.textContent = now.toString(); }
  zbtn.textContent = z.split('_').join(' ') + (z === ownZone() ? '' : ' (your setting)');
}
(function wireClock() {
  const zbtn = $('#clock-zone'), pick = $('#clock-pick');
  if (!zbtn || !pick) return;
  zbtn.addEventListener('click', () => {
    if (!pick.hidden) { pick.hidden = true; return; }
    pick.innerHTML = '';
    let set = null; try { set = localStorage.getItem(TZ_KEY); } catch (_) { /* none */ }
    const own = el('option'); own.value = ''; own.textContent = `This computer's (${ownZone().split('_').join(' ')})`;
    pick.appendChild(own);
    let zones = []; try { zones = Intl.supportedValuesOf('timeZone'); } catch (_) { zones = [ownZone()]; }
    for (const z of zones) {
      const o = el('option'); o.value = z; o.textContent = z.split('_').join(' ');
      if (z === set) o.selected = true;
      pick.appendChild(o);
    }
    pick.hidden = false; pick.focus();
  });
  pick.addEventListener('change', () => {
    try { if (pick.value) localStorage.setItem(TZ_KEY, pick.value); else localStorage.removeItem(TZ_KEY); } catch (_) { /* kept for this page only */ }
    pick.hidden = true; drawClock();
  });
  drawClock();
  setInterval(drawClock, 20000);
})();

// THE TOOL'S HEALTH IN THE HEADER (seat tool-health, 2026-10-13; Alex that day, decision 1003): a gauge on the
// tool surface that shows everything is okay. One word: Healthy, Being fixed, Needs you. Tap it for one line per
// area and what the Tool fixed on its own. Read from public.tool_health(), the one health reading; the studio's
// alerts read the same function, so the gauge and the alert cannot disagree. A problem nobody has picked up yet
// still says Being fixed here: the studio's on-call reads it within the half hour (design D3, tool-health report).
// Not signed in: hidden, the sign-in page speaks. Reading failed: says so, never shows Healthy.
(function wireHealth() {
  const clock = $('#clock');
  if (!clock) return;
  const wrap = el('div', 'health'); wrap.id = 'health'; wrap.hidden = true;
  const btn = el('button', 's-badge health-btn'); btn.type = 'button'; btn.setAttribute('aria-expanded', 'false');
  const badge = el('span', 'badge b-grey'); badge.textContent = 'Checking';
  btn.appendChild(badge);
  const panel = el('div', 'health-panel'); panel.hidden = true;
  panel.setAttribute('role', 'region'); panel.setAttribute('aria-label', 'How the Tool is doing');
  wrap.append(btn, panel);
  clock.after(wrap);
  const TONE = { healthy: 'b-green', fixing: 'b-blue', needs_you: 'b-orange' };
  const AREA_TONE = { ok: 'b-green', fixing: 'b-blue', red: 'b-blue', needs_you: 'b-orange' };
  const AREA_WORD = { ok: 'OK', fixing: 'Being Fixed', red: 'Being Fixed', needs_you: 'Needs You' };
  const close = () => { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
  btn.addEventListener('click', () => { panel.hidden = !panel.hidden; btn.setAttribute('aria-expanded', String(!panel.hidden)); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { close(); btn.focus(); } });
  document.addEventListener('click', (e) => { if (!panel.hidden && !wrap.contains(e.target)) close(); });
  const at = (ts) => fmtDate(ts, 'time');
  async function readHealth() {
    let data = null, error = null;
    try { ({ data, error } = await sb.rpc('tool_health')); } catch (e) { error = e; }
    if (!error && data && data.ok === false) { wrap.hidden = true; close(); return; }
    wrap.hidden = false;
    panel.innerHTML = '';
    if (error || !data) {
      badge.className = 'badge b-grey'; badge.textContent = 'Not Checked'; wrap.dataset.state = '';
      btn.title = 'How the Tool is doing: not checked';
      const p = el('p', 'health-head');
      p.textContent = 'The Tool could not read its own health just now. It will try again in a few minutes.';
      panel.appendChild(p);
      return;
    }
    badge.className = 'badge ' + (TONE[data.overall] || 'b-grey');
    badge.textContent = data.word; wrap.dataset.state = String(data.overall || '');   // the cleaned-up header shows this word only when it is Needs you (skin.css, decision 1172.1)
    btn.title = 'How the Tool is doing: ' + data.word;
    const head = el('p', 'health-head');
    head.textContent = data.overall === 'healthy' ? 'Everything is working.'
      : data.overall === 'needs_you' ? 'One thing needs a person. The rest is being looked after.'
      : 'Something is not right yet, and it is being fixed. Nothing for you to do.';
    panel.appendChild(head);
    const ul = el('ul', 'health-areas');
    for (const a of data.areas || []) {
      const li = el('li', 'health-area');
      const b = el('span', 'badge ' + (AREA_TONE[a.state] || 'b-grey'));
      b.textContent = AREA_WORD[a.state] || 'Not Checked';
      const name = el('b'); name.textContent = a.name;
      const say = el('span', 'health-say'); say.textContent = a.say;
      li.append(b, name, say);
      ul.appendChild(li);
    }
    panel.appendChild(ul);
    const fixed = data.repairs || [];
    if (fixed.length) {
      const h = el('p', 'health-sub'); h.textContent = 'Fixed on Its Own in the Last Day';
      const ul2 = el('ul', 'health-fixed');
      for (const r of fixed.slice(0, 5)) { const li = el('li'); li.textContent = r.what + (r.at ? ', ' + at(r.at) : ''); ul2.appendChild(li); }
      panel.append(h, ul2);
    }
    if (data.checked_at) { const t = el('p', 'health-when'); t.textContent = 'Last checked ' + at(data.checked_at) + '.'; panel.appendChild(t); }
  }
  readHealth();
  setInterval(readHealth, 5 * 60 * 1000);
})();

// THE AI BALANCE IN THE HEADER (seat model-costs, 2026-10-22). Owner only: lens-ask answers {costs:true} for the owner
// and refuses anyone else, and then nothing is drawn. Quiet: grey; amber when a top-up is near; red only when reading
// has stopped at zero. Tapping it asks the conversation what the Tool has cost this month and for what. No billing page.
(function wireCosts() {
  const after = $('#health') || $('#clock');
  if (!after) return;
  const wrap = el('div', 'ai-bal'); wrap.hidden = true;
  const btn = el('button', 's-badge ai-bal-btn'); btn.type = 'button';
  const badge = el('span', 'badge b-grey');
  const long = el('span', 'ai-long'); const short = el('span', 'ai-short');
  badge.append(long, short); btn.appendChild(badge); wrap.appendChild(btn);
  after.after(wrap);
  // ONE ROUNDING FOR CREDIT (seat day-one-fixes 2026-11-14, decision 1172 (5), morning-audit-2 fix 5): dollars and cents, as
  // Getting Started and Settings show it (ready.js usd2). SUPERSEDED: whole dollars above $10 here, cents there.
  const money = (n) => { const x = Number(n); return Number.isFinite(x) ? '$' + x.toFixed(2) : 'not read'; };
  // ONE CHAT FOR THE CREDIT BADGE (seat fix-four-bugs, go#4, 2026-12-12). SUPERSEDED: each press asked into whatever was open, so
  // with nothing open every press made a new chat titled the same, five in Work by 11-30. Now a press opens the chat the badge
  // already has (found by its subject, tool:costs; before it has one, the latest chat still titled with the old question) and asks
  // again inside it, so the figures are today's and the chat is one. work_keep's own find-or-make by subject keeps it one.
  // Old same-titled chats are left where they are; nothing is deleted.
  const COSTS_Q = 'What has the Tool cost this month, and for what?';
  const COSTS = { chat: null, about: 'tool:costs', title: 'What the Tool Has Cost', continues: true };
  btn.addEventListener('click', async () => {
    if (asking) return;
    // read on every press (one call), so a chat she deleted since is never asked into; no catch on the rpc object (it has none)
    let chats = [];
    try { const { data } = await sb.rpc('work_list'); chats = (data && data.ok && data.chats) || []; } catch (_) { chats = []; }
    const mine = chats.find((c) => c.about === COSTS.about)
      || chats.filter((c) => !c.about && String(c.title || '').startsWith('What has the Tool cost this month'))
        .sort((a, b) => String(b.updated_at || '').localeCompare(String(a.updated_at || '')))[0];
    COSTS.chat = mine ? mine.id : null;
    if (COSTS.chat) await openChat(COSTS.chat); else newChat(null);
    ask(COSTS_Q, null, COSTS);
  });
  async function read() {
    const r = await askBody({ costs: true });
    if (!r || r.ok !== true || !r.costs) { wrap.hidden = true; return; }
    const v = r.costs, b = v.balance || {};
    let tone = 'b-grey';
    if (b.state === 'stopped_at_zero') { long.textContent = 'Credit Used Up: Reading Stopped'; short.textContent = 'Credit $0'; tone = 'b-red'; }
    else if (b.state === 'no_prepaid_account' || b.balance_left_usd === undefined || b.balance_left_usd === null) {
      if (v.this_month_usd === undefined || v.this_month_usd === null || !Number.isFinite(Number(v.this_month_usd))) { wrap.hidden = true; return; }   // nothing to say is said by nothing, never $NaN (seat day-one-fixes)
      long.textContent = 'AI ' + money(v.this_month_usd) + ' this month'; short.textContent = 'AI ' + money(v.this_month_usd);
    } else {
      long.textContent = 'Credit ' + money(b.balance_left_usd); short.textContent = 'Credit ' + money(b.balance_left_usd);   /* ONE WORD: Credit (decision 1172.4). SUPERSEDED 2026-11-13: AI balance $N left */
      if (b.state === 'low' || b.state === 'answers_within_margin') tone = 'b-orange';
    }
    // THE COST DIAL'S WARNINGS (seat cost-dial, 2026-10-27, decision 1024 item 3): near (80 percent) or at the owner's
    // monthly AI limit, the badge says so in words, the attention list carries it, and the conversation says it once.
    // The limit is enforced in the brain's gate (studio-core ai_gate), never here.
    const L = v.limit || {};
    if (L.state === 'near') { long.textContent = 'AI Limit ' + L.percent + '% Used'; short.textContent = 'AI ' + L.percent + '%'; if (tone === 'b-grey') tone = 'b-orange'; }
    else if (L.state === 'reached' || L.state === 'stopped') { long.textContent = 'AI Limit Reached: New Items Wait'; short.textContent = 'AI Limit'; tone = 'b-red'; }
    limitWarn(L);
    badge.className = 'badge ' + tone;
    btn.title = 'What the Tool has cost: ' + money(v.this_month_usd) + ' this month'
      + (v.projected_month_usd !== null && v.projected_month_usd !== undefined ? ', about ' + money(v.projected_month_usd) + ' for the whole month' : '')
      + '. Tap to ask what for.';
    wrap.hidden = false;
  }
  read();
  setInterval(read, 10 * 60 * 1000);
})();

// The owner's AI limit, near or reached (seat cost-dial): one item in the attention list while it holds, and one line
// in the conversation, said once per month and level (remembered in this browser; if it cannot be, it is said again,
// which is the safe side). The words are the brain's (ai_limit_state), so the tab, the box and this line agree.
let limitItem = null;
function limitWarn(L) {
  const level = L.state === 'near' ? 'near' : (L.state === 'reached' || L.state === 'stopped') ? 'limit' : null;
  const was = limitItem;
  limitItem = level ? { kind: 'ai_limit', title: level === 'near' ? 'Your AI Limit Is Close' : 'Your AI Limit Is Reached',
    detail: String(L.say || ''), fix: 'Open the AI Tab' } : null;
  if ((was ? was.detail : '') !== (limitItem ? limitItem.detail : '') && shape) fillAttention();
  if (!level) return;
  const key = 'tool.ai-limit-said.' + String(L.month || '') + '.' + level;
  try { if (localStorage.getItem(key)) return; } catch (_) { /* said again next time */ }
  const log = $('#dock-turns'); if (!log) return;
  const turn = el('div', 'turn said news');
  const box = el('div', 'news-item');
  const t = el('b'); t.textContent = limitItem.title;
  const p = el('p'); p.textContent = limitItem.detail;
  const go = el('button', 'go ghost'); go.type = 'button'; go.textContent = 'Open the AI Tab';
  go.addEventListener('click', () => { userMoved = true; goTab('ai'); });
  box.append(t, p, go); turn.appendChild(box); log.appendChild(turn);
  if (level === 'limit') openPanel();
  try { localStorage.setItem(key, '1'); } catch (_) { /* nothing to keep */ }
}

drawTreeFrame();                 // the frame first, instantly, with space reserved
stageTypes();
drawTabs();
initMail({
  sb, url: SUPABASE_URL, key: PUBLISHABLE_KEY, el,
  mailboxes: () => mailboxes, mbxError: () => mbxError,
  viewer: () => shape?.viewer ?? null, readingState: () => readingState,
  mailboxLine, openConnect,
  // Seat answer, 2026-10-07: the answer conversation on the Mail tab draws and keeps its turns
  // with the same two functions as the Ask bar, so there is one way an answer looks and is kept.
  renderAsk, keepTurn, zone,
  // seat mail-views: Draft a reminder on Worth your attention asks here, so the draft lands in the one conversation, never sent.
  ask: (q) => ask(q),
  scopeChanged: () => drawBox(),
  thought: (email) => thoughtOnEmail(email),   // Add a thought on an open email (seat thoughtgram)
  startThought: (o) => openComposer(o),   // Reply in the Thinkroom, from a thought left for her in Worth your attention (seat thinkrooms-a)
  openOrder: (o) => { userMoved = true; goTab('work'); openOrder(o); },   // Open in Work, on an email opened as an order (seat work-tab)
});
// THINKROOMS (seat thinkrooms-a, 2026-10-29; first seat thoughtgram, 2026-10-25): what fill/thoughts.js needs from this page.
initThoughts({ sb, el, $, openPanel, askBody, startThought, foundCard, findCtx, url: SUPABASE_URL, key: PUBLISHABLE_KEY,
  goThoughts: (id) => { userMoved = true; goto('s-thoughts', id); },
  openEmail: (src, id) => { userMoved = true; goto('s-lens', 'email'); openEmail(src, id); } });   // seat thinkrooms-b: a thought about an email opens it
// THE ONE BOX (seat one-box, 2026-10-08): what it needs from this page, and nothing it does itself.
initBox({
  el, ask, hear: hearSpoken,
  // seat watches 2026-10-23: "tell me when ...", "what are you watching", "stop watching ..." are kept as watches, not asked.
  watch: (t) => watchFromBox(t),
  // seat thoughtgram: "note for the brain: ..." opens the thought card; a thought left in thought mode is read back there.
  thought: (t, e) => thoughtFromBox(t, e), keepThought: (t, o) => keepThought(t, o),   // seat thinkrooms-a: openThinkrooms below; seat thinkrooms-b: e, the open email
  // seat thinkrooms-b: the Thinkrooms she is in that hold a thought about the open email (the brain decides which).
  roomsOnEmail: async (e) => { const { data, error } = await sb.rpc('thoughts_on_email', { p_source: e.source || null, p_source_id: e.source_id }); if (error) throw error; return data; },
  // seat thinkrooms-a: Add a thought (the + menu) and every other way in open the Thinkrooms tab with the composer, never a card here.
  openThinkrooms: (o) => openComposer(o),
  // seat add-files: whether a question is on its way (a question sent now would be dropped), and the one connect flow.
  busy: () => asking,
  connect: () => { userMoved = true; openConnect(); },
  // seat refusal-wire, 2026-10-08: who is viewing, and the owner's refused-attempts reader (the brain refuses anyone else).
  viewer: () => shape?.viewer ?? null,
  refusalWatch: async () => {
    const { data, error } = await sb.rpc('refusal_watch', { p_tz: Intl.DateTimeFormat().resolvedOptions().timeZone });
    if (error) throw error;
    return data;
  },
  onMail: () => onMail,
  mailScope, mailHints, findMail, clearFind, doFromBox, askFromMailBar,
  showMail: () => { userMoved = true; if (!onMail) goto('s-lens', 'email'); },
  mailboxAddresses: () => [...mailboxes.values()].map((m) => m.address),
  readingMailboxKeys: () => [...mailboxes.values()].filter((m) => m.state === 'reading').map((m) => m.source_key),
  // While the panel shows a conversation, the top box continues it; New in the panel starts a fresh one.
  continuing: () => panelOpen() && !!$('#answer-in').children.length,
});

// Once a person has chosen a screen, a late-arriving reading must not move them
// off it. Declared before the first read is issued, below.
let userMoved = false;
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-goto]");
  if (b) {
    userMoved = true;
    goto(b.dataset.goto);
    // Arriving at the summary after changing what is read must not show the reading
    // from before the change.
    if (b.dataset.goto === "s-summary") refreshBrain();
    // The two now sit on one tab, so this button moves down to the list (seat tool-tabs).
    if (b.dataset.goto === 's-summary' && b.closest('#s-connect')) $('#s-summary').scrollIntoView();
  }
});

// Nothing opens the log on load. A paragraph here pushed the bar underneath an
// explanation, which is what made it read as chrome rather than as a control.

readBrain();                     // then the live reading lands into the frame

// Landing back from a provider. The round trip now ends where it started, rather
// than on a page telling the person to close the window and find their own way
// back. Each outcome says which one it was; none of them is silent.
(async () => {
  const q = new URLSearchParams(location.search);
  const done = q.get("connected");
  const declined = q.get("connect_declined");
  const failed = q.get("connect_error");
  if (!done && !declined && !failed) return;
  landedBack = done && done.startsWith('google:') ? 'google' : 'brain';   // routeOnState takes her there, or back to Getting started (seat setup-one-path)
  // Clear the marker so a reload does not repeat the message as though it just happened.
  history.replaceState({}, "", location.pathname);

  if (declined) {
    const why = q.get("reason");
    return say(`That sign-in was declined${why ? ` (${why})` : ""}. Nothing changed, and nothing was stored.`);
  }
  if (failed) {
    return say(`The connection did not complete: ${failed}. Nothing was stored.`);
  }

  // The per-person Google sign-in (seat calendar-contacts): no drive picker, nothing to adopt. Its card says what
  // Google allowed; nothing is read from it until the calendar and contacts readers are switched on.
  if (done.startsWith("google:")) {
    return say(`Your Google sign-in is saved for ${done.replace(/^google:/, "")}. Systems shows what Google `
      + `allowed. Nothing from your calendar or address book has been read yet.`);
  }

  // A source key is not a sentence. Say it the way the person would.
  const isMail   = done.startsWith("gmail:");
  const isSystem = done.startsWith("qbo:");
  const named  = done.replace(/^gmail:/, "").replace(/^drive:oauth:/, "");
  say(isSystem
    ? `QuickBooks is connected. The permission is stored in your own workspace, and that `
      + `is all that changed: nothing has been read or copied yet, and nothing is ever written back. `
      + `Its line under Systems says how it is read from here.`
    : isMail
    ? `${named} is connected. The permission is stored in your own workspace.`
    : `Google Drive is connected for ${named}. The permission is stored in your own `
      + `workspace - and that is all it is. No drive was added to the list and no read `
      + `was started by this. Each drive says on its own line where it stands.`);

  // FINISH THE ACT THE PERSON JUST PERFORMED. Holding a mailbox's key and being
  // allowed to read it here stay two different facts, and the standing offer below
  // still exists for anything found lying in that state. But making someone hunt
  // for a button immediately after they signed in as this exact mailbox, in this
  // session, by their own deliberate act, is not a safeguard - it is an unfinished
  // sentence. The thing this guards against is a SILENT SWEEP over sources nobody
  // asked about; this is the one source they just asked about, named in the return.
  // A system source is firm property and deliberately belongs to no single identity -
  // source_begin sets its owner to null. Adopting it would hand the company's books to
  // whoever happened to click connect, as a silent side effect of a success message.
  // There is also no second gate to walk to: nothing is chosen, and nothing is read
  // until a question is asked.
  if (isSystem) return;

  try {
    const { data, error } = await sb.rpc("source_adopt", { p_source_key: done });
    if (error) throw error;
    if (data?.ok) {
      say(data.changed
        ? (isMail
            ? `It is now yours to read. Open it from the Email group above.`
            : `It is now yours to read.`)
        : `It was already yours to read.`);
    } else {
      say(`It is connected, but not yet readable by you: `
        + `${data?.note ?? data?.reason ?? "the reason was not given"}`);
    }
  } catch (e) {
    say(`It is connected, but making it readable by you did not complete: ${plainWords(String(e?.message ?? e))}`);
  }
  fillAdoptable();

  // A drive consent is step one of two, and until now there was no step two - which
  // is exactly why signing in read as nothing having happened. Go to the choosing.
  if (!isMail) await stageDrivePicker(done);
})();
// An old #sources link still lands somewhere true: there is one lens now. Routed
// immediately rather than waiting for the read, because it is already a decision.
if (location.hash === "#sources") { userMoved = true; goto("s-summary"); }
// A LINK TO A PART OF A TAB (#security/audit), opened while the Tool is already open: the tab, then the sub-tab
// (seat people-and-access, decision 1029). The shared row (fill/subtabs.js) picks the sub-tab from the link.
window.addEventListener("hashchange", () => {
  const [t, sub] = location.hash.slice(1).split("?")[0].split("/");
  if (!sub || !TABS.some((x) => x.key === t)) return;
  userMoved = true;
  if (document.body.dataset.tab !== t) goTab(t); else followHash();
});
// The archived /mail/ page sends its visitors here as #mail, with the mailbox they asked for.
if (location.hash.startsWith('#mail')) {
  userMoved = true;
  const asked = new URLSearchParams(location.hash.split('?')[1] || '').get('mailbox');
  if (asked) chooseMailbox(asked);
  goto('s-lens', 'email');
}

/* ================= the doorbell ================= */
/* A source going live, falling behind, or a read landing is the same class of
   change as new mail, so this lens takes the same bell. The re-ask goes through
   brain_shape() - the one gated reading - and a group the person has opened is
   redrawn from the new reading rather than snapped shut. */
// WHAT SHE OPENED STAYS OPEN (seat conversation-panel, round 2; Alex 2026-10-12: on Systems a row "shows me
// briefly, and then it disappears again"; on Drives the older connections "just disappear again quickly"). Since
// the walks write their progress every two minutes, the bell rang constantly and every redraw rebuilt rows shut.
// Now: (1) a reading that draws nothing new draws nothing (readingPrint); (2) at most one redraw every 4 seconds,
// and none while she is typing in a form on the page; (3) every redraw goes through keepOpen, which puts back
// what she had open (folds, opened status sentences, an opened row, scroll), keyed by the row it sits in.
const REDRAW_GAP = 4000;
let lastRedraw = 0;
async function refreshBrain() {
  const wait = REDRAW_GAP - (Date.now() - lastRedraw);
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  const a = document.activeElement;
  if (a && a.matches('input, textarea, select') && a.closest('#main')) { setTimeout(refreshBrain, REDRAW_GAP); return; }
  await keepOpen($('#main'), async () => {
    const drew = await readBrain({ onlyIfChanged: true });
    if (!drew) return;
    document.querySelectorAll('#tree [aria-expanded="true"]').forEach((row) => {
      const key = row.id.replace(/^row-/, "");
      const body = $("#body-" + key);
      if (body && !body.hidden) drawMembers(key, body);
    });
  });
  lastRedraw = Date.now();
}

// One helper for every redraw: note what is open under root, redraw, put it back. A thing is known by the nearest
// row or section around it (data-key, else id) and its place among its kind there, never by its words.
const OPENABLE = 'details, .s-badge, .member';
function openKey(node) {
  const host = node.parentElement?.closest('[data-key], [id]');
  if (!host) return null;
  const kind = node.matches('details') ? 'details' : node.matches('.s-badge') ? '.s-badge' : '.member';
  const same = [...host.querySelectorAll(kind)].filter((n) => n.parentElement?.closest('[data-key], [id]') === host);
  return (host.dataset.key ?? host.id) + '|' + kind + '|' + same.indexOf(node);
}
async function keepOpen(root, redraw) {
  if (!root) return redraw();
  const open = new Set();
  root.querySelectorAll('details[open], .s-badge[aria-expanded="true"], .member[aria-expanded="true"]')
    .forEach((n) => { const k = openKey(n); if (k) open.add(k); });
  const scrolled = [];
  root.querySelectorAll('[id], [data-key], .mailx-side, .mailx-list, .mailx-read').forEach((n) => {
    if (n.scrollTop > 0) scrolled.push([n.id || n.dataset.key || n.className, n.scrollTop]);
  });
  const y = window.scrollY;
  await redraw();
  root.querySelectorAll(OPENABLE).forEach((n) => {
    const k = openKey(n);
    if (!k || !open.has(k)) return;
    if (n.matches('details')) n.open = true;
    else if (n.getAttribute('aria-expanded') !== 'true') n.click();
  });
  for (const [k, top] of scrolled) {
    const n = root.querySelector('#' + CSS.escape(k)) ?? root.querySelector(`[data-key="${CSS.escape(k)}"]`)
      ?? root.getElementsByClassName(String(k).split(' ')[0])[0];
    if (n) n.scrollTop = top;
  }
  window.scrollTo({ top: y });
}

sb.auth.getSession().then(({ data }) => {
  const jwt = data?.session?.access_token;
  if (jwt) onBrainChange(sb, jwt, refreshBrain, { label: "brain" });
});
// A session that ends mid-use (expired and not renewed, or signed out in another tab) shows the one
// signed-out line, never a raw error (seat front-door).
function showSignedOut() { if (readingState !== "signedout") renderState("signedout"); }
sb.auth.onAuthStateChange((event, session) => {
  signedIn = !!session;
  if (event === "SIGNED_OUT") showSignedOut();
});
