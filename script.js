// ── CATEGORY COLORS ──
const CAT_COLORS = {
  Competition: '#c84b2f',
  Audition:    '#9b59b6',
  Workshop:    '#2980b9',
  Cultural:    '#e8a020',
  Sports:      '#27ae60',
  Academic:    '#16a085',
  Other:       '#7f8c8d'
};

// ── STATE ──
let events       = [];
let currentView  = 'list';
let activeFilter = 'All';
let calYear, calMonth;

const today = new Date();
today.setHours(0, 0, 0, 0);

// localStorage key
const STORAGE_KEY = 'campusboard_events_v1';

// ── STORAGE HELPERS ──
function loadEvents() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) events = JSON.parse(raw);
  } catch (e) {
    events = [];
  }
  if (!events || events.length === 0) {
    events = getDefaultEvents();
    saveEvents();
  }
}

function saveEvents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  } catch (e) {
    console.error('Could not save events:', e);
  }
}

// ── DEFAULT SAMPLE EVENTS ──
function getDefaultEvents() {
  const base = new Date();
  const y = base.getFullYear();
  const m = base.getMonth();
  const dd = base.getDate();

  function d(dayOffset, hr = 10) {
    const dt = new Date(y, m, dd + dayOffset, hr);
    return dt.toISOString().slice(0, 16);
  }

  return [
    {
      id: 'e1',
      title: 'Annual Photography Contest',
      category: 'Competition',
      date: d(1, 10),
      venue: 'Main Auditorium Foyer',
      organizer: 'Photography Club',
      desc: 'Submit your best photographs in four categories: Portrait, Nature, Abstract, and Street. Open to all students. Prizes worth ₹25,000 to be won! All entries will be displayed at the college gallery.',
      howToApply: 'Submit your entries (max 3 photos per category) via the club portal. Entry fee: ₹50 per submission. Prints must be A4 size or larger.',
      deadline: d(0, 18),
      link: ''
    },
    {
      id: 'e2',
      title: 'Dance Auditions – Spandan 2025',
      category: 'Audition',
      date: d(2, 14),
      venue: 'Dance Studio, Block C',
      organizer: 'Cultural Committee',
      desc: 'We are looking for talented dancers for our annual cultural fest Spandan! Styles welcomed: Classical, Western, Folk, and Fusion. Come solo or in groups of up to 8 members.',
      howToApply: 'Register online before the deadline. Bring your music on a USB drive. Each audition slot is 5 minutes. Comfortable clothes recommended.',
      deadline: d(1, 20),
      link: ''
    },
    {
      id: 'e3',
      title: 'Machine Learning Workshop',
      category: 'Workshop',
      date: d(3, 9),
      venue: 'CS Lab 2, Tech Block',
      organizer: 'CS Department',
      desc: 'Hands-on workshop covering ML fundamentals, scikit-learn, and basic neural networks with PyTorch. Two sessions across the day with a lunch break. Certificate of participation will be issued.',
      howToApply: 'Seats limited to 40 participants. Fill the Google Form linked on the CS dept notice board. Bring your laptop with Python 3.10+ installed.',
      deadline: d(2, 23),
      link: ''
    },
    {
      id: 'e4',
      title: 'Inter-College Debate',
      category: 'Competition',
      date: d(4, 11),
      venue: 'Seminar Hall 1',
      organizer: 'Literary Society',
      desc: 'Motion: "AI will render traditional education obsolete." Teams of 2 students. Prelims → Semis → Finals all in one day. Guest judges from industry and academia. Cash prizes for top 3 teams.',
      howToApply: 'Email your team name and member roll numbers to literary@campus.edu. First come, first served (max 20 teams). Subject line: Debate Team Registration.',
      deadline: d(3, 18),
      link: ''
    },
    {
      id: 'e5',
      title: 'Football Trials – College Team',
      category: 'Sports',
      date: d(5, 7),
      venue: 'Main Grounds',
      organizer: 'Sports Council',
      desc: 'Selection trials for the college football team for the inter-university tournament. All positions are open. Goalkeepers especially needed. Selected players will represent the college in the regional championship.',
      howToApply: 'Walk-in. Report to the ground by 7:00 AM with your college ID card. Bring your own boots and sports kit. Trials last approximately 3 hours.',
      deadline: null,
      link: ''
    },
    {
      id: 'e6',
      title: "Freshers' Night Cultural Show",
      category: 'Cultural',
      date: d(6, 18),
      venue: 'Open Air Theatre',
      organizer: 'Student Council',
      desc: "The grand welcome night for the new batch! Enjoy live music, dance performances, stand-up comedy, and a fashion show by senior students. Freshers are the guests of honour. Food stalls will be set up around the OAT.",
      howToApply: 'Free entry for all students with a valid college ID. Seating is limited – arrive by 5:30 PM to get a good spot.',
      deadline: null,
      link: ''
    },
    {
      id: 'e7',
      title: 'Research Paper Presentation',
      category: 'Academic',
      date: d(8, 10),
      venue: 'Conference Hall, Admin Block',
      organizer: 'Research Cell',
      desc: 'Present your research work to a panel of faculty and industry experts. Best papers will be recommended for publication in the college journal and forwarded for national conference submission.',
      howToApply: 'Submit your abstract (500 words max) to researchcell@campus.edu. Full paper required within 3 days if abstract is accepted. Presentation slot: 10 minutes + 5 min Q&A.',
      deadline: d(4, 23),
      link: ''
    }
  ];
}

// ── DATE HELPERS ──
function fmtFull(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  });
}

function fmtTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit', hour12: true
  });
}

function fmtDayHeading(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long'
  });
}

// ── FILTER & SEARCH ──
function getFiltered() {
  const q = (document.getElementById('searchInput')?.value || '').toLowerCase().trim();
  return events
    .filter(e => activeFilter === 'All' || e.category === activeFilter)
    .filter(e => {
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q) ||
        e.organizer.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => new Date(a.date) - new Date(b.date));
}

// ── VIEW SWITCH ──
function switchView(view, btn) {
  currentView = view;
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById('list-view').style.display     = view === 'list'     ? '' : 'none';
  document.getElementById('calendar-view').style.display = view === 'calendar' ? '' : 'none';
  render();
}

// ── CATEGORY FILTER ──
function setFilter(cat, btn) {
  activeFilter = cat;
  document.querySelectorAll('.cat-filter').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  render();
}

// ── MAIN RENDER ──
function render() {
  if (currentView === 'list') renderList();
  else renderCalendar();
}

// ── LIST RENDER ──
function renderList() {
  const filtered = getFiltered();
  const container = document.getElementById('list-view');

  if (filtered.length === 0) {
    container.innerHTML = '<div class="empty-state">No events match your search.</div>';
    return;
  }

  // Group by date
  const groups = {};
  filtered.forEach(e => {
    const dk = new Date(e.date).toDateString();
    if (!groups[dk]) groups[dk] = [];
    groups[dk].push(e);
  });

  let html = '<div class="list-section">';

  for (const dk of Object.keys(groups)) {
    const dt = new Date(dk);
    const isToday = dt.toDateString() === today.toDateString();

    html += `
      <div class="date-header">
        <span>${fmtDayHeading(dt)}</span>
        ${isToday ? '<span class="today-badge">TODAY</span>' : ''}
      </div>`;

    for (const ev of groups[dk]) {
      const col = CAT_COLORS[ev.category] || CAT_COLORS.Other;
      html += `
        <div class="event-row" onclick="showEvent('${ev.id}')">
          <div class="event-time-col">${fmtTime(ev.date)}</div>
          <div class="event-cat-dot" style="background:${col}"></div>
          <div class="event-main">
            <div class="event-name">${escHtml(ev.title)}</div>
            <div class="event-venue">📍 ${escHtml(ev.venue)} &nbsp;·&nbsp; ${escHtml(ev.organizer)}</div>
            <span class="event-tag" style="background:${col}1a;color:${col}">${ev.category}</span>
            ${ev.deadline
              ? `<div class="event-deadline">⏱ Apply by ${fmtFull(ev.deadline)}</div>`
              : ''}
          </div>
        </div>`;
    }
  }

  html += '</div>';
  container.innerHTML = html;
}

// ── CALENDAR RENDER ──
function renderCalendar() {
  const now = new Date();
  if (calYear  === undefined) calYear  = now.getFullYear();
  if (calMonth === undefined) calMonth = now.getMonth();

  const container  = document.getElementById('calendar-view');
  const firstDay   = new Date(calYear, calMonth, 1);
  const lastDay    = new Date(calYear, calMonth + 1, 0);
  const startDow   = firstDay.getDay();
  const monthLabel = firstDay.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const DAY_NAMES  = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Build events-by-date lookup
  const eventsByDate = {};
  events.forEach(e => {
    if (activeFilter !== 'All' && e.category !== activeFilter) return;
    const dk = new Date(e.date).toDateString();
    if (!eventsByDate[dk]) eventsByDate[dk] = [];
    eventsByDate[dk].push(e);
  });

  let html = `
    <div class="cal-section">
      <div class="cal-month-nav">
        <button class="cal-nav-btn" onclick="calNav(-1)">&#8249;</button>
        <div class="cal-month-label">${monthLabel}</div>
        <button class="cal-nav-btn" onclick="calNav(1)">&#8250;</button>
      </div>
      <div class="cal-grid">
        ${DAY_NAMES.map(d => `<div class="cal-day-hdr">${d}</div>`).join('')}`;

  const totalCells = Math.ceil((startDow + lastDay.getDate()) / 7) * 7;

  for (let i = 0; i < totalCells; i++) {
    const dayNum   = i - startDow + 1;
    const isOther  = dayNum < 1 || dayNum > lastDay.getDate();
    const cellDate = new Date(calYear, calMonth, dayNum);
    const isToday  = cellDate.toDateString() === today.toDateString();
    const dayEvs   = eventsByDate[cellDate.toDateString()] || [];

    const classes = [
      'cal-cell',
      isOther  ? 'other-month' : '',
      isToday  ? 'today'       : ''
    ].filter(Boolean).join(' ');

    // Display number (for out-of-month cells, show correct date)
    const displayNum = isOther
      ? (dayNum < 1
          ? new Date(calYear, calMonth, dayNum).getDate()
          : dayNum - lastDay.getDate())
      : dayNum;

    const dateNumHtml = isToday
      ? `<div class="cal-date-num"><div class="cal-date-circle">${displayNum}</div></div>`
      : `<div class="cal-date-num">${displayNum}</div>`;

    const dotsHtml = dayEvs.length
      ? `<div class="cal-dot-row">
           ${dayEvs.slice(0, 5).map(e =>
               `<div class="cal-dot" style="background:${CAT_COLORS[e.category] || CAT_COLORS.Other}" title="${escHtml(e.title)}"></div>`
             ).join('')}
           ${dayEvs.length > 5 ? `<span class="cal-more">+${dayEvs.length - 5}</span>` : ''}
         </div>`
      : '';

    const clickHandler = (!isOther && dayEvs.length)
      ? `onclick="showDayEvents('${cellDate.toDateString()}')"` : '';

    html += `<div class="${classes}" ${clickHandler}>${dateNumHtml}${dotsHtml}</div>`;
  }

  html += '</div></div>';
  container.innerHTML = html;
}

function calNav(dir) {
  calMonth += dir;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  if (calMonth <  0) { calMonth = 11; calYear--; }
  renderCalendar();
}

// ── SHOW DAY EVENTS (multi-event day modal) ──
function showDayEvents(dateStr) {
  const dayEvs = events.filter(e =>
    new Date(e.date).toDateString() === dateStr &&
    (activeFilter === 'All' || e.category === activeFilter)
  );

  if (dayEvs.length === 1) { showEvent(dayEvs[0].id); return; }

  const dt = new Date(dateStr);
  let html = `
    <div class="modal-backdrop" onclick="if(event.target===this)closeModal()">
      <div class="modal">
        <div class="modal-hdr">
          <div class="modal-hdr-left">
            <div class="modal-event-title">${fmtDayHeading(dt)}</div>
            <div class="modal-organizer">${dayEvs.length} events</div>
          </div>
          <button class="modal-close" onclick="closeModal()">&#x2715;</button>
        </div>
        <div class="modal-body day-events-list">`;

  dayEvs.forEach(ev => {
    const col = CAT_COLORS[ev.category] || CAT_COLORS.Other;
    html += `
      <div class="event-row" onclick="closeModal(); showEvent('${ev.id}')">
        <div class="event-time-col">${fmtTime(ev.date)}</div>
        <div class="event-cat-dot" style="background:${col}"></div>
        <div class="event-main">
          <div class="event-name">${escHtml(ev.title)}</div>
          <div class="event-venue">📍 ${escHtml(ev.venue)}</div>
          <span class="event-tag" style="background:${col}1a;color:${col}">${ev.category}</span>
        </div>
      </div>`;
  });

  html += '</div></div></div>';
  const backdrop = document.getElementById('event-modal');
  backdrop.innerHTML = html;
  backdrop.style.display = 'flex';
}

// ── SHOW SINGLE EVENT DETAIL ──
function showEvent(id) {
  const ev = events.find(e => e.id === id);
  if (!ev) return;

  const col = CAT_COLORS[ev.category] || CAT_COLORS.Other;
  const applySection = ev.link
    ? `<a class="apply-link-btn" href="${escHtml(ev.link)}" target="_blank" rel="noopener">Apply / Register ↗</a>`
    : '<div class="no-link-note">Contact the organiser directly or check the notice board for registration details.</div>';

  const html = `
    <div class="modal-backdrop" onclick="if(event.target===this)closeModal()">
      <div class="modal">
        <div class="modal-hdr">
          <div class="modal-hdr-left">
            <div style="margin-bottom:8px">
              <span class="event-tag" style="background:${col}1a;color:${col}">${ev.category}</span>
            </div>
            <div class="modal-event-title">${escHtml(ev.title)}</div>
            <div class="modal-organizer">by ${escHtml(ev.organizer)}</div>
          </div>
          <button class="modal-close" onclick="closeModal()">&#x2715;</button>
        </div>
        <div class="modal-body">
          <div class="modal-meta-row"><span class="modal-meta-icon">📅</span> ${fmtFull(ev.date)}</div>
          <div class="modal-meta-row"><span class="modal-meta-icon">🕙</span> ${fmtTime(ev.date)}</div>
          <div class="modal-meta-row"><span class="modal-meta-icon">📍</span> ${escHtml(ev.venue)}</div>

          <div class="modal-section-title">About this event</div>
          <div class="modal-desc">${escHtml(ev.desc)}</div>

          <div class="modal-section-title">How to apply / participate</div>
          <div class="modal-apply-box">
            ${escHtml(ev.howToApply)}
            ${ev.deadline
              ? `<div class="modal-deadline">⏱ Registration deadline: <strong>${fmtFull(ev.deadline)}</strong></div>`
              : ''}
            ${applySection}
          </div>
        </div>
      </div>
    </div>`;

  const backdrop = document.getElementById('event-modal');
  backdrop.innerHTML = html;
  backdrop.style.display = 'flex';
}

function closeModal() {
  const el = document.getElementById('event-modal');
  if (el) el.style.display = 'none';
}

// ── ADD EVENT FORM ──
function openAddForm() {
  // Format today as datetime-local default value
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  const todayStr = now.toISOString().slice(0, 16);

  const html = `
    <div class="form-backdrop" onclick="if(event.target===this)closeForm()">
      <div class="form-modal">
        <div class="form-hdr">
          <div class="form-title">Post an Event</div>
          <button class="modal-close" onclick="closeForm()">&#x2715;</button>
        </div>
        <div class="form-body">

          <div class="form-row">
            <label class="form-label">Event Title *</label>
            <input class="form-input" id="f-title" placeholder="e.g. Annual Hackathon 2025" />
          </div>

          <div class="form-row-2">
            <div class="form-row">
              <label class="form-label">Category *</label>
              <select class="form-select" id="f-cat">
                <option>Competition</option>
                <option>Audition</option>
                <option>Workshop</option>
                <option>Cultural</option>
                <option>Sports</option>
                <option>Academic</option>
                <option>Other</option>
              </select>
            </div>
            <div class="form-row">
              <label class="form-label">Organiser / Club *</label>
              <input class="form-input" id="f-org" placeholder="e.g. Tech Club" />
            </div>
          </div>

          <div class="form-row-2">
            <div class="form-row">
              <label class="form-label">Event Date & Time *</label>
              <input class="form-input" type="datetime-local" id="f-date" value="${todayStr}" />
            </div>
            <div class="form-row">
              <label class="form-label">Registration Deadline</label>
              <input class="form-input" type="datetime-local" id="f-deadline" />
            </div>
          </div>

          <div class="form-row">
            <label class="form-label">Venue *</label>
            <input class="form-input" id="f-venue" placeholder="e.g. Seminar Hall 2, Main Block" />
          </div>

          <div class="form-row">
            <label class="form-label">Event Description *</label>
            <textarea class="form-textarea" id="f-desc" placeholder="Describe the event, what participants can expect, prizes, schedule, etc."></textarea>
          </div>

          <div class="form-row">
            <label class="form-label">How to Apply / Participate *</label>
            <textarea class="form-textarea" id="f-apply" placeholder="Registration steps, fees, what to bring, contact details, etc."></textarea>
          </div>

          <div class="form-row">
            <label class="form-label">Registration Link (optional)</label>
            <input class="form-input" id="f-link" placeholder="https://forms.gle/... or any registration URL" />
          </div>

          <button class="form-submit" onclick="submitEvent()">Post Event to Bulletin Board</button>
        </div>
      </div>
    </div>`;

  const m = document.getElementById('add-form-modal');
  m.innerHTML = html;
  m.style.display = 'flex';
}

function closeForm() {
  const el = document.getElementById('add-form-modal');
  if (el) el.style.display = 'none';
}

function submitEvent() {
  const title    = document.getElementById('f-title').value.trim();
  const cat      = document.getElementById('f-cat').value;
  const org      = document.getElementById('f-org').value.trim();
  const date     = document.getElementById('f-date').value;
  const venue    = document.getElementById('f-venue').value.trim();
  const desc     = document.getElementById('f-desc').value.trim();
  const apply    = document.getElementById('f-apply').value.trim();
  const deadline = document.getElementById('f-deadline').value;
  const link     = document.getElementById('f-link').value.trim();

  if (!title || !org || !date || !venue || !desc || !apply) {
    showToast('⚠ Please fill in all required fields.');
    return;
  }

  const newEvent = {
    id:          'ev_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
    title,
    category:    cat,
    organizer:   org,
    date:        new Date(date).toISOString(),
    venue,
    desc,
    howToApply:  apply,
    deadline:    deadline ? new Date(deadline).toISOString() : null,
    link:        link || ''
  };

  events.push(newEvent);
  saveEvents();
  closeForm();
  render();
  showToast('✓ Event posted to the bulletin board!');
}

// ── TOAST ──
let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

// ── UTILITY ──
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#039;');
}

// Close modal on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeModal();
    closeForm();
  }
});

// ── BOOT ──
document.addEventListener('DOMContentLoaded', () => {
  loadEvents();
  render();
});