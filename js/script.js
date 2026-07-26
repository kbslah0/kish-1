const API_BASE = window.location.origin + '/api';

// ===== Menu Toggle =====
const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');
menuToggle.addEventListener('click', () => {
  menuToggle.classList.toggle('active');
  nav.classList.toggle('open');
});
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    menuToggle.classList.remove('active');
    nav.classList.remove('open');
  });
});

// ===== Active nav link on scroll =====
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');
function updateActiveLink() {
  let current = '';
  sections.forEach(section => {
    const top = section.offsetTop - 200;
    const bottom = top + section.offsetHeight;
    if (window.scrollY >= top && window.scrollY < bottom) {
      current = section.getAttribute('id');
    }
  });
  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href') === `#${current}`) {
      link.classList.add('active');
    }
  });
}
window.addEventListener('scroll', updateActiveLink);

// ===== Header scroll effect =====
const header = document.querySelector('.header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 50);
});

// ===== Scroll to top =====
const scrollTopBtn = document.getElementById('scrollTop');
window.addEventListener('scroll', () => {
  scrollTopBtn.classList.toggle('show', window.scrollY > 500);
});
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===== Counter animation =====
function animateCounters() {
  const counters = document.querySelectorAll('.stat-num');
  counters.forEach(counter => {
    const target = parseInt(counter.getAttribute('data-count'));
    const current = parseInt(counter.innerText);
    const increment = Math.ceil(target / 30);
    if (current < target) {
      counter.innerText = Math.min(current + increment, target);
      setTimeout(() => animateCounters(), 50);
    } else {
      counter.innerText = target;
    }
  });
}

// ===== Smooth reveal on scroll =====
const revealElements = document.querySelectorAll('.service-card, .dest-card, .contact-card, .dash-card, .step-card');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });
revealElements.forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(30px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  revealObserver.observe(el);
});

// ===== Set min date to today =====
const dateInputs = document.querySelectorAll('input[type="date"]');
const today = new Date().toISOString().split('T')[0];
dateInputs.forEach(input => { input.setAttribute('min', today); });

// ===== Toast notification =====
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMessage');
  const icon = toast.querySelector('i');
  icon.className = type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle';
  toast.className = `toast ${type}`;
  toastMsg.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 4000);
}

// ===== Booking Tabs =====
document.querySelectorAll('.booking-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.booking-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const panelId = 'panel-' + tab.dataset.tab;
    document.querySelectorAll('.booking-panel').forEach(p => p.classList.remove('active'));
    document.getElementById(panelId).classList.add('active');
  });
});

// ===== Hero quick booking → scroll to booking =====
function scrollToBooking() {
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
}

// ===== Hotel Search =====
const hotelForm = document.getElementById('hotelForm');
let resultsContainer = null;
document.addEventListener('DOMContentLoaded', () => {
  const formEl = document.querySelector('#panel-hotel .booking-form');
  const div = document.createElement('div');
  div.id = 'hotelResults';
  div.className = 'hotel-results';
  div.style.cssText = 'display:none; margin-top: 24px;';
  const card = formEl.querySelector('.booking-card');
  card.parentNode.insertBefore(div, card.nextSibling);
  resultsContainer = div;
});

hotelForm.addEventListener('submit', async function(e) {
  e.preventDefault();
  const inputs = this.querySelectorAll('input, select');
  const searchData = {
    query: inputs[0].value,
    checkIn: inputs[1].value,
    checkOut: inputs[2].value,
    guests: inputs[3].value.replace(/[^0-9]/g, '') || '1'
  };
  if (!searchData.query) {
    showToast('يرجى إدخال اسم المدينة', 'error');
    return;
  }
  const btn = this.querySelector('.btn-submit') || this.querySelector('.btn-primary');
  const originalText = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري البحث...';
  btn.disabled = true;
  try {
    const res = await fetch(`${API_BASE}/booking/search?query=${encodeURIComponent(searchData.query)}&checkIn=${searchData.checkIn}&checkOut=${searchData.checkOut}&guests=${searchData.guests}`);
    const data = await res.json();
    if (!data.success) {
      showToast(data.error || 'حدث خطأ في البحث', 'error');
      return;
    }
    displayHotelResults(data);
  } catch (err) {
    console.error('Search Error:', err);
    showToast('تعذر الاتصال بخادم الحجوزات', 'error');
  } finally {
    btn.innerHTML = originalText;
    btn.disabled = false;
  }
});

function displayHotelResults(data) {
  if (!resultsContainer) return;
  const hotels = data.hotels?.result || [];
  if (!hotels.length) {
    resultsContainer.innerHTML = '<div class="no-results"><i class="fas fa-search"></i><p>لم يتم العثور على فنادق في هذه الوجهة</p></div>';
    resultsContainer.style.display = 'block';
    return;
  }
  let html = `
    <div class="results-header">
      <h3><i class="fas fa-hotel"></i> نتائج البحث</h3>
      <span class="results-count">${hotels.length} فندق</span>
    </div>
    <div class="hotel-list">
  `;
  hotels.forEach(hotel => {
    const name = hotel.hotel_name_trans || hotel.hotel_name || 'فندق';
    const address = hotel.address_trans || hotel.address || '';
    const city = hotel.city_trans || hotel.city || '';
    const price = hotel.min_total_price || '';
    const currency = hotel.currency_code || 'USD';
    const reviewScore = hotel.review_score || '';
    const reviewText = hotel.review_nr || '';
    const reviewWord = hotel.review_score_word || '';
    const image = hotel.max_photo_url || hotel.main_photo_url || 'https://via.placeholder.com/300x200?text=Hotel';
    const url = hotel.url || `https://www.booking.com/hotel/${hotel.countrycode || 'ae'}/${(hotel.hotel_name || '').toLowerCase().replace(/\s+/g, '-')}.html`;
    const stars = hotel.class || 0;
    html += `
      <div class="hotel-card">
        <div class="hotel-img">
          <img src="${image}" alt="${name}" loading="lazy" onerror="this.src='https://via.placeholder.com/300x200?text=Hotel'">
          ${stars ? `<div class="hotel-stars">${'★'.repeat(Math.round(stars))}</div>` : ''}
        </div>
        <div class="hotel-info">
          <h4>${name}</h4>
          <p class="hotel-location"><i class="fas fa-map-marker-alt"></i> ${address ? address + ', ' : ''}${city}</p>
          ${reviewScore ? `<div class="hotel-rating"><span class="rating-badge">${reviewScore}/10</span> <span>${reviewWord || ''} (${reviewText || ''} تقييم)</span></div>` : ''}
          <div class="hotel-price">
            ${price ? `<span class="price">${currency} ${price}</span>` : '<span class="price">اطلب السعر</span>'}
            <a href="${url}" target="_blank" rel="noopener" class="btn btn-primary btn-sm"><i class="fas fa-external-link-alt"></i> عرض في بوكينغ</a>
          </div>
        </div>
      </div>
    `;
  });
  html += '</div>';
  resultsContainer.innerHTML = html;
  resultsContainer.style.display = 'block';
  resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ===== Flight Form =====
document.getElementById('flightForm').addEventListener('submit', function(e) {
  e.preventDefault();
  showToast('تم استلام طلب حجز الطيران! سنتواصل معك قريباً', 'success');
});

// ===== Contact Form =====
document.getElementById('contactForm').addEventListener('submit', function(e) {
  e.preventDefault();
  showToast('تم إرسال طلب الشراكة بنجاح! سنقوم بالرد عليك قريباً', 'success');
});

// ===== Newsletter =====
document.getElementById('newsletterForm')?.addEventListener('submit', function(e) {
  e.preventDefault();
  showToast('تم الاشتراك في النشرة البريدية بنجاح', 'success');
  this.reset();
});

// ===== Dynamic hero stats count =====
function animateHeroStats() {
  const stats = document.querySelectorAll('.hero-stat h3');
  stats.forEach(stat => {
    const text = stat.textContent;
    const num = parseInt(text.replace(/[^0-9]/g, ''));
    if (!num) return;
    const suffix = text.replace(/[0-9+]/g, '');
    let current = 0;
    const increment = Math.ceil(num / 40);
    const timer = setInterval(() => {
      current += increment;
      if (current >= num) {
        stat.textContent = num + suffix;
        clearInterval(timer);
      } else {
        stat.textContent = current + suffix;
      }
    }, 30);
  });
}

const heroObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateHeroStats();
      heroObserver.disconnect();
    }
  });
}, { threshold: 0.3 });
const heroStats = document.querySelector('.hero-stats');
if (heroStats) heroObserver.observe(heroStats);
