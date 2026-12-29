/* ==========================================================================
   Lightweight site interactions (ES5/ES6 vanilla JS, zero dependencies)
   Safe over both HTTP and file:// (no modules, no fetch calls).
   ========================================================================== */

(function () {
  'use strict';

  var SITE_NAME = 'Luis C. Martinez';
  var DEFAULT_PANEL = 'About';

  var tabList = document.querySelector('[role="tablist"]');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.main-site-tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.main-tab-panel'));

  // Build case-insensitive lookup map of valid panel IDs
  var panelMap = {};
  panels.forEach(function (panel) {
    panelMap[panel.id.toLowerCase()] = panel.id;
  });

  function resolvePanelId(rawHash) {
    var cleaned = (rawHash || '').replace(/^#/, '').trim().toLowerCase();
    if (!cleaned) return DEFAULT_PANEL;
    return panelMap[cleaned] || DEFAULT_PANEL;
  }

  function updateDocumentTitle(panelId) {
    if (panelId === DEFAULT_PANEL) {
      document.title = SITE_NAME + ' — Systems & Software Engineering';
    } else {
      document.title = panelId + ' | ' + SITE_NAME;
    }
  }

  function scrollAfterTabSwitch() {
    var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var behavior = prefersReduced ? 'auto' : 'smooth';
    if (window.innerWidth <= 920) {
      var main = document.getElementById('main-content');
      if (main) {
        var top = main.getBoundingClientRect().top + window.pageYOffset - 76;
        window.scrollTo({ top: Math.max(0, top), behavior: behavior });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: behavior });
  }

  function activateTab(panelId, options) {
    var opts = options || {};
    var targetId = panelMap[String(panelId || '').toLowerCase()] || DEFAULT_PANEL;

    panels.forEach(function (panel) {
      panel.hidden = panel.id !== targetId;
    });

    tabs.forEach(function (tab) {
      var isSelected = tab.getAttribute('aria-controls') === targetId;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.setAttribute('tabindex', isSelected ? '0' : '-1');
      if (opts.focusTab && isSelected) {
        tab.focus();
      }
    });

    updateDocumentTitle(targetId);

    if (opts.updateHistory) {
      var newHash = '#' + targetId;
      if (window.location.hash !== newHash && window.history && window.history.pushState) {
        window.history.pushState({ tab: targetId }, '', newHash);
      } else if (window.location.hash !== newHash) {
        window.location.hash = newHash;
      }
    }

    if (opts.scroll) {
      scrollAfterTabSwitch();
    }
  }

  // Click handlers on top nav tabs
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function (event) {
      event.preventDefault();
      var targetId = tab.getAttribute('aria-controls');
      activateTab(targetId, { updateHistory: true, scroll: true });
    });
  });

  // WAI-ARIA keyboard navigation inside the tablist (ArrowLeft, ArrowRight, Home, End)
  if (tabList && tabs.length) {
    tabList.addEventListener('keydown', function (event) {
      var currentIndex = tabs.indexOf(document.activeElement);
      if (currentIndex === -1) return;

      var nextIndex = null;
      if (event.key === 'ArrowRight') {
        nextIndex = (currentIndex + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = tabs.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        var nextTab = tabs[nextIndex];
        activateTab(nextTab.getAttribute('aria-controls'), {
          updateHistory: true,
          focusTab: true,
          scroll: false
        });
      }
    });
  }

  // Cross-tab internal links ([data-tab-target])
  document.addEventListener('click', function (event) {
    var link = event.target.closest ? event.target.closest('[data-tab-target]') : null;
    if (!link) return;
    var targetId = link.getAttribute('data-tab-target');
    if (!panelMap[String(targetId || '').toLowerCase()]) return;
    event.preventDefault();
    activateTab(targetId, { updateHistory: true, scroll: true });
  });

  // Browser back/forward & direct hash edits
  function syncFromLocation() {
    activateTab(resolvePanelId(window.location.hash), {
      updateHistory: false,
      scroll: false
    });
  }

  window.addEventListener('hashchange', syncFromLocation);
  window.addEventListener('popstate', syncFromLocation);

  // Initialize active tab on load
  syncFromLocation();

  // Progressive disclosure: .fold-toggle buttons
  var foldButtons = Array.prototype.slice.call(document.querySelectorAll('.fold-toggle'));
  foldButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      var expanded = button.getAttribute('aria-expanded') === 'true';
      var nextExpanded = !expanded;
      button.setAttribute('aria-expanded', String(nextExpanded));

      // Toggle sibling .is-folded or .experience-folded blocks within parent container
      var parent = button.parentElement;
      if (parent) {
        var foldedBlocks = parent.querySelectorAll('.is-folded, .experience-folded');
        Array.prototype.forEach.call(foldedBlocks, function (block) {
          block.classList.toggle('is-hidden', !nextExpanded);
        });
      }

      var labelEl = button.querySelector('.fold-label');
      if (labelEl) {
        labelEl.textContent = nextExpanded
          ? (button.getAttribute('data-label-hide') || 'less')
          : (button.getAttribute('data-label-show') || 'more');
      }
    });
  });

  // Progressive disclosure: + about me toggle
  var aboutMeToggle = document.querySelector('.about-me-toggle');
  if (aboutMeToggle) {
    var aboutMePanelId = aboutMeToggle.getAttribute('aria-controls');
    var aboutMePanel = aboutMePanelId ? document.getElementById(aboutMePanelId) : null;
    var aboutMeSign = aboutMeToggle.querySelector('.about-me-sign');

    aboutMeToggle.addEventListener('click', function () {
      if (!aboutMePanel) return;
      var expanded = aboutMeToggle.getAttribute('aria-expanded') === 'true';
      var nextExpanded = !expanded;
      aboutMeToggle.setAttribute('aria-expanded', String(nextExpanded));
      aboutMePanel.hidden = !nextExpanded;
      if (aboutMeSign) {
        aboutMeSign.textContent = nextExpanded ? '−' : '+';
      }
    });
  }

  // Project category filters
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var projectItems = Array.prototype.slice.call(
    document.querySelectorAll('.project-card[data-category], .mini-project-item[data-category]')
  );
  var filterStatus = document.getElementById('project-filter-status');

  function applyProjectFilter(category) {
    var visibleCount = 0;
    projectItems.forEach(function (item) {
      var match = category === 'all' || item.getAttribute('data-category') === category;
      item.hidden = !match;
      if (match) visibleCount += 1;
    });

    filterButtons.forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-filter') === category));
    });

    if (filterStatus) {
      var noun = visibleCount === 1 ? 'project' : 'projects';
      filterStatus.textContent = 'Showing ' + visibleCount + ' ' + noun;
    }
  }

  if (filterButtons.length && projectItems.length) {
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyProjectFilter(btn.getAttribute('data-filter') || 'all');
      });
    });
  }

  // Resume Print / Save as PDF button
  var printBtn = document.getElementById('print-resume-btn');
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      activateTab('Resume', { updateHistory: false, scroll: false });
      window.print();
    });
  }
})();
