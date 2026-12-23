(function () {
  const fruits = window.HORTIFLORA_FRUITS || [];

  const state = {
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
  const resetFiltersBtn = document.getElementById('resetFiltersBtn');
  const yearSpan = document.getElementById('yearSpan');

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

  // Fruit Detail Modal DOM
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

  function getFilteredFruits() {
    const query = state.search.trim().toLowerCase();

    const filtered = fruits.filter((fruit) => {
      const matchCat = state.category === 'all' || fruit.category === state.category;
      const matchSearch =
        !query ||
        fruit.name.toLowerCase().includes(query) ||
        fruit.origin.toLowerCase().includes(query) ||
        fruit.subtitle.toLowerCase().includes(query);
      return matchCat && matchSearch;
    });

    const sorted = [...filtered];
    if (state.sort === 'name-asc') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (state.sort === 'name-desc') {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    }

    return sorted;
  }

  function renderFruits() {
    const list = getFilteredFruits();
    visibleCountLabel.textContent =
      list.length === 1 ? 'Showing 1 fresh fruit' : `Showing ${list.length} fresh fruits`;

    if (list.length === 0) {
      fruitGrid.innerHTML = '';
      emptyQueryText.textContent = state.search || state.category;
      emptyState.classList.remove('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    fruitGrid.innerHTML = list
      .map(
        (fruit) => `
          <article class="fruit-card" data-fruit-id="${fruit.id}">
            <div class="card-img-box" data-open-detail="${fruit.id}">
              <span class="card-badge">${fruit.badge}</span>
              <img src="${fruit.image}" alt="${fruit.name}" loading="lazy" />
            </div>
            <div class="card-brand-line">${fruit.origin}</div>
            <h3 class="card-title" data-open-detail="${fruit.id}">${fruit.name}</h3>
            <p class="card-subtitle">${fruit.subtitle}</p>
            <div class="card-footer">
              <button type="button" class="btn-view-card" data-open-detail="${fruit.id}">View Details</button>
            </div>
          </article>
        `
      )
      .join('');
  }

  function openDetailModal(fruitId) {
    const fruit = fruits.find((f) => f.id === fruitId);
    if (!fruit) return;

    detailImg.src = fruit.image;
    detailImg.alt = fruit.name;
    detailOrigin.textContent = fruit.origin;
    detailTitle.textContent = fruit.name;
    detailDesc.textContent = fruit.subtitle;
    detailCare.textContent = fruit.careNote;
    detailTip.textContent = fruit.servingTip;
    detailBadge.textContent = fruit.badge;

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

  // Event Listeners
  categoryPills.addEventListener('click', (e) => {
    const pill = e.target.closest('.pill');
    if (!pill) return;
    categoryPills.querySelectorAll('.pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');
    state.category = pill.getAttribute('data-category') || 'all';
    renderFruits();
  });

  searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    clearSearchBtn.classList.toggle('hidden', state.search.length === 0);
    renderFruits();
  });

  clearSearchBtn.addEventListener('click', () => {
    state.search = '';
    searchInput.value = '';
    clearSearchBtn.classList.add('hidden');
    renderFruits();
  });

  sortSelect.addEventListener('change', (e) => {
    state.sort = e.target.value;
    renderFruits();
  });

  resetFiltersBtn.addEventListener('click', () => {
    state.category = 'all';
    state.search = '';
    state.sort = 'featured';
    searchInput.value = '';
    sortSelect.value = 'featured';
    clearSearchBtn.classList.add('hidden');
    categoryPills.querySelectorAll('.pill').forEach((p) => {
      p.classList.toggle('active', p.getAttribute('data-category') === 'all');
    });
    renderFruits();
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

  // Initial render
  renderAuthState();
  renderFruits();
})();
