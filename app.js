(function () {
  const produce = window.HORTIFLORA_PRODUCE || window.HORTIFLORA_FRUITS || [];

  const state = {
    type: 'all', // 'all' | 'fruit' | 'vegetable'
    category: 'all',
    search: '',
    sort: 'featured',
    user: null
  };

  try {
    const savedUser = localStorage.getItem('hortiflora_demo_user');
    if (savedUser) {
      state.user = savedUser;
    }
  } catch (_) {
    // Ignore storage restriction
  }

  // DOM Elements
  const fruitGrid = document.getElementById('fruitGrid');
  const emptyState = document.getElementById('emptyState');
  const emptyQueryText = document.getElementById('emptyQueryText');
  const visibleCountLabel = document.getElementById('visibleCountLabel');
  const searchInput = document.getElementById('searchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const sortSelect = document.getElementById('sortSelect');
  const categoryPills = document.getElementById('categoryPills');
  const produceTabs = document.getElementById('produceTabs');
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const yearSpan = document.getElementById('yearSpan');

  const catalogEyebrow = document.getElementById('catalogEyebrow');
  const catalogHeading = document.getElementById('catalogHeading');
  const catalogDesc = document.getElementById('catalogDesc');
  const countAll = document.getElementById('countAll');
  const countFruit = document.getElementById('countFruit');
  const countVeg = document.getElementById('countVeg');

  // Login Modal DOM
  const loginOpenBtn = document.getElementById('loginOpenBtn');
  const loginBtnLabel = document.getElementById('loginBtnLabel');
  const loginModal = document.getElementById('loginModal');
  const closeLoginModal = document.getElementById('closeLoginModal');
  const loginForm = document.getElementById('loginForm');
  const loginIdentifier = document.getElementById('loginIdentifier');
  const loginPassword = document.getElementById('loginPassword');
  const loggedInPanel = document.getElementById('loggedInPanel');
  const loggedAvatar = document.getElementById('loggedAvatar');
  const loggedGreeting = document.getElementById('loggedGreeting');
  const logoutBtn = document.getElementById('logoutBtn');

  // Detail Modal DOM
  const fruitModal = document.getElementById('fruitModal');
  const closeFruitModal = document.getElementById('closeFruitModal');
  const detailBadge = document.getElementById('detailBadge');
  const detailImg = document.getElementById('detailImg');
  const detailOrigin = document.getElementById('detailOrigin');
  const detailTitle = document.getElementById('detailTitle');
  const detailDesc = document.getElementById('detailDesc');
  const detailCare = document.getElementById('detailCare');
  const detailTip = document.getElementById('detailTip');
  const detailEnquireLink = document.getElementById('detailEnquireLink');

  if (yearSpan) {
    yearSpan.textContent = String(new Date().getFullYear());
  }

  function updateTabCounts() {
    const fruitTotal = produce.filter((item) => item.type === 'fruit').length;
    const vegTotal = produce.filter((item) => item.type === 'vegetable').length;
    if (countAll) countAll.textContent = String(produce.length);
    if (countFruit) countFruit.textContent = String(fruitTotal);
    if (countVeg) countVeg.textContent = String(vegTotal);
  }

  function syncTypeUI() {
    if (produceTabs) {
      produceTabs.querySelectorAll('.produce-tab').forEach((tab) => {
        const active = tab.getAttribute('data-type') === state.type;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    if (state.type === 'fruit') {
      catalogEyebrow.textContent = 'Orchard Showcase';
      catalogHeading.textContent = 'Fresh Indian Fruits';
      catalogDesc.textContent = '30 hand-selected seasonal and daily Indian fruits. Click any item for origin and harvest details.';
    } else if (state.type === 'vegetable') {
      catalogEyebrow.textContent = 'Farm Harvest';
      catalogHeading.textContent = 'Local Indian Vegetables';
      catalogDesc.textContent = '30 farm-fresh local Indian vegetables graded for natural quality. Click any item for harvest details.';
    } else {
      catalogEyebrow.textContent = 'Orchard & Farm Showcase';
      catalogHeading.textContent = 'Fresh Fruits & Local Vegetables';
      catalogDesc.textContent = 'Switch between Fruits (30) and Vegetables (30) tabs above or filter by category. Click any item for harvest details.';
    }

    // Show only relevant sub-category pills for the active tab
    const allowedCats = new Set(['all']);
    produce.forEach((item) => {
      if (state.type === 'all' || item.type === state.type) {
        allowedCats.add(item.category);
      }
    });

    if (!allowedCats.has(state.category)) {
      state.category = 'all';
    }

    categoryPills.querySelectorAll('.pill').forEach((pill) => {
      const cat = pill.getAttribute('data-category');
      const visible = allowedCats.has(cat);
      pill.classList.toggle('hidden', !visible);
      pill.classList.toggle('active', cat === state.category);
    });
  }

  function getFilteredProduce() {
    const query = state.search.trim().toLowerCase();

    const filtered = produce.filter((item) => {
      const matchType = state.type === 'all' || item.type === state.type;
      const matchCat = state.category === 'all' || item.category === state.category;
      const matchSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.origin.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query) ||
        item.type.toLowerCase().includes(query);
      return matchType && matchCat && matchSearch;
    });

    const sorted = [...filtered];
    if (state.sort === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (state.sort === 'name-desc') {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    }

    return sorted;
  }

  function renderProduce() {
    const list = getFilteredProduce();
    const noun =
      state.type === 'fruit'
        ? list.length === 1
          ? 'fresh fruit'
          : 'fresh fruits'
        : state.type === 'vegetable'
          ? list.length === 1
            ? 'fresh vegetable'
            : 'fresh vegetables'
          : list.length === 1
            ? 'fresh item'
            : 'fresh items';

    visibleCountLabel.textContent = `Showing ${list.length} ${noun}`;

    if (list.length === 0) {
      fruitGrid.innerHTML = '';
      emptyQueryText.textContent = state.search || state.category;
      emptyState.classList.remove('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    fruitGrid.innerHTML = list
      .map(
        (item) => `
          <article class="fruit-card" data-fruit-id="${item.id}">
            <div class="card-img-box" data-open-detail="${item.id}">
              <span class="card-badge">${item.badge}</span>
              <span class="card-type-tag">${item.type === 'vegetable' ? 'Vegetable' : 'Fruit'}</span>
              <img src="${item.image}" alt="${item.name}" loading="lazy" />
            </div>
            <div class="card-brand-line">${item.origin}</div>
            <h3 class="card-title" data-open-detail="${item.id}">${item.name}</h3>
            <p class="card-subtitle">${item.subtitle}</p>
            <div class="card-footer">
              <button type="button" class="btn-view-card" data-open-detail="${item.id}">View Details</button>
            </div>
          </article>
        `
      )
      .join('');
  }

  function openDetailModal(itemId) {
    const item = produce.find((p) => p.id === itemId);
    if (!item) return;

    detailImg.src = item.image;
    detailImg.alt = item.name;
    detailOrigin.textContent = `${item.type === 'vegetable' ? 'Vegetable' : 'Fruit'} • ${item.origin}`;
    detailTitle.textContent = item.name;
    detailDesc.textContent = item.subtitle;
    detailCare.textContent = item.careNote;
    detailTip.textContent = item.servingTip;
    detailBadge.textContent = item.badge;

    fruitModal.classList.remove('hidden');
  }

  function closeModals() {
    loginModal.classList.add('hidden');
    fruitModal.classList.add('hidden');
  }

  function renderAuthState() {
    if (state.user) {
      const displayName = state.user.split('@')[0];
      const initial = displayName.charAt(0).toUpperCase() || 'H';
      loginBtnLabel.textContent = `Hi, ${displayName}`;
      loginOpenBtn.classList.add('logged-in');
      loginForm.classList.add('hidden');
      loggedInPanel.classList.remove('hidden');
      loggedAvatar.textContent = initial;
      loggedGreeting.textContent = `Welcome, ${displayName}`;
      document.getElementById('loginTitle').textContent = 'Account';
    } else {
      loginBtnLabel.textContent = 'Login';
      loginOpenBtn.classList.remove('logged-in');
      loginForm.classList.remove('hidden');
      loggedInPanel.classList.add('hidden');
      document.getElementById('loginTitle').textContent = 'Customer Login';
    }
  }

  function setProduceType(nextType) {
    state.type = nextType || 'all';
    state.category = 'all';
    syncTypeUI();
    renderProduce();
  }

  // Event Listeners
  if (produceTabs) {
    produceTabs.addEventListener('click', (e) => {
      const tab = e.target.closest('.produce-tab');
      if (!tab) return;
      setProduceType(tab.getAttribute('data-type'));
    });
  }

  document.querySelectorAll('[data-nav-type]').forEach((el) => {
    el.addEventListener('click', () => {
      setProduceType(el.getAttribute('data-nav-type'));
    });
  });

  categoryPills.addEventListener('click', (e) => {
    const pill = e.target.closest('.pill');
    if (!pill) return;
    categoryPills.querySelectorAll('.pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    state.category = pill.getAttribute('data-category') || 'all';
    renderProduce();
  });

  searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    clearSearchBtn.classList.toggle('hidden', state.search.length === 0);
    renderProduce();
  });

  clearSearchBtn.addEventListener('click', () => {
    state.search = '';
    searchInput.value = '';
    clearSearchBtn.classList.add('hidden');
    renderProduce();
  });

  sortSelect.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderProduce();
  });

  resetFiltersBtn.addEventListener('click', () => {
    state.type = 'all';
    state.category = 'all';
    state.search = '';
    state.sort = 'featured';
    searchInput.value = '';
    sortSelect.value = 'featured';
    clearSearchBtn.classList.add('hidden');
    syncTypeUI();
    renderProduce();
  });

  fruitGrid.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-detail]');
    if (!trigger) return;
    openDetailModal(trigger.getAttribute('data-open-detail'));
  });

  // Login Modal Events
  loginOpenBtn.addEventListener('click', () => {
    renderAuthState();
    loginModal.classList.remove('hidden');
  });

  closeLoginModal.addEventListener('click', closeModals);
  closeFruitModal.addEventListener('click', closeModals);
  detailEnquireLink.addEventListener('click', closeModals);

  loginModal.addEventListener('click', (e) => {
    if (e.target === loginModal) closeModals();
  });

  fruitModal.addEventListener('click', (e) => {
    if (e.target === fruitModal) closeModals();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModals();
  });

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const idVal = loginIdentifier.value.trim();
    if (!idVal) return;
    state.user = idVal;
    try {
      localStorage.setItem('hortiflora_demo_user', idVal);
    } catch (_) {
      // Ignore storage restriction
    }
    loginPassword.value = '';
    renderAuthState();
    closeModals();
  });

  logoutBtn.addEventListener('click', () => {
    state.user = null;
    try {
      localStorage.removeItem('hortiflora_demo_user');
    } catch (_) {
      // Ignore storage restriction
    }
    renderAuthState();
    closeModals();
  });

  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    window.addEventListener('scroll', () => {
      backToTopBtn.classList.toggle('hidden', window.scrollY < 480);
    });
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Initial render
  updateTabCounts();
  syncTypeUI();
  renderAuthState();
  renderProduce();
})();
