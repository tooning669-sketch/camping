// === Campsite Detail Page ===
const facilityIcons = {
  "ไฟฟ้า":"⚡","ห้องน้ำส่วนตัว":"🚿","ห้องน้ำสะอาด":"🚻","แอร์":"❄️",
  "สระว่ายน้ำ":"🏊","ร้านอาหาร":"🍽️","Wi-Fi":"📶","คาเฟ่":"☕",
  "จุดกางเต็นท์":"⛺","หมูกระทะ":"🥩","จุดชมวิว":"🌄","แพลอยน้ำ":"🛶",
  "กิจกรรมผจญภัย":"🧗","ลานกิจกรรม":"🎪","ล่องแพ":"🚣","มินิบาร์":"🍷",
  "จากุซซี่":"♨️","ลำธาร":"💧","จุดทำอาหาร":"🔥","ศูนย์บริการนักท่องเที่ยว":"ℹ️"
};

const CampsiteDetail = {
  async init() {
    const slug = new URLSearchParams(window.location.search).get('id');
    if (!slug) { window.location.href = 'index.html'; return; }
    let camps = [];
    if (window.CAMP_DATA && window.CAMP_DATA.length) {
      camps = window.CAMP_DATA;
    } else {
      try { const res = await fetch('data/campsites.json'); camps = await res.json(); } catch(e) {}
    }
    const camp = camps.find(c => c.slug === slug);
    if (!camp) { document.getElementById('loading').innerHTML = '<p>❌ ไม่พบที่พักนี้</p><a href="index.html" style="color:var(--green-600)">← กลับหน้าแรก</a>'; return; }
    document.title = `${camp.name_th} | แคมป์ไทย`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', camp.content_body?.replace(/<[^>]*>/g,'').slice(0,160));
    this.render(camp, camps);
  },

  render(camp, allCamps) {
    const main = document.getElementById('campsite-detail');
    const fmt = n => n.toLocaleString('th-TH');
    const mapUrl = `https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d5000!2d${camp.location.lng}!3d${camp.location.lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sth!2sth`;

    main.innerHTML = `
      <nav class="breadcrumb" aria-label="breadcrumb">
        <a href="index.html">🏠 หน้าแรก</a><span>›</span>
        <a href="index.html#all-camps">${camp.type_label}</a><span>›</span>
        <span>${camp.name_th}</span>
      </nav>

      <div class="camp-detail">
        <div class="camp-detail-grid">
          <div class="camp-main">
            <div class="gallery">
              <div class="gallery-main" id="gallery-main">
                <img src="${camp.images[0]}" alt="${camp.name_th}" id="main-img">
              </div>
              ${camp.images.length > 1 ? `<div class="gallery-thumbs">${camp.images.map((img,i) => `<img src="${img}" alt="รูปที่ ${i+1}" class="${i===0?'active':''}" onclick="CampsiteDetail.switchImage('${img}', this)">`).join('')}</div>` : ''}
            </div>

            <div class="rating-line">
              <span class="type-badge">${camp.type_label}</span>
              <span class="rating-badge">⭐ ${camp.rating}</span>
              <span class="rating-text">${camp.review_count} รีวิว</span>
              ${camp.pet_friendly ? '<span class="type-badge" style="background:var(--green-400);color:#fff">🐾 สัตว์เลี้ยงเข้าได้</span>' : ''}
            </div>

            <h1>${camp.name_th}</h1>
            <div class="location-line">📍 ${camp.location.area_label}, ${camp.location.district}, ${camp.location.province}</div>

            <div class="highlights-grid">
              ${camp.highlights.map(h => `<div class="highlight-item">✨ ${h}</div>`).join('')}
            </div>

            <div class="facilities-section">
              <h2>🏠 สิ่งอำนวยความสะดวก</h2>
              <div class="facilities-grid">
                ${camp.facilities.map(f => `<span class="facility-badge">${facilityIcons[f]||'📌'} ${f}</span>`).join('')}
              </div>
            </div>

            <div class="content-section">
              <h2>📝 รีวิวเจาะลึก</h2>
              <div class="content-body">${camp.content_body}</div>
            </div>

            <div class="map-section">
              <h2>📍 แผนที่</h2>
              <div class="map-container">
                <iframe src="${mapUrl}" allowfullscreen loading="lazy" referrerpolicy="no-referrer-when-downgrade" title="แผนที่ ${camp.name_th}"></iframe>
              </div>
            </div>
          </div>

          <aside class="sidebar">
            <div class="booking-card">
              <div class="price-display">
                <div class="label">ราคาเริ่มต้น</div>
                <div class="price">฿${fmt(camp.price_range.min)} <span class="unit">/ คืน</span></div>
                ${camp.price_range.max ? `<div class="label">สูงสุด ฿${fmt(camp.price_range.max)} / คืน</div>` : ''}
              </div>

              <a href="${camp.affiliate_links.trip || '#'}" target="_blank" rel="nofollow sponsored" class="book-btn primary">
                🔖 จองที่พักนี้บน Trip.com
              </a>
              ${camp.affiliate_links.booking ? `<a href="${camp.affiliate_links.booking}" target="_blank" rel="nofollow sponsored" class="book-btn secondary">จองบน Booking.com</a>` : ''}

              <a href="https://www.google.com/maps/dir/?api=1&destination=${camp.location.lat},${camp.location.lng}" target="_blank" class="book-btn secondary">
                🗺️ นำทาง Google Maps
              </a>

              ${camp.gear_affiliate_links?.length ? `
              <div class="gear-section">
                <h3>🎒 อุปกรณ์แนะนำสำหรับที่นี่</h3>
                ${camp.gear_affiliate_links.map(g => `
                  <div class="gear-item">
                    <div>
                      <div class="gear-name">${g.name}</div>
                      <div class="gear-price">฿${fmt(g.price)}</div>
                    </div>
                    <a href="${g.url}" target="_blank" rel="nofollow sponsored">ดูใน ${g.platform === 'shopee' ? 'Shopee' : 'Lazada'} →</a>
                  </div>
                `).join('')}
              </div>` : ''}
            </div>
          </aside>
        </div>
      </div>

      <div class="related-section">
        <h2>🏕️ ที่พักใกล้เคียงที่คุณอาจชอบ</h2>
        <div class="camps-grid">${allCamps.filter(c => c.slug !== camp.slug && c.location.province === camp.location.province).slice(0,3).map(c => App.createCampCard(c)).join('') || allCamps.filter(c => c.slug !== camp.slug).slice(0,3).map(c => App.createCampCard(c)).join('')}</div>
      </div>
    `;

    // Add schema markup
    const schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify({
      "@context":"https://schema.org", "@type":"LodgingBusiness",
      "name": camp.name_th, "description": camp.content_body?.replace(/<[^>]*>/g,'').slice(0,300),
      "address": { "@type":"PostalAddress", "addressLocality": camp.location.district, "addressRegion": camp.location.province, "addressCountry":"TH" },
      "geo": { "@type":"GeoCoordinates", "latitude": camp.location.lat, "longitude": camp.location.lng },
      "priceRange": `฿${camp.price_range.min}-${camp.price_range.max}`,
      "aggregateRating": { "@type":"AggregateRating", "ratingValue": camp.rating, "reviewCount": camp.review_count }
    });
    document.head.appendChild(schema);
  },

  switchImage(src, el) {
    document.getElementById('main-img').src = src;
    document.querySelectorAll('.gallery-thumbs img').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
  }
};

document.addEventListener('DOMContentLoaded', () => CampsiteDetail.init());
