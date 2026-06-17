// ==========================================
// STATE & CONFIGURATION
// ==========================================
let currentPage = 1;
const letterText = `My Love,

Happy Birthday to the most beautiful person in my life.

Thank you for every smile, every memory, every laugh, and every moment we've shared together. Life feels brighter because you're in it.

You make ordinary days feel special and difficult days feel easier. Your presence means more to me than words can explain.

On your birthday, I just want you to know how grateful I am to have you in my life.

No matter what happens, you will always hold a special place in my heart.

I hope today brings you as much happiness as you bring into my life.

Happy Birthday, my love.

❤️`;

// Audio & Music Variables
let audioContext;
let synthInterval;
const bgAudio = document.getElementById('bg-audio');
const musicBtn = document.getElementById('music-btn');
let isMusicPlaying = false;

// ==========================================
// CANVAS FLOATING HEARTS
// ==========================================
const canvas = document.getElementById('hearts-canvas');
const ctx = canvas.getContext('2d');

let hearts = [];

function resizeCanvas() {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class Heart {
    constructor() {
        this.reset(true);
    }

    reset(initFromBottom = false) {
        this.x = Math.random() * canvas.width;
        this.y = initFromBottom ? canvas.height + Math.random() * 100 : Math.random() * canvas.height;
        this.size = Math.random() * 15 + 10;
        this.speedY = -(Math.random() * 1.5 + 0.5);
        this.opacity = Math.random() * 0.5 + 0.3;
        this.wiggle = Math.random() * 2;
        this.wiggleSpeed = Math.random() * 0.02 + 0.01;
        this.angle = Math.random() * 360;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.globalAlpha = this.opacity;
        ctx.beginPath();
        // Heart shape drawing path
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-this.size / 2, -this.size / 2, -this.size, 0, 0, this.size);
        ctx.bezierCurveTo(this.size, 0, this.size / 2, -this.size / 2, 0, 0);
        
        ctx.fillStyle = `hsl(${Math.random() * 20 + 340}, 100%, 70%)`; // Pink-red hues
        ctx.fill();
        ctx.restore();
    }

    update() {
        this.y += this.speedY;
        this.angle += this.wiggleSpeed;
        this.x += Math.sin(this.angle) * this.wiggle;

        if (this.y < -this.size || this.x < -this.size || this.x > canvas.width + this.size) {
            this.reset(true);
        }
    }
}

// Sparkle/Burst Particles
class Sparkle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 4 + 2;
        this.vx = Math.cos(angle) * velocity;
        this.vy = Math.sin(angle) * velocity;
        this.size = Math.random() * 6 + 3;
        this.opacity = 1;
        this.decay = Math.random() * 0.02 + 0.015;
        this.hue = Math.random() * 30 + 340;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${this.hue}, 100%, 75%)`;
        ctx.fill();
        ctx.restore();
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.05; // gravity
        this.opacity -= this.decay;
    }
}

let sparkles = [];

// Populate initial hearts
for (let i = 0; i < 25; i++) {
    hearts.push(new Heart());
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    hearts.forEach(heart => {
        heart.update();
        heart.draw();
    });

    for (let i = sparkles.length - 1; i >= 0; i--) {
        sparkles[i].update();
        sparkles[i].draw();
        if (sparkles[i].opacity <= 0) {
            sparkles.splice(i, 1);
        }
    }

    requestAnimationFrame(animate);
}
requestAnimationFrame(animate);

function createBurst(x, y) {
    for (let i = 0; i < 40; i++) {
        sparkles.push(new Sparkle(x, y));
    }
}

// ==========================================
// STATE TRANSITIONS (YES / NO ROUTING)
// ==========================================
function answerQuestion(isYes) {
    // Initialize audio context on first interaction to comply with browser autoplay blocks
    initAudio();

    if (isYes) {
        goToSurprisePage();
    } else {
        goToNextPage();
    }
}

function goToNextPage() {
    const currentSection = document.getElementById(`page-${currentPage}`);
    currentPage++;
    const nextSection = document.getElementById(`page-${currentPage}`);

    if (currentSection && nextSection) {
        currentSection.classList.remove('active');
        setTimeout(() => {
            nextSection.classList.add('active');
        }, 300);
    }
}

function goToSurprisePage() {
    // Hide current question page
    const currentSection = document.getElementById(`page-${currentPage}`);
    if (currentSection) {
        currentSection.classList.remove('active');
    }

    // Show surprise page
    const surpriseSection = document.getElementById('page-surprise');
    surpriseSection.classList.add('active');
    
    // Smooth entrance scrolling & element animations
    setTimeout(() => {
        document.querySelectorAll('.fade-in-up').forEach((el, index) => {
            el.classList.add('animate');
        });
    }, 200);

    // Play Background Music
    playMusic();
}

// ==========================================
// LOVE LETTER TYPEWRITER EFFECT
// ==========================================
let isLetterOpened = false;

function openLetter(envelopeElement) {
    if (isLetterOpened) return;
    isLetterOpened = true;
    
    envelopeElement.classList.add('open');

    // Wait for the opening animations, then slide the paper out and show the letter card
    setTimeout(() => {
        const letterCard = document.getElementById('letter-card');
        envelopeElement.style.display = 'none';
        letterCard.classList.add('visible');
        
        // Start typewriter
        setTimeout(() => {
            typeWriterEffect('typewriter-text', letterText, 45);
        }, 500);
    }, 1200);
}

function typeWriterEffect(elementId, text, speed) {
    const container = document.getElementById(elementId);
    let index = 0;
    
    function type() {
        if (index < text.length) {
            const char = text.charAt(index);
            container.innerHTML += char;
            index++;
            
            // Auto scroll container while typing to prevent text clipping
            const app = document.getElementById('app-container');
            app.scrollTop = app.scrollHeight;

            // Punctuation pause variation for natural reading feel
            let nextSpeed = speed;
            if (char === '.' || char === '?' || char === '!') {
                nextSpeed = speed * 8;
            } else if (char === ',') {
                nextSpeed = speed * 4;
            } else if (char === '\n') {
                nextSpeed = speed * 6;
            }
            
            setTimeout(type, nextSpeed);
        } else {
            // Typing complete: show ending credits and trigger heart burst!
            showEnding();
        }
    }
    type();
}

function showEnding() {
    const ending = document.getElementById('ending-credit');
    ending.classList.add('visible');

    // Smooth scroll to ending
    setTimeout(() => {
        const app = document.getElementById('app-container');
        app.scrollTo({
            top: app.scrollHeight,
            behavior: 'smooth'
        });
    }, 500);

    // Continuous burst particles
    const interval = setInterval(() => {
        const rect = ending.getBoundingClientRect();
        createBurst(rect.left + rect.width / 2, rect.top + rect.height / 2 - window.scrollY);
    }, 800);

    // Clean up after some bursts
    setTimeout(() => clearInterval(interval), 6000);
}

// ==========================================
// PHOTO LIGHTBOX SYSTEM
// ==========================================
function openLightbox(src, captionText) {
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');

    lightboxImg.src = src;
    lightboxCaption.textContent = captionText;
    lightbox.classList.add('active');
}

function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.remove('active');
}

// ==========================================
// MUSIC PLAYER WITH HIGH-QUALITY WEB AUDIO SYNTHESIS
// ==========================================
function initAudio() {
    if (audioContext) return;
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
}

function playMusic() {
    if (isMusicPlaying) return;
    
    // Attempt standard MP3 play
    bgAudio.play().then(() => {
        isMusicPlaying = true;
        musicBtn.classList.add('playing');
    }).catch(err => {
        console.log("Audio MP3 file playback blocked or file missing. Using synthesized romantic piano melody.");
        startRomanticSynthesizer();
        isMusicPlaying = true;
        musicBtn.classList.add('playing');
    });
}

function pauseMusic() {
    if (!isMusicPlaying) return;
    
    bgAudio.pause();
    stopRomanticSynthesizer();
    isMusicPlaying = false;
    musicBtn.classList.remove('playing');
}

musicBtn.addEventListener('click', () => {
    initAudio();
    if (isMusicPlaying) {
        pauseMusic();
    } else {
        playMusic();
    }
});

// Synthesizing a beautiful romantic piano melody using Web Audio API
// Chords: Cmaj7 -> Fmaj7 -> Gsus4 -> Cmaj7
const melody = [
    { note: 60, dur: 0.8 }, { note: 64, dur: 0.8 }, { note: 67, dur: 0.8 }, { note: 71, dur: 0.8 },
    { note: 65, dur: 0.8 }, { note: 69, dur: 0.8 }, { note: 72, dur: 0.8 }, { note: 76, dur: 0.8 },
    { note: 67, dur: 0.8 }, { note: 71, dur: 0.8 }, { note: 74, dur: 0.8 }, { note: 79, dur: 0.8 },
    { note: 60, dur: 0.8 }, { note: 64, dur: 0.8 }, { note: 67, dur: 0.8 }, { note: 71, dur: 0.8 }
];

let melodyIndex = 0;

function startRomanticSynthesizer() {
    if (synthInterval) return;
    
    synthInterval = setInterval(() => {
        if (!audioContext) return;
        
        // Play chord note
        const note = melody[melodyIndex].note;
        playPianoTone(note, 1.2);
        
        // Occasional melody note higher up
        if (Math.random() > 0.4) {
            setTimeout(() => {
                playPianoTone(note + 12, 0.8);
            }, 400);
        }
        
        melodyIndex = (melodyIndex + 1) % melody.length;
    }, 800);
}

function stopRomanticSynthesizer() {
    if (synthInterval) {
        clearInterval(synthInterval);
        synthInterval = null;
    }
}

function playPianoTone(midiNote, duration) {
    if (!audioContext || audioContext.state === 'suspended') return;

    const freq = Math.pow(2, (midiNote - 69) / 12) * 440;
    
    const osc = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    // Mixed waves for piano-like timbre
    osc.type = 'triangle';
    
    // Lowpass filter to make the tone warmer and softer
    const filter = audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, audioContext.currentTime);
    filter.Q.setValueAtTime(1, audioContext.currentTime);

    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    // Soft attack
    gainNode.gain.linearRampToValueAtTime(0.15, audioContext.currentTime + 0.05);
    // Decay/Release
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);

    osc.frequency.setValueAtTime(freq, audioContext.currentTime);
    
    osc.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    osc.start();
    osc.stop(audioContext.currentTime + duration);
}
