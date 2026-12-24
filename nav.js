(function () {
  var nav = document.getElementById('primary-navigation');
  if (!nav) return;
  var menuButton = document.querySelector('.mobile-menu');
  var mobileQuery = window.matchMedia('(max-width: 960px)');
  var scrollLocked = false;
  var scrollLockY = 0;

  function dropdowns() {
    return Array.prototype.slice.call(nav.querySelectorAll('.nav-dropdown'));
  }

  function isMobile() {
    return mobileQuery.matches;
  }

  function lockPageScroll() {
    if (scrollLocked || !isMobile()) return;
    scrollLockY = window.scrollY || window.pageYOffset || 0;
    document.documentElement.classList.add('nav-open');
    document.body.classList.add('nav-open');
    document.body.style.top = '-' + scrollLockY + 'px';
    scrollLocked = true;
  }

  function unlockPageScroll() {
    if (!scrollLocked) return;
    document.documentElement.classList.remove('nav-open');
    document.body.classList.remove('nav-open');
    document.body.style.top = '';
    window.scrollTo(0, scrollLockY);
    scrollLocked = false;
  }

  function setOpen(dropdown, open) {
    dropdown.classList.toggle('is-open', open);
    var button = dropdown.querySelector('.nav-caret');
    if (button) button.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function closeMenus() {
    dropdowns().forEach(function (dropdown) {
      dropdown.classList.add('is-dismissed');
      setOpen(dropdown, false);
    });
  }

  function closeDrawer() {
    nav.classList.remove('open');
    if (menuButton) menuButton.setAttribute('aria-expanded', 'false');
    closeMenus();
    unlockPageScroll();
  }

  function openDropdown(dropdown) {
    if (!isMobile()) {
      dropdowns().forEach(function (item) {
        if (item !== dropdown) setOpen(item, false);
      });
    }
    dropdown.classList.remove('is-dismissed');
    setOpen(dropdown, true);
  }

  if (menuButton) {
    menuButton.addEventListener('click', function () {
      var willOpen = !nav.classList.contains('open');
      if (willOpen) lockPageScroll();
      var open = nav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        dropdowns().forEach(function (dropdown) {
          dropdown.classList.remove('is-dismissed');
          setOpen(dropdown, true);
        });
      } else {
        closeMenus();
        unlockPageScroll();
      }
    });
  }

  nav.addEventListener('click', function (event) {
    var caret = event.target.closest('.nav-caret');
    if (caret && nav.contains(caret)) {
      event.preventDefault();
      var dropdown = caret.closest('.nav-dropdown');
      if (!dropdown) return;
      var open = dropdown.classList.contains('is-open') && !dropdown.classList.contains('is-dismissed');
      if (open) {
        dropdown.classList.add('is-dismissed');
        setOpen(dropdown, false);
      } else {
        openDropdown(dropdown);
      }
      return;
    }
    if (event.target.closest('a')) closeDrawer();
  });

  nav.addEventListener('focusin', function (event) {
    var dropdown = event.target.closest('.nav-dropdown');
    if (!dropdown || dropdown.classList.contains('is-dismissed')) return;
    if (isMobile() && !nav.classList.contains('open')) return;
    openDropdown(dropdown);
  });

  nav.addEventListener('focusout', function (event) {
    var dropdown = event.target.closest('.nav-dropdown');
    if (!dropdown) return;
    var next = event.relatedTarget;
    if (next && dropdown.contains(next)) return;
    dropdown.classList.remove('is-dismissed');
    if (isMobile() && nav.classList.contains('open')) return;
    setOpen(dropdown, false);
  });

  dropdowns().forEach(function (dropdown) {
    dropdown.addEventListener('mouseenter', function () {
      if (isMobile()) return;
      openDropdown(dropdown);
    });
    dropdown.addEventListener('mouseleave', function () {
      dropdown.classList.remove('is-dismissed');
      if (dropdown.contains(document.activeElement)) return;
      setOpen(dropdown, false);
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    var current = dropdowns().filter(function (dropdown) {
      return dropdown.classList.contains('is-open') && dropdown.contains(document.activeElement);
    })[0] || dropdowns().filter(function (dropdown) {
      return dropdown.classList.contains('is-open');
    })[0];
    if (current && !(isMobile() && nav.classList.contains('open'))) {
      current.classList.add('is-dismissed');
      setOpen(current, false);
      var focusTarget = current.querySelector('.nav-caret') || current.querySelector('.nav-parent');
      if (focusTarget) focusTarget.focus();
      event.preventDefault();
      return;
    }
    if (nav.classList.contains('open')) {
      closeDrawer();
      if (menuButton) menuButton.focus();
      event.preventDefault();
    }
  });

  document.addEventListener('click', function (event) {
    if (nav.contains(event.target)) return;
    if (menuButton && menuButton.contains(event.target)) return;
    if (nav.classList.contains('open')) closeDrawer();
    else closeMenus();
  });

  function handleViewportChange() {
    if (!isMobile()) closeDrawer();
  }

  if (typeof mobileQuery.addEventListener === 'function') {
    mobileQuery.addEventListener('change', handleViewportChange);
  } else if (typeof mobileQuery.addListener === 'function') {
    mobileQuery.addListener(handleViewportChange);
  }

  window.addEventListener('popstate', closeDrawer);
})();
