(function () {
  'use strict';

  var track = document.getElementById('carouselTrack');
  var slides = Array.prototype.slice.call(document.querySelectorAll('.carousel-slide'));
  var thumbs = Array.prototype.slice.call(document.querySelectorAll('.thumb'));
  var prevBtn = document.getElementById('carouselPrev');
  var nextBtn = document.getElementById('carouselNext');
  var counterEl = document.getElementById('carouselCounter');
  var zoomBtn = document.getElementById('carouselZoomBtn');

  var currentIndex = 0;
  var totalSlides = slides.length;

  function updateCarouselUI(index) {
    currentIndex = Math.max(0, Math.min(index, totalSlides - 1));
    counterEl.textContent = (currentIndex + 1) + ' / ' + totalSlides;
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === totalSlides - 1;

    thumbs.forEach(function (thumb, idx) {
      thumb.classList.toggle('is-active', idx === currentIndex);
    });
  }

  function goToSlide(index) {
    var clamped = Math.max(0, Math.min(index, totalSlides - 1));
    var slideWidth = track.clientWidth;
    track.scrollTo({ left: clamped * slideWidth, behavior: 'smooth' });
    updateCarouselUI(clamped);
  }

  prevBtn.addEventListener('click', function () {
    goToSlide(currentIndex - 1);
  });

  nextBtn.addEventListener('click', function () {
    goToSlide(currentIndex + 1);
  });

  thumbs.forEach(function (thumb) {
    thumb.addEventListener('click', function () {
      var idx = Number(thumb.getAttribute('data-index'));
      goToSlide(idx);
    });
  });

  var scrollTimer = null;
  track.addEventListener('scroll', function () {
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(function () {
      var width = track.clientWidth || 1;
      var idx = Math.round(track.scrollLeft / width);
      updateCarouselUI(idx);
    }, 60);
  });

  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToSlide(currentIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToSlide(currentIndex + 1);
    }
  });

  // Lightbox
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxClose = document.getElementById('lightboxClose');
  var lightboxPrev = document.getElementById('lightboxPrev');
  var lightboxNext = document.getElementById('lightboxNext');

  var lightboxGallery = null;
  var lightboxIndex = 0;

  var carouselItems = slides.map(function (slide) {
    var img = slide.querySelector('img');
    return {
      src: img.getAttribute('src'),
      alt: img.getAttribute('alt')
    };
  });

  function renderLightboxItem(src, alt, showNav) {
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightboxCaption.textContent = alt || '';
    lightboxPrev.hidden = !showNav;
    lightboxNext.hidden = !showNav;
    if (showNav) {
      lightboxPrev.disabled = lightboxIndex === 0;
      lightboxNext.disabled = lightboxIndex === lightboxGallery.length - 1;
    }
  }

  function openLightboxSingle(src, alt) {
    lightboxGallery = null;
    renderLightboxItem(src, alt, false);
    lightbox.hidden = false;
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function openLightboxCarousel(index) {
    lightboxGallery = carouselItems;
    lightboxIndex = Math.max(0, Math.min(index, lightboxGallery.length - 1));
    var item = lightboxGallery[lightboxIndex];
    renderLightboxItem(item.src, item.alt, true);
    lightbox.hidden = false;
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.hidden = true;
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function stepLightbox(delta) {
    if (!lightboxGallery) return;
    var next = Math.max(0, Math.min(lightboxIndex + delta, lightboxGallery.length - 1));
    if (next === lightboxIndex) return;
    lightboxIndex = next;
    var item = lightboxGallery[lightboxIndex];
    renderLightboxItem(item.src, item.alt, true);
  }

  slides.forEach(function (slide) {
    slide.addEventListener('click', function () {
      var idx = Number(slide.getAttribute('data-index'));
      openLightboxCarousel(idx);
    });
  });

  zoomBtn.addEventListener('click', function () {
    openLightboxCarousel(currentIndex);
  });

  Array.prototype.slice.call(document.querySelectorAll('[data-lightbox-src]')).forEach(function (btn) {
    btn.addEventListener('click', function () {
      openLightboxSingle(btn.getAttribute('data-lightbox-src'), btn.getAttribute('data-lightbox-alt'));
    });
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightboxPrev.addEventListener('click', function () { stepLightbox(-1); });
  lightboxNext.addEventListener('click', function () { stepLightbox(1); });

  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      stepLightbox(-1);
    } else if (e.key === 'ArrowRight') {
      stepLightbox(1);
    }
  });

  // Pause other video when one starts playing
  var videos = Array.prototype.slice.call(document.querySelectorAll('video'));
  videos.forEach(function (video) {
    video.addEventListener('play', function () {
      videos.forEach(function (other) {
        if (other !== video && !other.paused) {
          other.pause();
        }
      });
    });
  });

  updateCarouselUI(0);
})();
