document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // 1. 45-Minute Countdown Timer
  // ==========================================
  const timerHoursBox = document.getElementById('timer-hr');
  const timerMinutesBox = document.getElementById('timer-min');
  const timerSecondsBox = document.getElementById('timer-sec');
  const bannerTimerBox = document.getElementById('banner-timer');

  if (timerMinutesBox || bannerTimerBox || timerHoursBox) {
    const TIMER_DURATION_MS = 45 * 60 * 1000; // 45 minutes
    const STORAGE_KEY = 'crime_key_timer_end_45';

    let endTime = localStorage.getItem(STORAGE_KEY);
    const now = Date.now();

    // If no timer set or timer has already expired, set a new one
    if (!endTime || parseInt(endTime) < now) {
      endTime = now + TIMER_DURATION_MS;
      localStorage.setItem(STORAGE_KEY, endTime.toString());
    } else {
      endTime = parseInt(endTime);
    }

    function updateTimer() {
      const currentNow = Date.now();
      let diff = endTime - currentNow;

      if (diff <= 0) {
        // Reset timer when it expires for demonstration/continuous urgency
        endTime = Date.now() + TIMER_DURATION_MS;
        localStorage.setItem(STORAGE_KEY, endTime.toString());
        diff = TIMER_DURATION_MS;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      // Format digits with leading zeros
      const formattedHr = hours.toString().padStart(2, '0');
      const formattedMin = minutes.toString().padStart(2, '0');
      const formattedSec = seconds.toString().padStart(2, '0');

      // Update Section 5 clock if it exists
      if (timerHoursBox) {
        timerHoursBox.textContent = formattedHr;
      }
      if (timerMinutesBox) {
        timerMinutesBox.textContent = formattedMin;
      }
      if (timerSecondsBox) {
        timerSecondsBox.textContent = formattedSec;
      }

      // Update Sticky Banner clock if it exists
      if (bannerTimerBox) {
        bannerTimerBox.textContent = `${formattedMin}:${formattedSec}`;
      }
    }

    // Run immediately and then every second
    updateTimer();
    const timerInterval = setInterval(updateTimer, 1000);
  }

  // ==========================================
  // 2. Interactive Carousel Slider (Dynamic Loading 1.webp to 22.webp)
  // ==========================================
  const track = document.getElementById('carousel-track-evidencia');
  const carouselOuter = track ? track.closest('.carousel-outer') : null;
  const nextBtn = carouselOuter ? carouselOuter.querySelector('.carousel-nav-btn.next') : null;
  const prevBtn = carouselOuter ? carouselOuter.querySelector('.carousel-nav-btn.prev') : null;
  const dotsContainer = carouselOuter ? carouselOuter.querySelector('.carousel-dots') : null;

  if (track) {
    const totalImages = 22;
    let checkedCount = 0;
    const slidesData = [];

    for (let i = 1; i <= totalImages; i++) {
      const img = new Image();
      img.src = `images/${i}.webp`;

      img.onload = () => {
        const slide = document.createElement('div');
        slide.classList.add('carousel-slide');
        
        const carouselImg = document.createElement('img');
        carouselImg.src = img.src;
        carouselImg.alt = `Evidencia del Caso ${i}`;
        carouselImg.classList.add('carousel-image');
        
        slide.appendChild(carouselImg);
        slidesData.push({ index: i, element: slide });
        
        checkAndInitialize();
      };

      img.onerror = () => {
        checkAndInitialize();
      };
    }

    function checkAndInitialize() {
      checkedCount++;
      if (checkedCount === totalImages) {
        if (slidesData.length === 0) {
          // If no images found, show a placeholder slide so the page isn't broken
          const placeholderSlide = document.createElement('div');
          placeholderSlide.classList.add('carousel-slide');
          placeholderSlide.innerHTML = '<p class="text-muted">Cargando material confidencial...</p>';
          track.appendChild(placeholderSlide);
          return;
        }

        // Sort by index to maintain 1, 2, 3, etc.
        slidesData.sort((a, b) => a.index - b.index);

        // Append to track
        slidesData.forEach(slideInfo => {
          track.appendChild(slideInfo.element);
        });

        // Initialize Carousel functionality
        setupCarousel();
      }
    }

    function setupCarousel() {
      const slides = Array.from(track.querySelectorAll('.carousel-slide'));
      if (slides.length <= 1) {
        // Hide next/prev and dots if there is only 1 slide
        if (nextBtn) nextBtn.style.display = 'none';
        if (prevBtn) prevBtn.style.display = 'none';
        return;
      }

      let currentIndex = 0;
      const slideCount = slides.length;

      // Create dots dynamically
      slides.forEach((_, index) => {
        const dot = document.createElement('button');
        dot.classList.add('carousel-dot');
        if (index === 0) dot.classList.add('active');
        dot.setAttribute('aria-label', `Ir a diapositiva ${index + 1}`);
        dotsContainer.appendChild(dot);
      });

      const dots = Array.from(dotsContainer.querySelectorAll('.carousel-dot'));

      function moveToSlide(index) {
        if (index < 0) {
          currentIndex = slideCount - 1;
        } else if (index >= slideCount) {
          currentIndex = 0;
        } else {
          currentIndex = index;
        }

        track.style.transform = `translateX(-${currentIndex * 100}%)`;

        dots.forEach((dot, dotIdx) => {
          if (dotIdx === currentIndex) {
            dot.classList.add('active');
          } else {
            dot.classList.remove('active');
          }
        });
      }

      dots.forEach((dot, dotIdx) => {
        dot.addEventListener('click', () => {
          moveToSlide(dotIdx);
          resetInterval();
        });
      });

      // Auto-slide every 5 seconds
      let slideInterval = setInterval(() => moveToSlide(currentIndex + 1), 5000);
      function resetInterval() {
        clearInterval(slideInterval);
        slideInterval = setInterval(() => moveToSlide(currentIndex + 1), 5000);
      }

      // Prevent default image drag
      const imgs = track.querySelectorAll('img');
      imgs.forEach(img => img.addEventListener('dragstart', (e) => e.preventDefault()));

      // Touch/Mouse dragging support
      let isDragging = false;
      let startX = 0;
      let endX = 0;

      track.style.cursor = 'grab';

      function handleDragStart(clientX) {
        isDragging = true;
        startX = clientX;
        track.style.cursor = 'grabbing';
        resetInterval();
      }

      function handleDragMove(clientX) {
        if (!isDragging) return;
        endX = clientX;
      }

      function handleDragEnd() {
        if (!isDragging) return;
        isDragging = false;
        track.style.cursor = 'grab';
        
        const threshold = 50;
        const diff = startX - (endX || startX);

        if (Math.abs(diff) > threshold) {
          if (diff > 0) moveToSlide(currentIndex + 1);
          else moveToSlide(currentIndex - 1);
        }
        startX = 0;
        endX = 0;
      }

      track.addEventListener('touchstart', (e) => handleDragStart(e.touches[0].clientX), { passive: true });
      track.addEventListener('touchmove', (e) => handleDragMove(e.touches[0].clientX), { passive: true });
      track.addEventListener('touchend', handleDragEnd);

      track.addEventListener('mousedown', (e) => handleDragStart(e.clientX));
      window.addEventListener('mousemove', (e) => handleDragMove(e.clientX));
      window.addEventListener('mouseup', handleDragEnd);
    }
  }

  // ==========================================
  // 3. FAQ Accordions (Expand/Collapse)
  // ==========================================
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    if (question && answer) {
      question.addEventListener('click', () => {
        const isActive = item.classList.contains('active');

        // Close all other FAQ items (Optional, looks clean)
        faqItems.forEach(otherItem => {
          if (otherItem !== item) {
            otherItem.classList.remove('active');
            const otherAnswer = otherItem.querySelector('.faq-answer');
            if (otherAnswer) otherAnswer.style.maxHeight = null;
          }
        });

        // Toggle active state
        if (isActive) {
          item.classList.remove('active');
          answer.style.maxHeight = null;
        } else {
          item.classList.add('active');
          answer.style.maxHeight = answer.scrollHeight + 'px';
        }
      });
    }
  });

  // ==========================================
  // 4. Smooth Scrolling (Hero CTA)
  // ==========================================
  const ctaButtons = document.querySelectorAll('a[href^="#"]');

  ctaButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = btn.getAttribute('href');
      const targetElement = document.querySelector(targetId);

      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // ==========================================
  // 5. Static Carousel (Shows)
  // ==========================================
  function initStaticCarousel(trackId, dotsId) {
    const track = document.getElementById(trackId);
    const dotsContainer = document.getElementById(dotsId);

    if (!track || !dotsContainer) return;

    const slides = Array.from(track.querySelectorAll('.carousel-slide'));
    if (slides.length <= 1) return;

    let currentIndex = 0;
    const slideCount = slides.length;

    // Create dots
    slides.forEach((_, index) => {
      const dot = document.createElement('button');
      dot.classList.add('carousel-dot');
      if (index === 0) dot.classList.add('active');
      dot.setAttribute('aria-label', `Ir a diapositiva ${index + 1}`);
      dotsContainer.appendChild(dot);
    });

    const dots = Array.from(dotsContainer.querySelectorAll('.carousel-dot'));

    function moveToSlide(index) {
      if (index < 0) {
        currentIndex = slideCount - 1;
      } else if (index >= slideCount) {
        currentIndex = 0;
      } else {
        currentIndex = index;
      }

      track.style.transform = `translateX(-${currentIndex * 100}%)`;

      dots.forEach((dot, dotIdx) => {
        if (dotIdx === currentIndex) dot.classList.add('active');
        else dot.classList.remove('active');
      });
    }

    dots.forEach((dot, dotIdx) => dot.addEventListener('click', () => {
      moveToSlide(dotIdx);
      resetInterval();
    }));

    // Auto-slide every 5 seconds
    let slideInterval = setInterval(() => moveToSlide(currentIndex + 1), 5000);
    function resetInterval() {
      clearInterval(slideInterval);
      slideInterval = setInterval(() => moveToSlide(currentIndex + 1), 5000);
    }

    // Prevent default image drag
    const imgs = track.querySelectorAll('img');
    imgs.forEach(img => img.addEventListener('dragstart', (e) => e.preventDefault()));

    let isDragging = false;
    let startX = 0;
    let endX = 0;

    track.style.cursor = 'grab';

    function handleDragStart(clientX) {
      isDragging = true;
      startX = clientX;
      track.style.cursor = 'grabbing';
      resetInterval();
    }

    function handleDragMove(clientX) {
      if (!isDragging) return;
      endX = clientX;
    }

    function handleDragEnd() {
      if (!isDragging) return;
      isDragging = false;
      track.style.cursor = 'grab';
      
      const threshold = 50;
      const diff = startX - (endX || startX);
      if (Math.abs(diff) > threshold) {
        if (diff > 0) moveToSlide(currentIndex + 1);
        else moveToSlide(currentIndex - 1);
      }
      startX = 0;
      endX = 0;
    }

    track.addEventListener('touchstart', (e) => handleDragStart(e.touches[0].clientX), { passive: true });
    track.addEventListener('touchmove', (e) => handleDragMove(e.touches[0].clientX), { passive: true });
    track.addEventListener('touchend', handleDragEnd);

    track.addEventListener('mousedown', (e) => handleDragStart(e.clientX));
    window.addEventListener('mousemove', (e) => handleDragMove(e.clientX));
    window.addEventListener('mouseup', handleDragEnd);
  }

  initStaticCarousel('carousel-track-shows', 'dots-shows');

  // Hero section silent carousel
  const heroMedia = document.querySelector('.hero-media');
  const heroImages = document.querySelectorAll('.hero-media .hero-image');
  if (heroImages.length > 1 && heroMedia) {
    let currentHeroIdx = 0;
    let heroInterval;

    const switchHeroImage = () => {
      heroImages[currentHeroIdx].classList.remove('active');
      currentHeroIdx = (currentHeroIdx + 1) % heroImages.length;
      heroImages[currentHeroIdx].classList.add('active');
    };

    const startHeroInterval = () => {
      clearInterval(heroInterval);
      heroInterval = setInterval(switchHeroImage, 15000);
    };

    startHeroInterval();

    // Drag logic for hero
    let isDraggingHero = false;
    let startXHero = 0;
    
    const dragStartHero = (clientX) => {
      isDraggingHero = true;
      startXHero = clientX;
      clearInterval(heroInterval);
    };

    const dragEndHero = (clientX) => {
      if (!isDraggingHero) return;
      isDraggingHero = false;
      const diffX = clientX - startXHero;
      
      if (Math.abs(diffX) > 50) {
        switchHeroImage();
      }
      startHeroInterval();
    };

    heroMedia.addEventListener('touchstart', (e) => dragStartHero(e.touches[0].clientX), { passive: true });
    heroMedia.addEventListener('touchend', (e) => dragEndHero(e.changedTouches[0].clientX));
    
    heroMedia.addEventListener('mousedown', (e) => {
      e.preventDefault();
      dragStartHero(e.clientX);
    });
    window.addEventListener('mouseup', (e) => dragEndHero(e.clientX));
  }
});
