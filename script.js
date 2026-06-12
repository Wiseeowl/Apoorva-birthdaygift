/**
 * For Apoorva's Birthday Proposal Website
 * Interactive behaviors, audio controls, runaway buttons, 3D envelope, & canvas confetti
 */

document.addEventListener('DOMContentLoaded', () => {



  // ==========================================================================
  // NAVIGATION SLIDES ENGINE WITH HISTORY ROUTING
  // ==========================================================================
  const slides = document.querySelectorAll('.slide');
  const resetRunawayButtons = [];

  function activateSlide(slideId) {
    const currentSlide = document.querySelector('.slide.active');
    const targetSlide = document.getElementById(slideId);
    
    if (currentSlide) {
      currentSlide.classList.remove('active');
    }
    
    if (targetSlide) {
      // Small timeout to allow transition to occur smoothly
      setTimeout(() => {
        targetSlide.classList.add('active');
        // Handle custom slide enter actions
        if (slideId === 'slide-celebration') {
          startCelebration();
        }
      }, 50);
    }

    // Reset all runaway buttons to their initial styles on any slide transition
    resetRunawayButtons.forEach(reset => reset());
  }

  // Set up hash change routing (handling browser Back/Forward navigation)
  window.addEventListener('hashchange', () => {
    const slideId = window.location.hash.slice(1);
    if (slideId) {
      activateSlide(slideId);
    } else {
      activateSlide('slide-intro');
    }
  });

  // Navigate to slide helper that pushes a new history state
  function goToSlide(slideId) {
    window.location.hash = slideId;
  }

  // Slide 1 Heart Click Handler
  const startBtn = document.getElementById('start-btn');
  startBtn.addEventListener('click', () => {
    goToSlide('slide-q-trust');
  });

  // Handle initial page load
  const initialHash = window.location.hash.slice(1);
  if (initialHash) {
    activateSlide(initialHash);
  } else {
    activateSlide('slide-intro');
    window.history.replaceState(null, '', '#slide-intro');
  }


  // ==========================================================================
  // RUNAWAY BUTTON MECHANICS (Q1, Q2, Q3, Q4, Q5)
  // ==========================================================================
  
  // Q1: Set up runaway button for Trust slide
  setupRunawayButton('trust-no', 'trust-yes', 'trust-container');
  document.getElementById('trust-yes').addEventListener('click', () => {
    goToSlide('slide-q-love');
  });

  // Q2: Set up runaway button for Love slide
  setupRunawayButton('love-no', 'love-yes', 'love-container');
  document.getElementById('love-yes').addEventListener('click', () => {
    goToSlide('slide-q-side');
  });

  // Q3: Set up runaway button for Side of Life slide
  setupRunawayButton('side-no', 'side-yes', 'side-container');
  document.getElementById('side-yes').addEventListener('click', () => {
    goToSlide('slide-q-proud');
  });

  // Q4: Set up runaway button for Proud slide
  setupRunawayButton('proud-no', 'proud-yes', 'proud-container');
  document.getElementById('proud-yes').addEventListener('click', () => {
    goToSlide('slide-q-forever');
  });

  // Q5: Set up runaway button for Forever slide
  setupRunawayButton('forever-no', 'forever-yes', 'forever-container');
  document.getElementById('forever-yes').addEventListener('click', () => {
    goToSlide('slide-gallery');
  });

  /**
   * Runaway button logic that works seamlessly on desktop (hover) and mobile (tap/touch)
   */
  function setupRunawayButton(noBtnId, yesBtnId, containerId) {
    const noBtn = document.getElementById(noBtnId);
    const yesBtn = document.getElementById(yesBtnId);
    const container = document.getElementById(containerId);
    
    let noScale = 1.0;
    let yesScale = 1.0;
    let dodgeCount = 0;
    let originalLeft = null;
    let originalRight = null;
    const originalText = noBtn.textContent;
    
    const funnyPhrases = [
      "No 💔",
      "Wait, try again! 😜",
      "Not this one! 🤭",
      "Click Yes! 👉👈",
      "Nice try! 😂",
      "Almost! 🤫",
      "Error: Try YES! 🥰",
      "No way! 💖",
      "Give up! 💍"
    ];

    function runawayAction(e) {
      // Add custom visual moving animation
      noBtn.classList.add('moving-away');

      const containerRect = container.getBoundingClientRect();
      
      // Calculate original bounds dynamically on first trigger when active and visible
      if (originalLeft === null) {
        const prevTransform = noBtn.style.transform;
        noBtn.style.transform = 'none';
        const btnRect = noBtn.getBoundingClientRect();
        originalLeft = btnRect.left - containerRect.left;
        originalRight = containerRect.right - btnRect.right;
        noBtn.style.transform = prevTransform;
      }

      // Keep teleportation bounds strictly inside the container
      const minX = -originalLeft + 8;
      const maxX = originalRight - 8;
      
      let randomX = Math.random() * (maxX - minX) + minX;
      let randomY = Math.random() * 60 - 30; // Max 30px up or down

      // Shrink No button and grow Yes button for comedic effect
      dodgeCount++;
      if (noScale > 0.45) {
        noScale -= 0.07;
        yesScale += 0.08;
      }

      // Rotate slightly
      const randomRotate = (Math.random() * 30) - 15;

      // Apply transforms
      noBtn.style.transform = `translate3d(${randomX}px, ${randomY}px, 0) scale(${noScale}) rotate(${randomRotate}deg)`;
      yesBtn.style.transform = `scale(${yesScale}) translate3d(0, 0, 0)`;

      // Change button text humorously
      const phraseIndex = Math.min(dodgeCount, funnyPhrases.length - 1);
      noBtn.textContent = funnyPhrases[phraseIndex];
    }

    // Reset button styles and text
    function reset() {
      noScale = 1.0;
      yesScale = 1.0;
      dodgeCount = 0;
      noBtn.style.transform = 'none';
      yesBtn.style.transform = 'none';
      noBtn.textContent = originalText;
    }

    // Register reset handler globally
    resetRunawayButtons.push(reset);

    // Dodging on Desktop (Hover)
    noBtn.addEventListener('mouseenter', runawayAction);
    noBtn.addEventListener('mouseover', runawayAction);
    
    // Dodging on Mobile (Touch/Tap)
    noBtn.addEventListener('touchstart', (e) => {
      e.preventDefault(); // Prevent accidental click triggers on mobile
      runawayAction(e);
    });
    
    noBtn.addEventListener('click', (e) => {
      e.preventDefault();
      runawayAction(e);
    });
  }


  // ==========================================================================
  // POLAROID GALLERY CAROUSEL WITH INTERACTIVE SLIDER
  // ==========================================================================
  const polaroids = document.querySelectorAll('.polaroid');
  const dots = document.querySelectorAll('.dot');
  const galleryRange = document.getElementById('gallery-range');

  // Dynamic aspect ratio adjustments for custom sizing
  function adjustPolaroidRatio(img) {
    if (!img.complete || img.naturalWidth === 0) return;
    const ratio = img.naturalWidth / img.naturalHeight;
    const polaroid = img.closest('.polaroid');
    if (!polaroid) return;
    
    polaroid.classList.remove('is-landscape', 'is-portrait-3-4', 'is-portrait-tall');
    
    if (ratio > 1.2) {
      polaroid.classList.add('is-landscape');
    } else if (ratio < 0.6) {
      polaroid.classList.add('is-portrait-tall');
    } else {
      polaroid.classList.add('is-portrait-3-4');
    }
  }

  document.querySelectorAll('.polaroid img').forEach(img => {
    if (img.complete) {
      adjustPolaroidRatio(img);
    }
    img.addEventListener('load', () => adjustPolaroidRatio(img));
  });
  let currentPhotoIndex = 0;

  function showPhoto(index) {
    polaroids.forEach((card, i) => {
      card.classList.remove('active');
      if (dots[i]) {
        dots[i].classList.remove('active');
      }
      
      if (i === index) {
        card.classList.add('active');
        if (dots[i]) {
          dots[i].classList.add('active');
        }
      }
    });
    currentPhotoIndex = index;

    // Sync input range slider position
    if (galleryRange) {
      galleryRange.value = index;
    }
  }

  // Range Slider Drag Handler
  if (galleryRange) {
    galleryRange.addEventListener('input', (e) => {
      const targetIndex = parseInt(e.target.value);
      showPhoto(targetIndex);
    });
  }

  // Dots click handlers
  dots.forEach(dot => {
    dot.addEventListener('click', (e) => {
      const targetIndex = parseInt(e.target.getAttribute('data-target'));
      showPhoto(targetIndex);
    });
  });

  // Swipe and Tap support for Polaroid stack
  const polaroidDeck = document.getElementById('polaroid-deck');
  let touchStartX = 0;
  let touchStartY = 0;
  let touchEndX = 0;
  let touchEndY = 0;
  let swipeOccurred = false;

  polaroidDeck.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  polaroidDeck.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    
    const diffX = touchEndX - touchStartX;
    const diffY = touchEndY - touchStartY;
    const threshold = 40; // minimum swipe distance in px

    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > threshold) {
      swipeOccurred = true;
      if (diffX < 0) {
        // Swipe left -> next photo
        let nextIndex = (currentPhotoIndex + 1) % polaroids.length;
        showPhoto(nextIndex);
      } else {
        // Swipe right -> previous photo
        let prevIndex = (currentPhotoIndex - 1 + polaroids.length) % polaroids.length;
        showPhoto(prevIndex);
      }
      // Reset swipe flag after a brief delay to let click event handler run and get blocked
      setTimeout(() => {
        swipeOccurred = false;
      }, 50);
    }
  }, { passive: true });

  polaroidDeck.addEventListener('click', (e) => {
    // Block click trigger if a swipe gesture just occurred
    if (swipeOccurred) {
      e.stopPropagation();
      return;
    }
    let nextIndex = (currentPhotoIndex + 1) % polaroids.length;
    showPhoto(nextIndex);
  });

  // Gallery button advances to Slide 7
  const seeMsgBtn = document.getElementById('see-msg-btn');
  seeMsgBtn.addEventListener('click', () => {
    goToSlide('slide-letter');
  });


  // ==========================================================================
  // 3D ENVELOPE / LOVE LETTER
  // ==========================================================================
  const loveEnvelope = document.getElementById('love-envelope');
  const envelopeFlap = document.getElementById('envelope-flap');
  const envelopeInstruction = document.getElementById('envelope-instruction');
  let envelopeOpened = false;

  loveEnvelope.addEventListener('click', (e) => {
    // If the click is on the internal Say Yes button inside the letter paper, don't trigger envelope toggle
    if (e.target.id === 'letter-accept-btn') {
      return;
    }
    
    if (!envelopeOpened) {
      loveEnvelope.classList.add('open');
      loveEnvelope.parentElement.classList.add('open-state');
      envelopeOpened = true;
      envelopeInstruction.textContent = "Click inside to read my message... 💌";
      console.log("3D Envelope opened.");
    }
  });

  // Second Envelope Interaction (Hindi Letter on No)
  const loveEnvelopeNo = document.getElementById('love-envelope-no');
  const envelopeInstructionNo = document.getElementById('envelope-instruction-no');
  let envelopeNoOpened = false;

  if (loveEnvelopeNo) {
    loveEnvelopeNo.addEventListener('click', () => {
      if (!envelopeNoOpened) {
        loveEnvelopeNo.classList.add('open');
        loveEnvelopeNo.parentElement.classList.add('open-state');
        envelopeNoOpened = true;
        if (envelopeInstructionNo) {
          envelopeInstructionNo.textContent = "Click inside to read my message... 💌";
        }
      }
    });
  }

  // Letter Acceptance Button triggers the Celebration Screen directly ( Girlfriend Q & Hindi Letter slides are hidden/bypassed)
  const letterAcceptBtn = document.getElementById('letter-accept-btn');
  letterAcceptBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // Stop envelope click bubble
    goToSlide('slide-celebration');
  });

  // Slide 7.5: Girlfriend Question Page Button Handlers
  const backYes = document.getElementById('back-yes');
  const backNo = document.getElementById('back-no');

  if (backYes) {
    backYes.addEventListener('click', () => {
      goToSlide('slide-celebration');
    });
  }

  if (backNo) {
    backNo.addEventListener('click', () => {
      goToSlide('slide-letter-no');
    });
  }


  // ==========================================================================
  // CANVAS PARTICLES & CELEBRATION ENGINE
  // ==========================================================================
  const canvas = document.getElementById('celebration-canvas');
  const ctx = canvas.getContext('2d');
  
  let animationFrameId;
  let particles = [];
  let hearts = [];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  
  window.addEventListener('resize', resizeCanvas);
  
  // Confetti Particle Blueprint
  class Confetti {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * -50 - 20;
      this.size = Math.random() * 8 + 4;
      this.color = ['#f43f5e', '#ff85a2', '#fbc2eb', '#ffe5ec', '#ffccd5', '#ffe5b4'][Math.floor(Math.random() * 6)];
      this.speedY = Math.random() * 3 + 2;
      this.speedX = Math.random() * 2 - 1;
      this.rotation = Math.random() * 360;
      this.rotationSpeed = Math.random() * 4 - 2;
    }

    update() {
      this.y += this.speedY;
      this.x += this.speedX + Math.sin(this.y / 30) * 0.5; // Wind sway
      this.rotation += this.rotationSpeed;
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate((this.rotation * Math.PI) / 180);
      ctx.fillStyle = this.color;
      ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
      ctx.restore();
    }
  }

  // Rising Love Heart Particle Blueprint
  class FloatingHeart {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = canvas.height + Math.random() * 50 + 20;
      this.size = Math.random() * 15 + 10;
      this.speedY = Math.random() * 1.5 + 1;
      this.speedX = Math.sin(this.y) * 0.3;
      this.opacity = 1;
      this.fadeSpeed = Math.random() * 0.005 + 0.002;
    }

    update() {
      this.y -= this.speedY;
      this.x += Math.sin(this.y / 40) * 0.6;
      this.opacity -= this.fadeSpeed;
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = '#f43f5e';
      
      // Draw smooth SVG path logic for heart shape directly on canvas
      ctx.beginPath();
      const topCurveHeight = this.size * 0.3;
      ctx.moveTo(this.x, this.y + topCurveHeight);
      // Left side curve
      ctx.bezierCurveTo(
        this.x - this.size / 2, this.y - this.size / 6,
        this.x - this.size, this.y + this.size / 3,
        this.x, this.y + this.size
      );
      // Right side curve
      ctx.bezierCurveTo(
        this.x + this.size, this.y + this.size / 3,
        this.x + this.size / 2, this.y - this.size / 6,
        this.x, this.y + topCurveHeight
      );
      
      ctx.fill();
      ctx.restore();
    }
  }

  function loopCelebration() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Spawn new Confetti
    if (particles.length < 120 && Math.random() < 0.4) {
      particles.push(new Confetti());
    }

    // Spawn new Hearts
    if (hearts.length < 35 && Math.random() < 0.15) {
      hearts.push(new FloatingHeart());
    }

    // Render & Clean dead Confetti
    particles.forEach((p, idx) => {
      p.update();
      p.draw();
      if (p.y > canvas.height) {
        particles.splice(idx, 1);
      }
    });

    // Render & Clean dead Hearts
    hearts.forEach((h, idx) => {
      h.update();
      h.draw();
      if (h.y < -30 || h.opacity <= 0) {
        hearts.splice(idx, 1);
      }
    });

    animationFrameId = requestAnimationFrame(loopCelebration);
  }

  function startCelebration() {
    resizeCanvas();
    // Burst initial load of confetti
    for (let i = 0; i < 60; i++) {
      particles.push(new Confetti());
    }
    loopCelebration();
    startCountUpTimer();
  }


  // ==========================================================================
  // RELATIONSHIP DAYS COUNT-UP TIMER (RESTARTS FROM ZERO EACH SESSION)
  // ==========================================================================
  function startCountUpTimer() {
    // Restart from zero every time the page opens
    const startTime = Date.now();

    function updateCounter() {
      const difference = Date.now() - startTime;
      
      // Calculations for Days, Hours, Mins, Seconds
      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const mins = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((difference % (1000 * 60)) / 1000);

      // Pad with zero if needed
      document.getElementById('days-count').textContent = days.toString().padStart(2, '0');
      document.getElementById('hours-count').textContent = hours.toString().padStart(2, '0');
      document.getElementById('mins-count').textContent = mins.toString().padStart(2, '0');
      document.getElementById('secs-count').textContent = secs.toString().padStart(2, '0');
    }

    // Trigger update immediately and then every second
    updateCounter();
    setInterval(updateCounter, 1000);
  }

});
