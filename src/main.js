/* ==========================================================================
   iPhone 17 Pro Max Scrollytelling Core Engine
   Combines preloader, G-force HUD simulator, interactive 3D particle systems,
   spatial orbiters, camera playground, AI translators, and Apple climax.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const frameCount = 210;
  const images = [];
  let loadedCount = 0;
  let currentFrame = 0;
  let isMobile = window.innerWidth < 768;

  // DOM Elements Selection
  const canvas = document.getElementById('product-canvas');
  const ctx = canvas.getContext('2d');
  const track = document.getElementById('scrolly-track');
  const nav = document.getElementById('main-nav');
  const navLinks = document.querySelectorAll('.nav-link');
  
  const loaderBar = document.querySelector('.loader-bar');
  const loaderPercent = document.querySelector('.status-percent');
  const loaderOverlay = document.getElementById('loading-overlay');

  // HUD Elements
  const hudGVal = document.querySelector('#hud-gravity .hud-val');
  const hudGBar = document.querySelector('#hud-gravity .hud-bar');
  const hudMagnetic = document.querySelector('#hud-magnetic .hud-val');
  const hudOrbit = document.querySelector('#hud-orbit .hud-val');

  // Animation Lerp coordinates
  let targetProgress = 0;
  let currentProgress = 0;
  const lerpSpeed = 0.08;
  let lastFrameIndex = -1;

  // Mouse coordinate tracker
  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  // Energy ripples pool
  const ripples = [];
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ripples.push(new EnergyRipple(x, y));
  });

  // G-Force simulator database
  let targetGForce = 1.00;
  let currentGForce = 1.00;

  // 1. Image Preloader
  function preloadImages() {
    for (let i = 1; i <= frameCount; i++) {
      const img = new Image();
      const paddedIndex = String(i).padStart(3, '0');
      img.src = `./ezgif-61182e7a25b02303-jpg/ezgif-frame-${paddedIndex}.jpg`;
      
      img.onload = () => {
        handleImageLoad();
      };
      
      img.onerror = () => {
        handleImageLoad(); // Skip bad frames gracefully
      };
      
      images.push(img);
    }
  }

  function handleImageLoad() {
    loadedCount++;
    const percent = Math.round((loadedCount / frameCount) * 100);
    
    if (loaderBar) loaderBar.style.width = `${percent}%`;
    if (loaderPercent) loaderPercent.innerText = `${percent}%`;
    
    if (loadedCount === frameCount) {
      setTimeout(onPreloadComplete, 400);
    }
  }

  function onPreloadComplete() {
    if (loaderOverlay) {
      loaderOverlay.classList.add('fade-out');
    }
    
    resizeCanvas();
    initParticleSystem();
    initScrollEngine();
    initWidgetListeners();
  }

  // 2. Adaptive Rendering
  function resizeCanvas() {
    isMobile = window.innerWidth < 768;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.scale(dpr, dpr);
    drawFrame(currentFrame);
  }

  function drawFrame(frameIndex, overrideAlpha = 1) {
    const img = images[frameIndex];
    if (!img || !img.complete) return;

    ctx.save();
    ctx.globalAlpha = overrideAlpha;

    const imgWidth = 1920;
    const imgHeight = 1080;
    const imgRatio = imgWidth / imgHeight;

    const canvasWidth = window.innerWidth;
    const canvasHeight = window.innerHeight;
    const canvasRatio = canvasWidth / canvasHeight;

    let drawWidth, drawHeight, drawX, drawY;

    if (isMobile) {
      if (canvasRatio > imgRatio) {
        drawWidth = canvasWidth;
        drawHeight = canvasWidth / imgRatio;
      } else {
        drawHeight = canvasHeight;
        drawWidth = canvasHeight * imgRatio;
      }
      const mobileScale = 0.95;
      drawWidth *= mobileScale;
      drawHeight *= mobileScale;
    } else {
      const desktopScale = 0.9;
      if (canvasRatio > imgRatio) {
        drawHeight = canvasHeight * desktopScale;
        drawWidth = drawHeight * imgRatio;
      } else {
        drawWidth = canvasWidth * desktopScale;
        drawHeight = drawWidth / imgRatio;
      }
    }

    drawX = (canvasWidth - drawWidth) / 2;
    drawY = (canvasHeight - drawHeight) / 2;

    // Apply continuous anti-gravity floating drift
    const time = Date.now();
    const driftX = Math.sin(time * 0.001) * 8;
    const driftY = Math.cos(time * 0.0012) * 12;
    const driftRotation = Math.sin(time * 0.0008) * 0.01; // subtle tilt

    ctx.translate(canvasWidth / 2, canvasHeight / 2);
    ctx.rotate(driftRotation);
    ctx.translate(-canvasWidth / 2 + driftX, -canvasHeight / 2 + driftY);

    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
    ctx.restore();
  }

  // 3. 3D Particle System
  const particles = [];
  const particleCount = 130;
  let appleLogoPoints = [];

  class Particle {
    constructor() {
      this.reset();
      // randomize initial y position
      this.y = Math.random() * window.innerHeight;
    }

    reset() {
      this.x = Math.random() * window.innerWidth;
      this.y = window.innerHeight + 10;
      this.z = Math.random() * 2 + 0.3; // depth z-scale
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = -(Math.random() * 0.4 + 0.15); // drift upwards
      this.radius = Math.random() * 1.5 + 0.4;
      this.alpha = Math.random() * 0.5 + 0.2;
      this.color = '#00d6ff';
    }

    update() {
      // If climax Apple Logo formation is active
      if (currentProgress >= 0.935 && appleLogoPoints.length > 0) {
        const index = particles.indexOf(this);
        const target = appleLogoPoints[index % appleLogoPoints.length];
        if (target) {
          const centerX = window.innerWidth / 2;
          const centerY = window.innerHeight / 2 - 30;
          const targetX = centerX + target.x;
          const targetY = centerY + target.y;
          
          this.x += (targetX - this.x) * 0.08;
          this.y += (targetY - this.y) * 0.08;
          this.alpha += (1 - this.alpha) * 0.05;
          return;
        }
      }

      // Standard floating drift
      this.x += this.vx;
      this.y += this.vy * Math.abs(currentGForce);

      // Mouse deflection bubble
      const dx = this.x - mouseX;
      const dy = this.y - mouseY;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 130) {
        const force = (130 - dist) / 130;
        this.x += (dx / dist) * force * 5;
        this.y += (dy / dist) * force * 5;
      }

      // Screen wrapping
      if (this.y < -10 || this.x < -10 || this.x > window.innerWidth + 10) {
        this.reset();
      }
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = this.color;
      ctx.shadowColor = this.color;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius * this.z, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  class EnergyRipple {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.radius = 0;
      this.maxRadius = 260;
      this.speed = 6;
      this.alpha = 1;
    }

    update() {
      this.radius += this.speed;
      this.alpha = Math.max(0, 1 - (this.radius / this.maxRadius));
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.strokeStyle = '#00d6ff';
      ctx.shadowColor = '#00d6ff';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function initParticleSystem() {
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    // Generate coordinate offsets for Apple Logo form in Climax
    // Apple silhouette cardoid equation
    for (let theta = 0; theta < Math.PI * 2; theta += 0.065) {
      const r = 110;
      const x = r * 16 * Math.pow(Math.sin(theta), 3) / 16;
      const y = -r * (13 * Math.cos(theta) - 5 * Math.cos(2*theta) - 2 * Math.cos(3*theta) - Math.cos(4*theta)) / 16;
      appleLogoPoints.push({ x, y: y + 15 });
    }
    // Apple leaf
    for (let t = -1; t <= 1; t += 0.2) {
      const x = 16 * t;
      const y = -90 - (8 - t * t * 8);
      appleLogoPoints.push({ x: x + 10, y: y - 5 });
    }
  }

  // 4. Scroll Tracking Engine
  function initScrollEngine() {
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', resizeCanvas, { passive: true });
    requestAnimationFrame(animationLoop);
  }

  function handleScroll() {
    const trackRect = track.getBoundingClientRect();
    const scrollTop = -trackRect.top;
    const maxScroll = trackRect.height - window.innerHeight;
    
    if (maxScroll <= 0) return;
    
    targetProgress = Math.max(0, Math.min(1, scrollTop / maxScroll));
  }

  function animationLoop() {
    currentProgress += (targetProgress - currentProgress) * lerpSpeed;

    // Clear Canvas with charcoal primary color
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

    // Update ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].update();
      if (ripples[i].alpha <= 0) {
        ripples.splice(i, 1);
      } else {
        ripples[i].draw();
      }
    }

    // 1. Draw Background Particles (depth z < 1.25)
    particles.forEach(p => {
      if (p.z < 1.25) {
        p.update();
        p.draw();
      }
    });

    // 2. Draw Levitating Phone
    // Explodes from 0% -> 40%, floats in exploded 40% -> 80%, reassembles 80% -> 95%
    let frameIndex = 0;
    if (currentProgress < 0.4) {
      frameIndex = Math.round((currentProgress / 0.4) * 105);
    } else if (currentProgress < 0.8) {
      // Oscillate exploded state to feel weightless
      const time = Date.now();
      const osc = Math.round(Math.sin(time * 0.0025) * 2);
      frameIndex = 105 + osc;
    } else if (currentProgress < 0.95) {
      const t = (currentProgress - 0.8) / 0.15;
      frameIndex = Math.round(105 + t * 104);
    } else {
      frameIndex = 209;
    }
    
    // Clamp
    frameIndex = Math.max(0, Math.min(frameCount - 1, frameIndex));
    currentFrame = frameIndex;

    // Climax fade out
    let phoneAlpha = 1;
    if (currentProgress >= 0.935) {
      phoneAlpha = Math.max(0, (0.97 - currentProgress) / 0.035);
    }
    
    drawFrame(currentFrame, phoneAlpha);

    // 3. Draw Foreground Particles (depth z >= 1.25)
    particles.forEach(p => {
      if (p.z >= 1.25) {
        p.update();
        p.draw();
      }
    });

    // Update G-Force stats and visual widgets
    updateGForce(currentProgress);
    updateSections(currentProgress);

    requestAnimationFrame(animationLoop);
  }

  // G-Force HUD Value Interpolations
  function updateGForce(p) {
    if (p < 0.1) {
      targetGForce = 1.00;
    } else if (p >= 0.1 && p < 0.2) {
      targetGForce = 0.50; // Moon G
    } else if (p >= 0.2 && p < 0.55) {
      targetGForce = 0.00; // Zero G space
    } else if (p >= 0.55 && p < 0.82) {
      targetGForce = -0.35; // Repulsion Field
    } else if (p >= 0.82 && p < 0.93) {
      targetGForce = 0.65; // Locking assembly G
    } else {
      targetGForce = 0.00; // Final Void G
    }

    currentGForce += (targetGForce - currentGForce) * 0.06;
    
    if (hudGVal) hudGVal.innerText = `${currentGForce.toFixed(2)} G`;
    if (hudGBar) {
      const percent = Math.round(Math.abs(currentGForce) * 100);
      hudGBar.style.width = `${Math.min(100, percent)}%`;
    }

    // Dynamic magnetic/orbit labels
    if (hudMagnetic) {
      if (Math.abs(currentGForce) < 0.05) {
        hudMagnetic.innerText = "SUSPENDED (100%)";
        hudMagnetic.style.color = '#00d6ff';
      } else if (currentGForce < 0) {
        hudMagnetic.innerText = "REPULSION ACTIVE";
        hudMagnetic.style.color = '#ffb700';
      } else {
        hudMagnetic.innerText = `LOCKED (${Math.round((1 - Math.abs(currentGForce - 1)) * 100)}%)`;
        hudMagnetic.style.color = '#ffffff';
      }
    }

    if (hudOrbit) {
      const floatSpeed = 0.05 + (1 - Math.abs(currentGForce)) * 0.15;
      hudOrbit.innerText = `${floatSpeed.toFixed(2)} m/s`;
    }
  }

  // 5. 18 Sequential Story Beat Transitions
  const storyBeats = [];
  for (let i = 1; i <= 18; i++) {
    storyBeats.push(document.getElementById(`sec-${i}`));
  }

  function updateSections(progress) {
    // Navbar transparencies
    if (progress > 0.01) {
      nav.classList.remove('nav-transparent');
      nav.classList.add('nav-scrolled');
    } else {
      nav.classList.remove('nav-scrolled');
      nav.classList.add('nav-transparent');
    }

    // Spy active navbar item
    updateActiveNavLink(progress);

    // Section duration mapping
    const stepSize = 1 / 18;
    const fadeInDur = 0.025;
    const fadeOutDur = 0.025;

    storyBeats.forEach((el, index) => {
      if (!el) return;
      const beatIndex = index + 1;
      const start = (beatIndex - 1) * stepSize;
      const end = beatIndex * stepSize;

      let opacity = 0;
      let translateY = 30;

      if (progress >= start && progress <= end) {
        const isFirst = (beatIndex === 1);
        const isLast = (beatIndex === 18);

        if (isFirst) {
          if (progress > end - fadeOutDur) {
            const t = (end - progress) / fadeOutDur; // 1 -> 0
            opacity = t;
            translateY = -30 * (1 - t);
          } else {
            opacity = 1;
            translateY = 0;
          }
        } else if (isLast) {
          if (progress < start + fadeInDur) {
            const t = (progress - start) / fadeInDur; // 0 -> 1
            opacity = t;
            translateY = 30 * (1 - t);
          } else {
            opacity = 1;
            translateY = 0;
          }
        } else {
          if (progress < start + fadeInDur) {
            const t = (progress - start) / fadeInDur;
            opacity = t;
            translateY = 30 * (1 - t);
          } else if (progress > end - fadeOutDur) {
            const t = (end - progress) / fadeOutDur;
            opacity = t;
            translateY = -30 * (1 - t);
          } else {
            opacity = 1;
            translateY = 0;
          }
        }
      } else if (progress < start) {
        opacity = 0;
        translateY = 30;
      } else {
        opacity = 0;
        translateY = -30;
      }

      el.style.opacity = opacity;
      el.style.transform = `translateY(${translateY}px) scale(${0.98 + 0.02 * opacity})`;
      
      if (opacity > 0.15) {
        el.style.pointerEvents = 'auto';
        el.classList.add('active');
      } else {
        el.style.pointerEvents = 'none';
        el.classList.remove('active');
      }
    });

    // Specific performance metric triggers
    if (progress >= 0.26 && progress <= 0.33) {
      animatePerformanceGauge(progress);
    }
    if (progress >= 0.54 && progress <= 0.60) {
      animateBatteryLevel(progress);
    }
    if (progress >= 0.375 && progress <= 0.44) {
      animateEcosystemOrbiters();
    }
  }

  function updateActiveNavLink(progress) {
    navLinks.forEach(link => link.classList.remove('active'));
    if (progress < 0.11) {
      document.querySelector('.nav-link[href="#overview"]')?.classList.add('active');
    } else if (progress >= 0.11 && progress < 0.22) {
      document.querySelector('.nav-link[href="#design"]')?.classList.add('active');
    } else if (progress >= 0.22 && progress < 0.88) {
      document.querySelector('.nav-link[href="#engineering"]')?.classList.add('active');
    } else {
      document.querySelector('.nav-link[href="#buy"]')?.classList.add('active');
    }
  }

  // Smooth Navigation clicks
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href');
      const trackHeight = track.offsetHeight;
      const windowHeight = window.innerHeight;
      const maxScroll = trackHeight - windowHeight;
      let targetScroll = 0;
      
      if (targetId === '#overview') {
        targetScroll = 0;
      } else if (targetId === '#design') {
        targetScroll = maxScroll * 0.08;
      } else if (targetId === '#engineering') {
        targetScroll = maxScroll * 0.26;
      } else if (targetId === '#buy') {
        targetScroll = maxScroll * 0.90;
      }
      
      window.scrollTo({
        top: targetScroll,
        behavior: 'smooth'
      });
    });
  });

  // 6. Interactive Widgets Implementation

  // Section 3: Exploded View Hologram Nodes
  const holoNodes = document.querySelectorAll('.holo-node');
  const diagName = document.getElementById('diag-name');
  const diagData = document.getElementById('diag-data');

  const componentStats = {
    "Super Retina XDR": "120Hz LTPO display. 3000 nits peak outdoor brightness. Nanoscale texture glass.",
    "48MP Spatial Camera": "Triple lens arrays with orbital macro shift. F/1.2 electromagnetic aperture.",
    "A18 Pro 3nm Chip": "6-core CPU, 8-core GPU, clocked at 4.2GHz. Thermally coupled structure.",
    "Graphene Battery": "Dual cell solid-state structure. 6000mAh capacity. Zero-G cooling layout."
  };

  holoNodes.forEach(node => {
    node.addEventListener('mouseenter', () => {
      const tag = node.querySelector('.holo-tag').innerText;
      if (diagName) diagName.innerText = tag;
      if (diagData) diagData.innerText = componentStats[tag] || "Telematic connection stable.";
      node.style.color = '#00d6ff';
    });
    node.addEventListener('mouseleave', () => {
      node.style.color = '';
    });
  });

  // Section 4: Day/Night Slider Widget
  const slider = document.querySelector('.slider-handle');
  const nightWrap = document.querySelector('.slider-night-wrap');
  const sliderContainer = document.querySelector('.slider-container');
  const nightImg = document.querySelector('.night-img');
  let isDraggingSlider = false;

  if (slider && sliderContainer) {
    const handleMove = (clientX) => {
      const rect = sliderContainer.getBoundingClientRect();
      const x = clientX - rect.left;
      const pct = Math.max(0, Math.min(100, (x / rect.width) * 100));
      slider.style.left = `${pct}%`;
      if (nightWrap) nightWrap.style.width = `${100 - pct}%`;
    };

    slider.addEventListener('mousedown', () => isDraggingSlider = true);
    window.addEventListener('mouseup', () => isDraggingSlider = false);
    window.addEventListener('mousemove', (e) => {
      if (isDraggingSlider) handleMove(e.clientX);
    });

    // Mobile touch
    slider.addEventListener('touchstart', () => isDraggingSlider = true);
    window.addEventListener('touchend', () => isDraggingSlider = false);
    window.addEventListener('touchmove', (e) => {
      if (isDraggingSlider && e.touches[0]) handleMove(e.touches[0].clientX);
    });
  }

  // Zoom controls in Camera Section
  const zoomBtns = document.querySelectorAll('.zoom-btn');
  const dayImg = document.querySelector('.day-img');

  zoomBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      zoomBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const zoom = btn.getAttribute('data-zoom');
      
      let scale = 1.0;
      if (zoom === '2x') scale = 1.4;
      if (zoom === '10x') scale = 2.2;

      if (dayImg) dayImg.style.transform = `scale(${scale})`;
      if (nightImg) nightImg.style.transform = `scale(${scale})`;
      
      // Dynamic shift
      if (diagName) {
        diagName.innerText = `Camera Zoom: ${zoom}`;
        diagData.innerText = `Active magnification layer. Stabilized focal lengths. F/1.4 zoom distortion normal.`;
      }
    });
  });

  // Section 5: AI Translator Rewrite
  const aiInput = document.getElementById('ai-input');
  const aiOutput = document.getElementById('ai-output');
  const aiBtn = document.getElementById('ai-rewrite-btn');
  const siriWaves = document.querySelectorAll('.siri-wave');

  const rawResponses = {
    "tell him i will be late": "Hi, I am running slightly behind schedule today. I will arrive shortly. Thanks for your patience.",
    "cancel dinner plans": "Apologies, but I must cancel our dinner arrangements for tonight. Let's look into rescheduling next week.",
    "tell my boss i am sick": "Good morning. I am feeling unwell today and will be unable to log in. I will keep you updated on my recovery.",
  };

  if (aiBtn) {
    aiBtn.addEventListener('click', () => {
      const raw = aiInput.value.trim().toLowerCase();
      siriWaves.forEach(w => w.classList.add('active'));
      
      if (aiOutput) aiOutput.innerText = "Analyzing semantic structure...";
      
      setTimeout(() => {
        let clean = rawResponses[raw];
        if (!clean) {
          clean = raw ? `Apple Intelligence optimized: "${aiInput.value}." Siri context models active.` : "Please enter some text above to parse.";
        }
        
        if (aiOutput) aiOutput.innerText = clean;
        siriWaves.forEach(w => w.classList.remove('active'));
      }, 900);
    });
  }

  // Section 6: Performance Gauge (TFLOPS dial)
  const gaugeCanvas = document.getElementById('gauge-canvas');
  let currentTflops = 0;
  
  function animatePerformanceGauge(progress) {
    if (!gaugeCanvas) return;
    const pct = (progress - 0.26) / 0.07; // 0 -> 1
    const targetTflops = Math.max(0, Math.min(10.4, pct * 10.4));
    
    currentTflops += (targetTflops - currentTflops) * 0.15;
    
    const valText = document.getElementById('gauge-val');
    if (valText) valText.innerText = currentTflops.toFixed(1);

    const gCtx = gaugeCanvas.getContext('2d');
    gCtx.clearRect(0, 0, 160, 160);

    // Draw dial track
    gCtx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    gCtx.lineWidth = 10;
    gCtx.lineCap = 'round';
    gCtx.beginPath();
    gCtx.arc(80, 80, 65, Math.PI * 0.8, Math.PI * 2.2);
    gCtx.stroke();

    // Draw active speedometer speed
    const fillEnd = Math.PI * 0.8 + (currentTflops / 10.4) * (Math.PI * 1.4);
    const grad = gCtx.createLinearGradient(0, 80, 160, 80);
    grad.addColorStop(0, '#0050ff');
    grad.addColorStop(1, '#00d6ff');
    
    gCtx.strokeStyle = grad;
    gCtx.shadowColor = '#00d6ff';
    gCtx.shadowBlur = 8;
    gCtx.beginPath();
    gCtx.arc(80, 80, 65, Math.PI * 0.8, fillEnd);
    gCtx.stroke();
    gCtx.shadowBlur = 0;
  }

  // Section 7: Spatial Audio Waves
  const playAudioBtn = document.getElementById('play-audio-btn');
  const audioBars = document.querySelectorAll('.audio-bar');
  let audioCtx = null;
  let oscillator = null;
  let isPlayingAudio = false;

  if (playAudioBtn) {
    playAudioBtn.addEventListener('click', () => {
      if (isPlayingAudio) {
        // Stop audio
        if (oscillator) {
          oscillator.stop();
          oscillator.disconnect();
          oscillator = null;
        }
        audioBars.forEach(b => b.classList.remove('playing'));
        playAudioBtn.innerText = "Play Sound Field";
        isPlayingAudio = false;
      } else {
        // Initialize synthesized audio field
        if (!audioCtx) {
          audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        // Low resonant hover sine hum
        oscillator.type = 'sine';
        oscillator.frequency.value = 140; 
        
        gainNode.gain.setValueAtTime(0.06, audioCtx.currentTime); // low safety volume
        
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.start();
        
        audioBars.forEach(b => b.classList.add('playing'));
        playAudioBtn.innerText = "Mute Sound Field";
        isPlayingAudio = true;
      }
    });
  }

  // Section 8: Ecosystem Satellite Orbiters
  const satellites = document.querySelectorAll('.eco-satellite');
  const ecoDesc = document.querySelector('#eco-description-box p');

  const satelliteDetails = {
    "Apple Watch": "Auto Unlock unlocks your phone when in close proximity. Shared activity metrics.",
    "AirPods Pro": "Dual-ear spatial handoff. Seamless switching between MacBook and iPhone.",
    "MacBook Pro": "Virtual Screen projection overlays desktop workspace onto iPhone 17 screen spaces.",
    "iPad Pro": "Sidecar continuity clipboard allows real-time copy and paste from tablet to device.",
    "Apple Vision Pro": "Dual spatial rendering streams 3D holographic workspace models instantly."
  };

  satellites.forEach((sat, index) => {
    sat.addEventListener('mouseenter', () => {
      const name = sat.getAttribute('data-name');
      if (ecoDesc) ecoDesc.innerText = satelliteDetails[name];
      sat.style.borderColor = '#00d6ff';
    });
    sat.addEventListener('mouseleave', () => {
      sat.style.borderColor = '';
    });
  });

  function animateEcosystemOrbiters() {
    const time = Date.now() * 0.0007;
    const centerX = 0;
    const centerY = 0;
    
    satellites.forEach((sat, index) => {
      const offset = index * (Math.PI * 2 / satellites.length);
      const angle = time + offset;
      
      // Elliptical coordinates
      const rx = isMobile ? 120 : 220;
      const ry = isMobile ? 50 : 80;
      
      const x = centerX + Math.cos(angle) * rx;
      const y = centerY + Math.sin(angle) * ry;
      
      // Calculate 3D scale based on depth Y
      const scale = 0.8 + (Math.sin(angle) + 1) * 0.15; // Y controls back/front scale
      const opacity = 0.5 + (Math.sin(angle) + 1) * 0.25;
      const zIndex = Math.sin(angle) > 0 ? 30 : 1; // zIndex swap
      
      sat.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      sat.style.opacity = opacity;
      sat.style.zIndex = zIndex;
    });
  }

  // Section 9: Color Configurator (tint overlays)
  const swatches = document.querySelectorAll('.color-swatch');
  const colorLabel = document.getElementById('color-label');

  const titaniumDescriptions = {
    "black": "Titanium Black — Micro-blasted dark space alloys.",
    "natural": "Natural Titanium — Raw space-capsule industrial gold.",
    "white": "White Titanium — Polished orbital satin reflective finish.",
    "desert": "Desert Titanium — Warm sand dunes thermal oxidation shade."
  };

  swatches.forEach(sw => {
    sw.addEventListener('click', () => {
      swatches.forEach(s => s.classList.remove('active'));
      sw.classList.add('active');
      const color = sw.getAttribute('data-color');
      
      if (colorLabel) colorLabel.innerText = titaniumDescriptions[color];

      // Shift canvas filter coloring to represent color shades
      if (color === 'black') canvas.style.filter = '';
      if (color === 'natural') canvas.style.filter = 'sepia(0.24) brightness(0.92) contrast(1.1)';
      if (color === 'white') canvas.style.filter = 'brightness(1.28) contrast(0.95)';
      if (color === 'desert') canvas.style.filter = 'sepia(0.42) saturate(1.1) brightness(0.95)';
      
      // Update buy step choice
      const choiceBtn = document.querySelector(`.choice-btn[data-choice="${color === 'white' || color === 'desert' ? 'Natural' : 'Black'}"]`);
      if (choiceBtn) choiceBtn.click();
    });
  });

  // Section 11: Battery Level Fill animation
  const batteryFill = document.querySelector('.battery-fill');
  const batteryPctText = document.querySelector('.battery-percent');
  
  function animateBatteryLevel(progress) {
    if (!batteryFill) return;
    const pct = (progress - 0.54) / 0.065; // 0 -> 1
    const chargeVal = Math.max(0, Math.min(100, Math.round(pct * 100)));
    
    batteryFill.style.width = `${chargeVal}%`;
    if (batteryPctText) batteryPctText.innerText = `${chargeVal}%`;

    const statusText = document.getElementById('charge-status');
    if (statusText) {
      if (chargeVal >= 100) {
        statusText.innerText = "LOCK MAGNETIC STABLE";
        statusText.style.color = '#00d6ff';
      } else {
        statusText.innerText = "GRAVITATIONAL INDUCTION CHARGING";
        statusText.style.color = '';
      }
    }
  }

  // Section 13: Trade-In Credit Calculator
  const tradeSelect = document.getElementById('trade-model');
  const tradeValText = document.getElementById('trade-credit-val');

  if (tradeSelect) {
    tradeSelect.addEventListener('change', () => {
      const credit = parseInt(tradeSelect.value) || 0;
      if (tradeValText) tradeValText.innerText = `$${credit}`;
      
      // Update check summary
      const finalPrice = 1199 - credit;
      const totalSpan = document.getElementById('price-total');
      if (totalSpan) totalSpan.innerText = `$${finalPrice}`;
      
      updateCheckoutSummary();
    });
  }

  // Section 14: Storage Options
  const priceOptions = document.querySelectorAll('.option-block');
  let currentStoragePrice = 1199;

  priceOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      priceOptions.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      const base = parseInt(opt.getAttribute('data-price')) || 1199;
      
      const credit = parseInt(tradeSelect.value) || 0;
      currentStoragePrice = base;
      
      const totalSpan = document.getElementById('price-total');
      if (totalSpan) totalSpan.innerText = `$${base - credit}`;

      updateCheckoutSummary();
    });
  });

  // Section 17: Step checkout manager
  const stepIndicators = document.querySelectorAll('.step-indicator');
  const checkoutPrevBtn = document.getElementById('checkout-prev-btn');
  const checkoutNextBtn = document.getElementById('checkout-next-btn');
  const choiceBtns = document.querySelectorAll('.choice-btn');
  
  let currentCheckoutStep = 1;
  let chosenColor = "Black";
  let chosenStorage = "256";

  choiceBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Find siblings and clean
      const parent = btn.parentElement;
      parent.querySelectorAll('.choice-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const choice = btn.getAttribute('data-choice');
      if (choice === 'Black' || choice === 'Natural') {
        chosenColor = choice;
      } else {
        chosenStorage = choice;
      }
      
      updateCheckoutSummary();
    });
  });

  function updateCheckoutSummary() {
    const summaryText = document.getElementById('checkout-summary-text');
    if (summaryText) {
      summaryText.innerText = `iPhone 17 Pro Max • Titanium ${chosenColor} • ${chosenStorage}GB • Trade-in Discount Active`;
    }
  }

  if (checkoutNextBtn) {
    checkoutNextBtn.addEventListener('click', () => {
      if (currentCheckoutStep < 3) {
        document.getElementById(`step-content-${currentCheckoutStep}`).classList.add('hidden');
        currentCheckoutStep++;
        document.getElementById(`step-content-${currentCheckoutStep}`).classList.remove('hidden');
        
        stepIndicators.forEach(ind => ind.classList.remove('active'));
        document.querySelector(`.step-indicator[data-step="${currentCheckoutStep}"]`).classList.add('active');
        
        if (checkoutPrevBtn) checkoutPrevBtn.classList.remove('hidden');
        if (currentCheckoutStep === 3) {
          checkoutNextBtn.classList.add('hidden');
        }
      }
    });
  }

  if (checkoutPrevBtn) {
    checkoutPrevBtn.addEventListener('click', () => {
      if (currentCheckoutStep > 1) {
        document.getElementById(`step-content-${currentCheckoutStep}`).classList.add('hidden');
        currentCheckoutStep--;
        document.getElementById(`step-content-${currentCheckoutStep}`).classList.remove('hidden');
        
        stepIndicators.forEach(ind => ind.classList.remove('active'));
        document.querySelector(`.step-indicator[data-step="${currentCheckoutStep}"]`).classList.add('active');
        
        if (currentCheckoutStep === 1) {
          checkoutPrevBtn.classList.add('hidden');
        }
        checkoutNextBtn.classList.remove('hidden');
      }
    });
  }

  // Final summary checkout button click
  const finalizeBtn = document.getElementById('final-checkout-btn');
  if (finalizeBtn) {
    finalizeBtn.addEventListener('click', () => {
      alert("Order Telemetry Dispatched! Your iPhone 17 Pro Max is scheduled for anti-gravity transport.");
    });
  }

  // Start preloading process
  preloadImages();
});
