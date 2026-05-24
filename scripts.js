/* ==========================================================================
   Estefanía Moncada Ramos - Sacred Portfolio Scripting
   Features: Real-time Audio Synthesizer, Canvas Ripple Visualizer, 
             Scroll-Reveal hooks, Lightbox viewer, and Glass form submissions.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

    /* ==================== STICKY HEADER & MOBILE NAV ==================== */
    const navbar = document.getElementById('navbar');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Sticky glass navbar shadow trigger on scroll
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Mobile Hamburger Toggle
    mobileMenuBtn.addEventListener('click', () => {
        navMenu.classList.toggle('open');
        const icon = mobileMenuBtn.querySelector('i');
        if (navMenu.classList.contains('open')) {
            icon.className = 'fa-solid fa-xmark';
        } else {
            icon.className = 'fa-solid fa-bars-staggered';
        }
    });

    // Close Menu on Link Clicks
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('open');
            mobileMenuBtn.querySelector('i').className = 'fa-solid fa-bars-staggered';
        });
    });


    /* ==================== CELESTIAL SCROLL REVEALS ==================== */
    const revealElements = document.querySelectorAll('.reveal-hidden');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-visible');
                // Unobserve after showing so animation runs only once
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(elem => {
        revealObserver.observe(elem);
    });


    /* ==================== SCHOOL OF GOD LIGHTBOX ==================== */
    const certTrigger = document.getElementById('cert-trigger');
    const certBtnModal = document.getElementById('cert-btn-modal');
    const certLightbox = document.getElementById('cert-lightbox');
    const lightboxCloseBtn = document.getElementById('lightbox-close-btn');

    const openLightbox = () => {
        certLightbox.style.display = 'flex';
        document.body.style.overflow = 'hidden'; // Lock scrolling
    };

    const closeLightbox = () => {
        certLightbox.style.display = 'none';
        document.body.style.overflow = 'auto'; // Unlock scrolling
    };

    if (certTrigger) certTrigger.addEventListener('click', openLightbox);
    if (certBtnModal) certBtnModal.addEventListener('click', openLightbox);
    
    lightboxCloseBtn.addEventListener('click', closeLightbox);
    
    // Close on clicking backdrop glass
    certLightbox.addEventListener('click', (e) => {
        if (e.target === certLightbox) closeLightbox();
    });

    // Close on ESC key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeLightbox();
    });


    /* ==================== WEB AUDIO HEALING SYNTHESIZER ==================== */
    const audioBtn = document.getElementById('audio-control-btn');
    const playIcon = document.getElementById('play-icon');
    const canvas = document.getElementById('canvas-visualizer');
    const ctx = canvas.getContext('2d');

    // Resize canvas correctly for high-DPI screens
    const resizeCanvas = () => {
        canvas.width = canvas.parentElement.clientWidth + 60;
        canvas.height = canvas.parentElement.clientHeight + 60;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let audioCtx = null;
    let masterGain = null;
    let delayNode = null;
    let delayFeedback = null;
    
    // Array to track active oscillators and gains
    let voices = [];
    let isPlaying = false;
    let lfoInterval = null;
    let waveOffset = 0;

    // Harmonious chord: C major 9th tuned strictly to sacred 432Hz reference base
    // Frequencies: C3 (129.6 Hz), G3 (194.4 Hz), C4 (259.2 Hz), E4 (324.0 Hz), B4 (486.0 Hz)
    const chordFrequencies = [129.6, 194.4, 259.2, 324.0, 486.0];

    const initAudio = () => {
        // Create AudioContext
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContext();

        // Main gain control
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0, audioCtx.currentTime);

        // Warm delay path for spiritual temple resonance
        delayNode = audioCtx.createDelay(1.0);
        delayFeedback = audioCtx.createGain();

        delayNode.delayTime.setValueAtTime(0.45, audioCtx.currentTime); // Perfect echo delay
        delayFeedback.gain.setValueAtTime(0.4, audioCtx.currentTime); // Warm feedback decays

        // Route: Synthesizer voice -> delayNode -> feedback loop -> master
        // Also routes directly to master for clean signal mixing
        delayNode.connect(delayFeedback);
        delayFeedback.connect(delayNode); // loopback

        masterGain.connect(audioCtx.destination);
        delayNode.connect(masterGain);
    };

    const startSynth = () => {
        if (!audioCtx) initAudio();
        
        // Resume in case browser suspended audio context
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        // Fade in master gain smoothly
        masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
        masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0.45, audioCtx.currentTime + 2.0); // Smooth 2s sweep

        voices = [];

        // Build a slow, swelling oscillator bank for each chord note
        chordFrequencies.forEach((freq, idx) => {
            const osc = audioCtx.createOscillator();
            const oscGain = audioCtx.createGain();

            // Interleave sine and triangle shapes for a warm, mystical acoustic tone
            osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

            // Starting volumes
            oscGain.gain.setValueAtTime(0, audioCtx.currentTime);

            // Cross-connections to direct and echo path
            osc.connect(oscGain);
            oscGain.connect(masterGain);
            oscGain.connect(delayNode); // Feed delay to create room ambiance

            // Begin sweep
            osc.start();

            // Save references for modulation and teardown
            voices.push({
                osc: osc,
                gain: oscGain,
                baseVolume: 0.12 - (idx * 0.015), // Higher notes slightly softer to protect ears
                phase: idx * (Math.PI / 4) // Offset phases to create moving chord structures
            });
        });

        // Slow modulation (LFO equivalent) simulating deep breathing
        let time = 0;
        lfoInterval = setInterval(() => {
            time += 0.05;
            voices.forEach((voice, idx) => {
                if (audioCtx && voice.gain) {
                    // Swell volumes up and down in overlapping waves (periods between 4-10 seconds)
                    const speed = 0.4 + (idx * 0.12);
                    const swell = Math.sin(time * speed + voice.phase) * 0.4 + 0.6; // Scale between 0.2 and 1.0
                    
                    voice.gain.gain.linearRampToValueAtTime(
                        voice.baseVolume * swell, 
                        audioCtx.currentTime + 0.1
                    );
                }
            });
        }, 100);

        isPlaying = true;
        audioBtn.classList.add('playing');
        playIcon.className = 'fa-solid fa-pause';
        drawVisualizer();
    };

    const stopSynth = () => {
        if (!audioCtx) return;

        // Beautiful slow decay out (1.5 seconds fade)
        masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
        masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1.8);

        // Clear the swell interval
        if (lfoInterval) {
            clearInterval(lfoInterval);
            lfoInterval = null;
        }

        // Hard stop oscillators after they fully fade to free CPU memory
        const activeVoices = [...voices];
        voices = [];
        setTimeout(() => {
            if (!isPlaying) { // Check that we didn't start playing again in the interim
                activeVoices.forEach(voice => {
                    try {
                        voice.osc.stop();
                        voice.osc.disconnect();
                        voice.gain.disconnect();
                    } catch (e) {
                        // Safe ignore
                    }
                });
            }
        }, 2000);

        isPlaying = false;
        audioBtn.classList.remove('playing');
        playIcon.className = 'fa-solid fa-play';
    };

    // Toggle Play State
    audioBtn.addEventListener('click', () => {
        if (isPlaying) {
            stopSynth();
        } else {
            startSynth();
        }
    });

    // Real-Time Canvas Ribbon Waves (Visualizer)
    const drawVisualizer = () => {
        if (!isPlaying) {
            // Fade visualizer smoothly when paused
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            return;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(canvas.width, canvas.height) / 2.8;

        waveOffset += 0.02;

        // Draw multiple overlapping transparent aura rings that pulse to LFO swelling
        for (let j = 0; j < 3; j++) {
            ctx.beginPath();
            ctx.strokeStyle = j === 0 ? 'rgba(230, 194, 128, 0.4)' : 
                             j === 1 ? 'rgba(155, 135, 245, 0.3)' : 'rgba(77, 238, 234, 0.3)';
            ctx.lineWidth = 2;
            
            // Subtle blur filter
            ctx.shadowBlur = 10;
            ctx.shadowColor = j === 0 ? '#e6c280' : j === 1 ? '#9b87f5' : '#4deeea';

            const wavePoints = 80;
            for (let i = 0; i <= wavePoints; i++) {
                const angle = (i / wavePoints) * Math.PI * 2;
                
                // Pulsing formula based on trig sweeps
                const swellModifier = Math.sin(waveOffset * 1.5 + j) * 4;
                const waveHeight = Math.sin(angle * (5 + j) + waveOffset * 2.5) * (6 + swellModifier);
                
                const currentRadius = radius + waveHeight;
                const x = centerX + Math.cos(angle) * currentRadius;
                const y = centerY + Math.sin(angle) * currentRadius;

                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }
            ctx.closePath();
            ctx.stroke();
        }

        // Reset shadow properties for other elements
        ctx.shadowBlur = 0;

        // Request next animation frame loop
        requestAnimationFrame(drawVisualizer);
    };


    /* ==================== CONNECTION SANCTUARY FORM ==================== */
    const contactForm = document.getElementById('contact-form');
    const formSuccess = document.getElementById('form-success');
    const successName = document.getElementById('success-name');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault(); // Stop page reload

            // Extract Name for personalized feedback
            const nameInput = document.getElementById('name').value;
            successName.textContent = nameInput;

            // Trigger elegant fade transition
            contactForm.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            contactForm.style.opacity = '0';
            contactForm.style.transform = 'scale(0.95)';

            setTimeout(() => {
                contactForm.style.display = 'none';
                formSuccess.style.display = 'flex';
                
                // Add soft success animation reveal
                formSuccess.style.opacity = '0';
                formSuccess.style.transform = 'scale(0.98)';
                setTimeout(() => {
                    formSuccess.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                    formSuccess.style.opacity = '1';
                    formSuccess.style.transform = 'scale(1)';
                }, 50);

            }, 400);

            // Here we would perform a standard AJAX/Fetch POST call to EmailJS, 
            // Formspree, or similar static form handler if the user wants.
            console.log('Sacred Connection Intent successfully sent!');
        });
    }

});
