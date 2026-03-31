// === แคมป์ไทย — Main JavaScript ===
const App = {
  campsites: [],
  blogPosts: [],
  categories: {},

  async init() {
    await this.loadData();
    this.renderFeatured();
    this.renderAllCamps();
    this.renderBlogs();
    this.initSearch();
    this.initHeader();
    this.createParticles();
    this.initStats();
  },

  async loadData() {
    // ใช้ inline data จาก data.js เป็นหลัก
    if (window.CAMP_DATA && window.CAMP_DATA.length) {
      this.campsites = window.CAMP_DATA;
      this.blogPosts = window.BLOG_DATA || [];
      this.categories = window.CAT_DATA || {};
      return;
    }
    try {
      const [campsRes, blogRes, catRes] = await Promise.all([
        fetch('data/campsites.json'), fetch('data/blog-posts.json'), fetch('data/categories.json')
      ]);
      this.campsites = await campsRes.json();
      this.blogPosts = await blogRes.json();
      this.categories = await catRes.json();
    } catch(e) {
      console.warn('No data available');
    }
  },

  formatPrice(n) { return n.toLocaleString('th-TH'); },

  createCampCard(camp) {
    const typeClass = camp.type === 'glamping' ? 'glamping' : '';
    const imgUrl = camp.images?.[0] || 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=600&h=400&fit=crop';

    return `
      <article class="camp-card" onclick="location.href='campsite.html?id=${camp.slug}'">
        <div class="camp-img">
          <img src="${imgUrl}" alt="${camp.name_th}" loading="lazy">
          <span class="camp-badge ${typeClass}">${camp.type_label}</span>
          ${camp.pet_friendly ? '<span class="camp-pet">🐾 สัตว์เลี้ยงเข้าได้</span>' : ''}
        </div>
        <div class="camp-body">
          <div class="camp-location">📍 ${camp.location.area_label}, ${camp.location.province}</div>
          <h3 class="camp-name">${camp.name_th}</h3>
          <div class="camp-highlights">
            ${camp.highlights.slice(0,3).map(h => `<span class="camp-hl">${h}</span>`).join('')}
          </div>
          <div class="camp-footer">
            <div class="camp-price">เริ่มต้น <strong>฿${this.formatPrice(camp.price_range.min)}</strong>/คืน</div>
            <div class="camp-rating">⭐ ${camp.rating} <span style="color:var(--gray-400);font-weight:400">(${camp.review_count})</span></div>
          </div>
        </div>
      </article>`;
  },

  renderFeatured() {
    const el = document.getElementById('featured-grid');
    if (!el) return;
    el.innerHTML = this.campsites.filter(c => c.featured).map(c => this.createCampCard(c)).join('');
  },

  renderAllCamps(filter = null) {
    const el = document.getElementById('all-camps-grid');
    if (!el) return;
    let camps = [...this.campsites];
    if (filter) {
      if (filter.type) camps = camps.filter(c => c.type === filter.type);
      if (filter.province) camps = camps.filter(c => c.location.province_en === filter.province);
      if (filter.pet) camps = camps.filter(c => c.pet_friendly);
      if (filter.search) {
        const q = filter.search.toLowerCase();
        camps = camps.filter(c =>
          c.name_th.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) ||
          c.location.province.includes(q) || c.location.area_label.includes(q) ||
          c.atmosphere.some(a => a.includes(q)) || c.type_label.toLowerCase().includes(q) ||
          c.facilities.some(f => f.includes(q))
        );
      }
    }
    if (!camps.length) {
      el.innerHTML = '<div style="text-align:center;padding:60px;color:var(--gray-500);grid-column:1/-1"><div style="font-size:3rem;margin-bottom:16px">😢</div>ไม่พบที่พักที่ตรงกับการค้นหา<br>ลองเปลี่ยนคำค้นหาดู</div>';
      return;
    }
    el.innerHTML = camps.map(c => this.createCampCard(c)).join('');
  },

  renderBlogs() {
    const el = document.getElementById('blogs-grid');
    if (!el) return;
    el.innerHTML = this.blogPosts.filter(b => b.featured).map(b => `
      <article class="blog-card">
        <span class="blog-cat">${b.category}</span>
        <h3>${b.title}</h3>
        <p>${b.excerpt}</p>
        <div class="blog-meta">
          <span>✍️ ${b.author}</span>
          <span>📖 ${b.read_time} นาที</span>
        </div>
      </article>`).join('');
  },

  initSearch() {
    const input = document.getElementById('hero-search');
    const btn = document.getElementById('hero-search-btn');
    if (!input) return;

    const doSearch = () => {
      const q = input.value.trim();
      this.renderAllCamps(q ? { search: q } : null);
      document.getElementById('all-camps')?.scrollIntoView({ behavior:'smooth' });
    };
    btn?.addEventListener('click', doSearch);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });

    document.querySelectorAll('.search-tag').forEach(tag => {
      tag.addEventListener('click', () => { input.value = tag.textContent; doSearch(); });
    });

    document.querySelectorAll('[data-filter-type]').forEach(el => {
      el.addEventListener('click', () => {
        const type = el.dataset.filterType;
        this.renderAllCamps(type === 'all' ? null : { type });
        document.querySelectorAll('[data-filter-type]').forEach(b => b.style.borderColor = 'transparent');
        el.style.borderColor = 'var(--green-500)';
        document.getElementById('all-camps')?.scrollIntoView({ behavior:'smooth' });
      });
    });
  },

  initHeader() {
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => { header?.classList.toggle('scrolled', window.scrollY > 50); });
  },

  createParticles() {
    const container = document.querySelector('.hero-particles');
    if (!container) return;
    for (let i = 0; i < 20; i++) {
      const p = document.createElement('div');
      p.className = 'particle';
      p.style.cssText = `left:${Math.random()*100}%;animation-duration:${8+Math.random()*12}s;animation-delay:${Math.random()*10}s;width:${2+Math.random()*3}px;height:${2+Math.random()*3}px;`;
      container.appendChild(p);
    }
  },

  initStats() {
    const el = document.getElementById('stats-count');
    if (el) el.textContent = this.campsites.length;
    const prov = document.getElementById('stats-provinces');
    if (prov) prov.textContent = [...new Set(this.campsites.map(c => c.location.province))].length;
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
