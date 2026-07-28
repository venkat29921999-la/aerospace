/* ============================================================
   STACKLY AEROSPACE — dashboard.js (admin-dashboard.html / user-dashboard.html)
============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  const body = document.body;
  const requiredRole = body.getAttribute('data-required-role');

  /* ---------- Auth guard ---------- */
  let session = null;
  try { session = JSON.parse(localStorage.getItem('stacklySession') || 'null'); } catch (err) { session = null; }

  if (!session) {
    window.location.href = 'login.html';
    return;
  }
  if (requiredRole && session.role !== requiredRole) {
    window.location.href = session.role === 'admin' ? 'admin-dashboard.html' : 'user-dashboard.html';
    return;
  }

  /* ---------- Populate profile chip ---------- */
  const nameEl = document.getElementById('userName');
  const roleEl = document.getElementById('userRole');
  const avatarEl = document.getElementById('userAvatar');
  const welcomeNameEl = document.getElementById('welcomeName');
  const displayName = session.name ? session.name.charAt(0).toUpperCase() + session.name.slice(1) : 'Operator';

  if (nameEl) nameEl.textContent = displayName;
  if (roleEl) roleEl.textContent = session.role === 'admin' ? 'Administrator' : 'Mission User';
  if (avatarEl) avatarEl.textContent = displayName.charAt(0).toUpperCase();
  if (welcomeNameEl) welcomeNameEl.textContent = displayName;

  /* ---------- Sidebar (mobile off-canvas + hamburger) ---------- */
  const sidebar = document.getElementById('sidebar');
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebarClose = document.getElementById('sidebarClose');
  const sidebarOverlay = document.getElementById('sidebarOverlay');

  const openSidebar = () => {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('show');
    document.body.style.overflow = 'hidden';
  };
  const closeSidebar = () => {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('show');
    document.body.style.overflow = '';
  };
  if (sidebarToggle) sidebarToggle.addEventListener('click', openSidebar);
  if (sidebarClose) sidebarClose.addEventListener('click', closeSidebar);
  if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);

  /* ---------- Section navigation ---------- */
  const sideLinks = document.querySelectorAll('.side-link');
  const sections = document.querySelectorAll('.dash-section');
  sideLinks.forEach(link => {
    link.addEventListener('click', () => {
      const target = link.getAttribute('data-target');
      sideLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
      sections.forEach(s => s.classList.toggle('active', s.id === target));
      closeSidebar();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  /* ---------- Logout ---------- */
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      try { localStorage.removeItem('stacklySession'); } catch (err) { /* ignore */ }
      window.location.href = 'login.html';
    });
  }

  /* ---------- Animated stat counters ---------- */
  const counters = document.querySelectorAll('.hud-num[data-count]');
  const animateCounter = (el) => {
    const target = parseInt(el.getAttribute('data-count'), 10);
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    };
    requestAnimationFrame(step);
  };
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.4 });
  counters.forEach(c => counterObserver.observe(c));

  /* ============================================================
     DYNAMIC EMAIL / MESSAGES PANEL
     Rendered entirely from data — nothing hardcoded in the HTML.
  ============================================================ */
  const emailList = document.getElementById('emailList');
  if (emailList) {
    const isAdmin = session.role === 'admin';

    const adminMessages = [
      { id: 1, sender: 'Elena Marsh', email: 'elena.marsh@orbitalcomms.io', subject: 'LUMEN NET capacity for Q4 rollout', preview: 'We need to lock in bandwidth allocation before the next launch window...', body: 'We need to lock in bandwidth allocation before the next launch window closes. Our roadmap depends on confirmed capacity from the LUMEN NET constellation for the Q4 rollout across three new regions.', time: minutesAgo(18), unread: true, starred: true, color: '#FF5A1F', folder: 'partnership' },
      { id: 2, sender: 'Rahul Nair', email: 'r.nair@skywarddefense.com', subject: 'Allied airframe qualification review', preview: 'Attaching the MIL-SPEC test results ahead of Thursday\'s review board...', body: 'Attaching the MIL-SPEC test results ahead of Thursday\'s review board. Structural loads passed within tolerance across all sustained Mach test points — flagging one thermal anomaly at high altitude for discussion.', time: minutesAgo(52), unread: true, starred: false, color: '#5b8def', folder: 'engineering' },
      { id: 3, sender: 'Security Desk', email: 'security@stackly-aero.com', subject: 'Vulnerability report — ground station API', preview: 'A researcher flagged a rate-limiting gap on the telemetry ingest endpoint...', body: 'A researcher flagged a rate-limiting gap on the telemetry ingest endpoint used by Kiruna and Perth ground stations. Mission assurance is triaging severity now — no evidence of exploitation so far.', time: hoursAgo(3), unread: false, starred: true, color: '#ff5f56', folder: 'security' },
      { id: 4, sender: 'Sofia Lindqvist', email: 's.lindqvist@nordicspace.se', subject: 'Static fire scheduling — Kiruna window', preview: 'Requesting confirmation on the static fire slot for next month...', body: 'Requesting confirmation on the static fire slot for next month. Our team can be on-site from the 4th, with a backup window on the 11th if weather pushes the primary date.', time: hoursAgo(6), unread: false, starred: false, color: '#27c93f', folder: 'engineering' },
      { id: 5, sender: 'Careers Desk', email: 'careers@stackly-aero.com', subject: '12 new applications — Propulsion Engineer', preview: 'Weekly digest of applicants for the Cape Canaveral propulsion role...', body: 'Weekly digest of applicants for the Cape Canaveral propulsion role. Three candidates have prior flight-proven engine experience and have been flagged for a fast-tracked interview.', time: hoursAgo(9), unread: false, starred: false, color: '#ffbd2e', folder: 'internal' },
      { id: 6, sender: 'Marcus Lindqvist', email: 'm.lindqvist@stackly-aero.com', subject: 'Q3 burn rate — board deck draft', preview: 'First pass on the board deck is ready for your notes...', body: 'First pass on the board deck is ready for your notes. Burn rate held flat quarter-over-quarter despite the added Toulouse headcount — details in the attached model.', time: daysAgo(1), unread: false, starred: false, color: '#a76bff', folder: 'internal' },
      { id: 7, sender: 'Priya Chandrasekar', email: 'p.chandrasekar@stackly-aero.com', subject: 'Mission assurance sign-off — NOVA I flight 215', preview: 'All qualification checklists closed out ahead of schedule...', body: 'All qualification checklists closed out ahead of schedule. Recommending a green light for flight 215 pending final weather briefing on launch day.', time: daysAgo(2), unread: false, starred: true, color: '#FF5A1F', folder: 'engineering' }
    ];

    const userMessages = [
      { id: 1, sender: 'Mission Support', email: 'support@stackly-aero.com', subject: 'Your payload integration slot is confirmed', preview: 'Your requested integration window for LUMEN NET has been confirmed...', body: 'Your requested integration window for LUMEN NET has been confirmed for next month. Please upload final mass and power specifications at least two weeks before the scheduled date.', time: minutesAgo(24), unread: true, starred: true, color: '#FF5A1F', folder: 'missions' },
      { id: 2, sender: 'Billing Desk', email: 'billing@stackly-aero.com', subject: 'Invoice #A-2291 is ready', preview: 'Your latest invoice for launch services is now available...', body: 'Your latest invoice for launch services is now available in your account. Payment is due within 30 days — reach out if you have any questions about the line items.', time: hoursAgo(2), unread: true, starred: false, color: '#5b8def', folder: 'billing' },
      { id: 3, sender: 'Engineering Liaison', email: 'liaison@stackly-aero.com', subject: 'Thermal test results for your payload', preview: 'Thermal-vacuum testing completed with no anomalies flagged...', body: 'Thermal-vacuum testing completed with no anomalies flagged. Your payload is cleared for the next integration phase — full report attached for your engineering team.', time: hoursAgo(7), unread: false, starred: true, color: '#27c93f', folder: 'missions' },
      { id: 4, sender: 'Mission Support', email: 'support@stackly-aero.com', subject: 'Reminder: documentation deadline Friday', preview: 'Just a friendly reminder that final documentation is due Friday...', body: 'Just a friendly reminder that final documentation is due Friday at 5pm ET. Let us know if you need an extension or have questions about the required forms.', time: daysAgo(1), unread: false, starred: false, color: '#ffbd2e', folder: 'missions' },
      { id: 5, sender: 'Community Team', email: 'community@stackly-aero.com', subject: 'You\'re invited: partner briefing webinar', preview: 'Join our quarterly partner briefing covering the fleet roadmap...', body: 'Join our quarterly partner briefing covering the fleet roadmap, upcoming launch cadence and Q&A with the propulsion team. Calendar invite attached.', time: daysAgo(3), unread: false, starred: false, color: '#a76bff', folder: 'internal' }
    ];

    const messages = isAdmin ? adminMessages : userMessages;
    let activeFilter = 'all';
    let searchQuery = '';
    let selectedId = messages.length ? messages[0].id : null;

    function minutesAgo(m) { return new Date(Date.now() - m * 60000); }
    function hoursAgo(h) { return new Date(Date.now() - h * 3600000); }
    function daysAgo(d) { return new Date(Date.now() - d * 86400000); }

    function timeAgo(date) {
      const diffMs = Date.now() - date.getTime();
      const mins = Math.floor(diffMs / 60000);
      if (mins < 1) return 'just now';
      if (mins < 60) return mins + 'm ago';
      const hrs = Math.floor(mins / 60);
      if (hrs < 24) return hrs + 'h ago';
      const days = Math.floor(hrs / 24);
      return days + 'd ago';
    }

    function initials(name) {
      return name.split(' ').map(p => p.charAt(0)).slice(0, 2).join('').toUpperCase();
    }

    function getFiltered() {
      return messages.filter(m => {
        if (activeFilter === 'unread' && !m.unread) return false;
        if (activeFilter === 'starred' && !m.starred) return false;
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          return m.sender.toLowerCase().includes(q) || m.subject.toLowerCase().includes(q);
        }
        return true;
      });
    }

    function renderList() {
      const filtered = getFiltered();
      const unreadCount = messages.filter(m => m.unread).length;
      const badge = document.getElementById('unreadBadge');
      if (badge) badge.textContent = unreadCount > 0 ? unreadCount : '';
      if (badge) badge.style.display = unreadCount > 0 ? 'inline-flex' : 'none';

      if (!filtered.length) {
        emailList.innerHTML = `
          <div class="email-detail-empty" style="padding:50px 20px;">
            <i class="fa-solid fa-inbox"></i>
            <p>No messages match this view.</p>
          </div>`;
        return;
      }

      emailList.innerHTML = filtered.map((m, i) => `
        <div class="email-item ${m.unread ? 'unread' : ''} ${m.id === selectedId ? 'selected' : ''}" data-id="${m.id}" style="animation-delay:${i * 0.05}s">
          <div class="email-avatar" style="background:${m.color}">${initials(m.sender)}</div>
          <div class="email-item-body">
            <div class="email-item-top">
              <span class="email-sender">${m.sender}</span>
              <span class="email-time">${timeAgo(m.time)}</span>
            </div>
            <div class="email-subject">${m.subject}</div>
            <div class="email-preview">${m.preview}</div>
          </div>
          ${m.unread ? '<span class="email-dot"></span>' : ''}
          <i class="fa-${m.starred ? 'solid' : 'regular'} fa-star email-star ${m.starred ? 'starred' : ''}" data-star-id="${m.id}"></i>
        </div>
      `).join('');

      emailList.querySelectorAll('.email-item').forEach(item => {
        item.addEventListener('click', (e) => {
          if (e.target.classList.contains('email-star')) return;
          const id = parseInt(item.getAttribute('data-id'), 10);
          selectMessage(id);
        });
      });
      emailList.querySelectorAll('.email-star').forEach(star => {
        star.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = parseInt(star.getAttribute('data-star-id'), 10);
          const msg = messages.find(m => m.id === id);
          if (msg) msg.starred = !msg.starred;
          renderList();
          if (selectedId === id) renderDetail();
        });
      });
    }

    function renderDetail() {
      const detailEl = document.getElementById('emailDetail');
      if (!detailEl) return;
      const msg = messages.find(m => m.id === selectedId);
      if (!msg) {
        detailEl.innerHTML = `
          <div class="email-detail-empty">
            <i class="fa-solid fa-envelope-open-text"></i>
            <p>Select a message to read it here.</p>
          </div>`;
        return;
      }
      detailEl.innerHTML = `
        <div class="email-detail-head">
          <div class="email-detail-meta">
            <div class="email-avatar" style="background:${msg.color}">${initials(msg.sender)}</div>
            <div class="email-detail-from">
              <strong>${msg.sender}</strong>
              <span>${msg.email}</span>
            </div>
          </div>
          <span class="email-time">${timeAgo(msg.time)}</span>
        </div>
        <h3>${msg.subject}</h3>
        <p class="email-detail-body">${msg.body}</p>
        <div class="email-detail-actions">
          <a href="404.html" class="btn btn-primary" type="button"><i class="fa-solid fa-reply"></i> Reply</a>
          <a href="404.html" class="btn btn-outline" type="button"><i class="fa-solid fa-archive"></i> Archive</a>
        </div>
      `;
    }

    function selectMessage(id) {
      selectedId = id;
      const msg = messages.find(m => m.id === id);
      if (msg) msg.unread = false;
      renderList();
      renderDetail();
    }

    const emailTabs = document.querySelectorAll('.email-tab');
    emailTabs.forEach(tab => {
      tab.addEventListener('click', () => {
        emailTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeFilter = tab.getAttribute('data-filter');
        renderList();
      });
    });

    const searchInput = document.getElementById('emailSearchInput');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value.trim();
        renderList();
      });
    }

    renderList();
    renderDetail();
  }

});