// ===== Configuration =====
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
    const top = section.offsetTop - 150;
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
  const speed = 50;

  counters.forEach(counter => {
    const updateCount = () => {
      const target = parseInt(counter.getAttribute('data-count'));
      const current = parseInt(counter.innerText);
      const increment = Math.ceil(target / 30);

      if (current < target) {
        counter.innerText = Math.min(current + increment, target);
        setTimeout(updateCount, speed);
      } else {
        counter.innerText = target;
      }
    };

    updateCount();
  });
}

const aboutSection = document.querySelector('.about');
let counterTriggered = false;

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting && !counterTriggered) {
      counterTriggered = true;
      animateCounters();
    }
  });
}, { threshold: 0.3 });

counterObserver.observe(aboutSection);

// ===== Smooth reveal on scroll =====
const revealElements = document.querySelectorAll('.service-card, .dest-card, .contact-item');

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
dateInputs.forEach(input => {
  input.setAttribute('min', today);
});

// ============================================
// Booking.com API Integration
// ============================================

// ---- Hotel Search ----
const hotelForm = document.getElementById('hotelForm');
const bookingSection = document.getElementById('hotel-booking');
let resultsContainer = null;

// Create results container after the form
document.addEventListener('DOMContentLoaded', () => {
  const formEl = document.querySelector('.booking-alt .booking-form');
  const div = document.createElement('div');
  div.id = 'hotelResults';
  div.className = 'hotel-results';
  div.style.cssText = 'display:none; margin-top: 30px;';
  formEl.parentNode.insertBefore(div, formEl.nextSibling);
  resultsContainer = div;
});

hotelForm.addEventListener('submit', async function(e) {
  e.preventDefault();
  const formData = new FormData(this);
  const inputs = this.querySelectorAll('input, select');

  const searchData = {
    query: inputs[0].value,
    checkIn: inputs[1].value,
    checkOut: inputs[2].value,
    guests: inputs[3].value.replace(/[^0-9]/g, '') || '1'
  };

  if (!searchData.query) {
    alert('يرجى إدخال اسم المدينة');
    return;
  }

  // Show loading state
  const btn = this.querySelector('.btn-submit');
  const originalText = btn.innerHTML;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> جاري البحث...';
  btn.disabled = true;

  try {
    const res = await fetch(`${API_BASE}/booking/search?query=${encodeURIComponent(searchData.query)}&checkIn=${searchData.checkIn}&checkOut=${searchData.checkOut}&guests=${searchData.guests}`);
    const data = await res.json();

    if (!data.success) {
      alert(data.error || 'حدث خطأ في البحث');
      return;
    }

    displayHotelResults(data);

  } catch (err) {
    console.error('Search Error:', err);
    alert('تعذر الاتصال بخادم الحجوزات. تأكد من تشغيل الخادم (npm start في مجلد backend)');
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
      <h3><i class="fas fa-hotel"></i> نتائج البحث في ${data.location?.name || 'الوجهة'}</h3>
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

// ---- Featured Destinations ----
async function loadFeaturedHotels() {
  try {
    const res = await fetch(`${API_BASE}/booking/featured`);
    const data = await res.json();

    if (data.success && data.destinations) {
      updateDestinationsWithPrices(data.destinations);
    }
  } catch (err) {
    console.log('Featured hotels unavailable (start backend to enable)');
  }
}

function updateDestinationsWithPrices(destinations) {
  const destCards = document.querySelectorAll('.dest-card');

  destCards.forEach((card, index) => {
    if (!destinations[index]) return;
    const hotels = destinations[index].hotels || [];
    if (hotels.length > 0 && hotels[0].min_total_price) {
      const priceEl = card.querySelector('.dest-price strong');
      if (priceEl) {
        priceEl.textContent = `$${hotels[0].min_total_price}`;
      }
    }
  });
}

// ---- Flight Form ----
document.getElementById('flightForm').addEventListener('submit', function(e) {
  e.preventDefault();
  alert('✅ تم استلام طلب حجز الطيران بنجاح! سنتواصل معك قريباً لتأكيد الحجز.');
});

// ---- Contact Form ----
document.getElementById('contactForm').addEventListener('submit', function(e) {
  e.preventDefault();
  alert('✅ تم إرسال رسالتك بنجاح! سنقوم بالرد عليك في أقرب وقت ممكن.');
});

// ---- Load featured on page load ----
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(loadFeaturedHotels, 1000);
});
