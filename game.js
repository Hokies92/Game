/**
 * NEXUS QUEST - Premium Gaming Experience
 * Interactive Game Logic & Visual Effects
 */

// ==========================================
// GAME STATE
// ==========================================

const gameState = {
    currentSlide: 1,
    selectedCharacter: null,
    selectedWorld: null,
    score: 0,
    round: 1,
    totalRounds: 5,
    health: 100,
    timer: 30,
    timerInterval: null,
    isPlaying: false,
    questionsAnswered: 0,
    correctAnswers: 0,
    totalTime: 0,
    bestStreak: 0,
    currentStreak: 0,
    powerUps: {
        fiftyFifty: 2,
        skip: 1,
        extraTime: 2
    },
    settings: {
        sfx: true,
        music: true,
        particles: true,
        difficulty: 'normal'
    }
};

// ==========================================
// QUESTIONS DATABASE
// ==========================================

const questions = {
    cyber: [
        {
            question: "What is the primary purpose of a firewall in network security?",
            answers: [
                "To increase internet speed",
                "To monitor and filter network traffic",
                "To store backup data",
                "To compress files automatically"
            ],
            correct: 1,
            type: "SECURITY"
        },
        {
            question: "Which programming language is known as the backbone of the web?",
            answers: [
                "Python",
                "JavaScript",
                "Java",
                "Ruby"
            ],
            correct: 1,
            type: "CODING"
        },
        {
            question: "What does CPU stand for?",
            answers: [
                "Central Processing Unit",
                "Computer Personal Unit",
                "Central Program Utility",
                "Core Processing Unit"
            ],
            correct: 0,
            type: "HARDWARE"
        },
        {
            question: "Which protocol is used for secure data transmission over the web?",
            answers: [
                "HTTP",
                "FTP",
                "HTTPS",
                "SMTP"
            ],
            correct: 2,
            type: "NETWORKING"
        },
        {
            question: "What is the smallest unit of digital information?",
            answers: [
                "Byte",
                "Kilobyte",
                "Bit",
                "Megabyte"
            ],
            correct: 2,
            type: "FUNDAMENTALS"
        }
    ],
    cosmos: [
        {
            question: "What is the nearest star to Earth?",
            answers: [
                "Proxima Centauri",
                "The Sun",
                "Alpha Centauri",
                "Sirius"
            ],
            correct: 1,
            type: "ASTRONOMY"
        },
        {
            question: "How many planets are in our solar system?",
            answers: [
                "7",
                "8",
                "9",
                "10"
            ],
            correct: 1,
            type: "SOLAR SYSTEM"
        },
        {
            question: "What is the largest planet in our solar system?",
            answers: [
                "Saturn",
                "Neptune",
                "Jupiter",
                "Uranus"
            ],
            correct: 2,
            type: "PLANETS"
        },
        {
            question: "What is a light-year?",
            answers: [
                "Time it takes light to travel around Earth",
                "Distance light travels in one year",
                "Speed of light per hour",
                "Brightness of a star"
            ],
            correct: 1,
            type: "PHYSICS"
        },
        {
            question: "What galaxy do we live in?",
            answers: [
                "Andromeda",
                "Triangulum",
                "Milky Way",
                "Messier 87"
            ],
            correct: 2,
            type: "GALAXIES"
        }
    ],
    mystic: [
        {
            question: "In mythology, who is the Greek god of the sea?",
            answers: [
                "Zeus",
                "Hades",
                "Poseidon",
                "Apollo"
            ],
            correct: 2,
            type: "MYTHOLOGY"
        },
        {
            question: "What legendary creature is said to guard treasures?",
            answers: [
                "Phoenix",
                "Dragon",
                "Unicorn",
                "Griffin"
            ],
            correct: 1,
            type: "CREATURES"
        },
        {
            question: "In tarot, how many cards are in a standard deck?",
            answers: [
                "52",
                "72",
                "78",
                "108"
            ],
            correct: 2,
            type: "ARCANA"
        },
        {
            question: "What is the philosopher's stone said to create?",
            answers: [
                "Diamonds",
                "Gold",
                "Silver",
                "Platinum"
            ],
            correct: 1,
            type: "ALCHEMY"
        },
        {
            question: "Which ancient wonder was located in Egypt?",
            answers: [
                "Hanging Gardens",
                "Colossus of Rhodes",
                "Great Pyramid of Giza",
                "Temple of Artemis"
            ],
            correct: 2,
            type: "ANCIENT"
        }
    ]
};

// ==========================================
// PARTICLE SYSTEM
// ==========================================

class ParticleSystem {
    constructor() {
        this.canvas = document.getElementById('particles');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.isRunning = true;

        this.resize();
        this.init();
        this.animate();

        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    init() {
        const particleCount = Math.min(100, Math.floor((this.canvas.width * this.canvas.height) / 15000));

        for (let i = 0; i < particleCount; i++) {
            this.particles.push(this.createParticle());
        }
    }

    createParticle() {
        return {
            x: Math.random() * this.canvas.width,
            y: Math.random() * this.canvas.height,
            vx: (Math.random() - 0.5) * 0.5,
            vy: (Math.random() - 0.5) * 0.5,
            radius: Math.random() * 2 + 1,
            opacity: Math.random() * 0.5 + 0.2,
            hue: Math.random() * 60 + 180 // Cyan to purple range
        };
    }

    animate() {
        if (!this.isRunning || !gameState.settings.particles) {
            requestAnimationFrame(() => this.animate());
            return;
        }

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // Update and draw particles
        this.particles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;

            // Wrap around edges
            if (particle.x < 0) particle.x = this.canvas.width;
            if (particle.x > this.canvas.width) particle.x = 0;
            if (particle.y < 0) particle.y = this.canvas.height;
            if (particle.y > this.canvas.height) particle.y = 0;

            // Draw particle
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            this.ctx.fillStyle = `hsla(${particle.hue}, 70%, 60%, ${particle.opacity})`;
            this.ctx.fill();
        });

        // Draw connections
        this.drawConnections();

        requestAnimationFrame(() => this.animate());
    }

    drawConnections() {
        const maxDistance = 150;

        for (let i = 0; i < this.particles.length; i++) {
            for (let j = i + 1; j < this.particles.length; j++) {
                const dx = this.particles[i].x - this.particles[j].x;
                const dy = this.particles[i].y - this.particles[j].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < maxDistance) {
                    const opacity = (1 - distance / maxDistance) * 0.2;
                    this.ctx.beginPath();
                    this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                    this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                    this.ctx.strokeStyle = `rgba(6, 182, 212, ${opacity})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.stroke();
                }
            }
        }
    }
}

// ==========================================
// SLIDE NAVIGATION
// ==========================================

function goToSlide(slideNumber) {
    const currentSlideEl = document.querySelector('.slide.active');
    const targetSlideEl = document.getElementById(`slide-${slideNumber}`);

    if (!targetSlideEl || currentSlideEl === targetSlideEl) return;

    // Add exit animation to current slide
    if (currentSlideEl) {
        currentSlideEl.classList.add('exit');
        currentSlideEl.classList.remove('active');
    }

    // Show target slide
    setTimeout(() => {
        if (currentSlideEl) {
            currentSlideEl.classList.remove('exit');
        }
        targetSlideEl.classList.add('active');
        gameState.currentSlide = slideNumber;
        updateProgressIndicator();

        // Trigger slide-specific animations
        onSlideEnter(slideNumber);
    }, 300);

    playSound('whoosh');
}

function nextSlide() {
    if (gameState.currentSlide < 6) {
        goToSlide(gameState.currentSlide + 1);
    }
}

function prevSlide() {
    if (gameState.currentSlide > 1) {
        goToSlide(gameState.currentSlide - 1);
    }
}

function updateProgressIndicator() {
    document.querySelectorAll('.progress-dot').forEach((dot, index) => {
        dot.classList.toggle('active', index + 1 === gameState.currentSlide);
    });
}

function onSlideEnter(slideNumber) {
    switch (slideNumber) {
        case 1:
            animateStats();
            break;
        case 4:
            if (!gameState.isPlaying) {
                startGame();
            }
            break;
        case 5:
            showResults();
            createConfetti();
            break;
    }
}

// ==========================================
// STAT COUNTER ANIMATION
// ==========================================

function animateStats() {
    const statValues = document.querySelectorAll('.stat-value[data-count]');

    statValues.forEach(stat => {
        const target = parseInt(stat.dataset.count);
        const duration = 2000;
        const start = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - start;
            const progress = Math.min(elapsed / duration, 1);

            // Easing function
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(eased * target);

            stat.textContent = current.toLocaleString();

            if (progress < 1) {
                requestAnimationFrame(update);
            }
        }

        requestAnimationFrame(update);
    });
}

// ==========================================
// CHARACTER SELECTION
// ==========================================

function initCharacterSelection() {
    const cards = document.querySelectorAll('.character-card');
    const continueBtn = document.getElementById('char-continue');

    cards.forEach(card => {
        card.addEventListener('click', () => {
            cards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            gameState.selectedCharacter = card.dataset.character;
            continueBtn.disabled = false;

            playSound('select');

            // Update player info
            updatePlayerInfo();
        });
    });
}

function updatePlayerInfo() {
    const characters = {
        warrior: { name: 'TITAN', icon: '⚔️' },
        mage: { name: 'ARCANA', icon: '🔮' },
        rogue: { name: 'SHADOW', icon: '🗡️' }
    };

    const char = characters[gameState.selectedCharacter];
    if (char) {
        document.getElementById('player-name').textContent = char.name;
        document.getElementById('player-avatar').textContent = char.icon;
    }
}

// ==========================================
// WORLD SELECTION
// ==========================================

function initWorldSelection() {
    const cards = document.querySelectorAll('.world-card:not(.locked)');
    const continueBtn = document.getElementById('world-continue');

    cards.forEach(card => {
        card.addEventListener('click', () => {
            cards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            gameState.selectedWorld = card.dataset.world;
            continueBtn.disabled = false;

            playSound('select');
        });
    });
}

// ==========================================
// GAME LOGIC
// ==========================================

function startGame() {
    gameState.isPlaying = true;
    gameState.score = 0;
    gameState.round = 1;
    gameState.health = 100;
    gameState.questionsAnswered = 0;
    gameState.correctAnswers = 0;
    gameState.totalTime = 0;
    gameState.bestStreak = 0;
    gameState.currentStreak = 0;

    updateHUD();
    loadQuestion();
    startTimer();
}

function loadQuestion() {
    const world = gameState.selectedWorld || 'cyber';
    const worldQuestions = questions[world];
    const questionIndex = (gameState.round - 1) % worldQuestions.length;
    const question = worldQuestions[questionIndex];

    // Update question display
    document.getElementById('challenge-type').textContent = question.type;
    document.getElementById('challenge-question').textContent = question.question;

    const answerGrid = document.getElementById('answer-grid');
    answerGrid.innerHTML = '';

    const letters = ['A', 'B', 'C', 'D'];
    question.answers.forEach((answer, index) => {
        const btn = document.createElement('button');
        btn.className = 'answer-btn';
        btn.dataset.answer = index;
        btn.innerHTML = `
            <span class="answer-letter">${letters[index]}</span>
            <span class="answer-text">${answer}</span>
        `;
        btn.addEventListener('click', () => selectAnswer(index, question.correct));
        answerGrid.appendChild(btn);
    });

    // Animate card
    const card = document.getElementById('challenge-card');
    card.style.animation = 'none';
    card.offsetHeight; // Trigger reflow
    card.style.animation = 'fadeInUp 0.5s ease-out';
}

function selectAnswer(selected, correct) {
    const buttons = document.querySelectorAll('.answer-btn');
    const roundStartTime = 30 - gameState.timer;
    gameState.totalTime += roundStartTime;
    gameState.questionsAnswered++;

    // Disable all buttons
    buttons.forEach(btn => btn.disabled = true);

    // Show correct/incorrect
    buttons.forEach((btn, index) => {
        if (index === correct) {
            btn.classList.add('correct');
        } else if (index === selected && selected !== correct) {
            btn.classList.add('incorrect');
        }
    });

    if (selected === correct) {
        // Correct answer
        const timeBonus = Math.floor(gameState.timer * 3);
        const points = 100 + timeBonus;
        gameState.score += points;
        gameState.correctAnswers++;
        gameState.currentStreak++;
        gameState.bestStreak = Math.max(gameState.bestStreak, gameState.currentStreak);

        playSound('correct');
        showFloatingText(`+${points}`, 'success');
    } else {
        // Wrong answer
        gameState.health = Math.max(0, gameState.health - 20);
        gameState.currentStreak = 0;

        playSound('wrong');
        showFloatingText('-20 HP', 'error');

        // Shake health bar
        const healthBar = document.querySelector('.health-bar');
        healthBar.style.animation = 'shake 0.5s ease-out';
        setTimeout(() => healthBar.style.animation = '', 500);
    }

    updateHUD();

    // Next round or end game
    setTimeout(() => {
        if (gameState.health <= 0) {
            endGame(false);
        } else if (gameState.round >= gameState.totalRounds) {
            endGame(true);
        } else {
            gameState.round++;
            gameState.timer = 30;
            updateHUD();
            loadQuestion();
        }
    }, 1500);
}

function updateHUD() {
    document.getElementById('round-number').textContent = gameState.round;
    document.getElementById('score-value').textContent = gameState.score.toLocaleString();

    const healthPercent = gameState.health;
    document.getElementById('health-bar').style.width = `${healthPercent}%`;
    document.querySelector('.bar-value').textContent = `${healthPercent}/100`;

    // Update power-up counts
    document.querySelector('#power-5050 .power-count').textContent = gameState.powerUps.fiftyFifty;
    document.querySelector('#power-skip .power-count').textContent = gameState.powerUps.skip;
    document.querySelector('#power-time .power-count').textContent = gameState.powerUps.extraTime;
}

function startTimer() {
    clearInterval(gameState.timerInterval);
    gameState.timer = 30;

    const timerRing = document.getElementById('timer-ring');
    const timerValue = document.getElementById('timer-value');
    const circumference = 283; // 2 * PI * 45

    gameState.timerInterval = setInterval(() => {
        gameState.timer--;

        // Update display
        timerValue.textContent = gameState.timer;

        // Update ring
        const progress = (1 - gameState.timer / 30) * circumference;
        timerRing.style.strokeDashoffset = progress;

        // Color changes
        timerRing.classList.remove('warning', 'danger');
        if (gameState.timer <= 10) {
            timerRing.classList.add('danger');
        } else if (gameState.timer <= 15) {
            timerRing.classList.add('warning');
        }

        if (gameState.timer <= 0) {
            // Time's up - wrong answer
            clearInterval(gameState.timerInterval);
            gameState.health = Math.max(0, gameState.health - 20);
            gameState.currentStreak = 0;
            updateHUD();

            playSound('timeout');
            showFloatingText('Time Up!', 'error');

            setTimeout(() => {
                if (gameState.health <= 0) {
                    endGame(false);
                } else if (gameState.round >= gameState.totalRounds) {
                    endGame(true);
                } else {
                    gameState.round++;
                    gameState.timer = 30;
                    updateHUD();
                    loadQuestion();
                    startTimer();
                }
            }, 1500);
        }
    }, 1000);
}

function endGame(victory) {
    clearInterval(gameState.timerInterval);
    gameState.isPlaying = false;

    // Set results
    gameState.victory = victory;

    goToSlide(5);
}

// ==========================================
// RESULTS & REWARDS
// ==========================================

function showResults() {
    const victory = gameState.victory;

    // Update title
    const title = document.getElementById('results-title');
    const subtitle = document.getElementById('results-subtitle');
    const trophy = document.getElementById('trophy-icon');

    if (victory) {
        title.textContent = 'VICTORY!';
        subtitle.textContent = 'You have conquered the challenge';
        trophy.textContent = '🏆';
    } else {
        title.textContent = 'DEFEATED';
        subtitle.textContent = 'The challenge proved too great';
        trophy.textContent = '💀';
        title.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
        title.style.webkitBackgroundClip = 'text';
    }

    // Calculate stats
    const accuracy = gameState.questionsAnswered > 0
        ? Math.round((gameState.correctAnswers / gameState.questionsAnswered) * 100)
        : 0;
    const avgSpeed = gameState.questionsAnswered > 0
        ? (gameState.totalTime / gameState.questionsAnswered).toFixed(1)
        : 0;

    // Animate stats
    animateStatValue('accuracy-stat', accuracy, '%');
    animateStatValue('speed-stat', avgSpeed, 's');
    animateStatValue('points-stat', gameState.score, '');
    animateStatValue('streak-stat', gameState.bestStreak, '');
}

function animateStatValue(elementId, target, suffix) {
    const element = document.getElementById(elementId);
    const duration = 1500;
    const start = performance.now();

    function update(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = typeof target === 'number' && target % 1 === 0
            ? Math.floor(eased * target)
            : (eased * target).toFixed(1);

        element.textContent = current + suffix;

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

function createConfetti() {
    if (!gameState.victory) return;

    const container = document.getElementById('confetti');
    container.innerHTML = '';

    const colors = ['#06b6d4', '#a855f7', '#ec4899', '#fbbf24', '#10b981', '#fff'];

    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = Math.random() * 2 + 's';
        confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
        container.appendChild(confetti);
    }
}

// ==========================================
// POWER-UPS
// ==========================================

function initPowerUps() {
    document.getElementById('power-5050').addEventListener('click', useFiftyFifty);
    document.getElementById('power-skip').addEventListener('click', useSkip);
    document.getElementById('power-time').addEventListener('click', useExtraTime);
}

function useFiftyFifty() {
    if (gameState.powerUps.fiftyFifty <= 0 || !gameState.isPlaying) return;

    gameState.powerUps.fiftyFifty--;
    updateHUD();

    const world = gameState.selectedWorld || 'cyber';
    const questionIndex = (gameState.round - 1) % questions[world].length;
    const correct = questions[world][questionIndex].correct;

    const buttons = document.querySelectorAll('.answer-btn:not(:disabled)');
    const wrongButtons = Array.from(buttons).filter((_, i) => i !== correct);

    // Remove 2 wrong answers
    for (let i = 0; i < 2 && wrongButtons.length > 0; i++) {
        const index = Math.floor(Math.random() * wrongButtons.length);
        wrongButtons[index].style.opacity = '0.3';
        wrongButtons[index].disabled = true;
        wrongButtons.splice(index, 1);
    }

    playSound('powerup');
}

function useSkip() {
    if (gameState.powerUps.skip <= 0 || !gameState.isPlaying) return;

    gameState.powerUps.skip--;
    updateHUD();

    if (gameState.round >= gameState.totalRounds) {
        endGame(true);
    } else {
        gameState.round++;
        gameState.timer = 30;
        clearInterval(gameState.timerInterval);
        updateHUD();
        loadQuestion();
        startTimer();
    }

    playSound('powerup');
}

function useExtraTime() {
    if (gameState.powerUps.extraTime <= 0 || !gameState.isPlaying) return;

    gameState.powerUps.extraTime--;
    gameState.timer = Math.min(30, gameState.timer + 15);
    updateHUD();

    document.getElementById('timer-value').textContent = gameState.timer;

    playSound('powerup');
    showFloatingText('+15s', 'success');
}

// ==========================================
// UI HELPERS
// ==========================================

function showFloatingText(text, type) {
    const container = document.querySelector('.challenge-area');
    const floating = document.createElement('div');
    floating.className = `floating-text ${type}`;
    floating.textContent = text;
    floating.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-family: var(--font-display);
        font-size: 32px;
        font-weight: 700;
        color: ${type === 'success' ? '#10b981' : '#ef4444'};
        text-shadow: 0 0 20px currentColor;
        pointer-events: none;
        animation: floatUp 1s ease-out forwards;
        z-index: 100;
    `;

    container.appendChild(floating);

    setTimeout(() => floating.remove(), 1000);
}

// Add float up animation
const style = document.createElement('style');
style.textContent = `
    @keyframes floatUp {
        0% {
            opacity: 1;
            transform: translate(-50%, -50%) scale(0.5);
        }
        50% {
            opacity: 1;
            transform: translate(-50%, -100%) scale(1);
        }
        100% {
            opacity: 0;
            transform: translate(-50%, -150%) scale(1);
        }
    }
`;
document.head.appendChild(style);

// ==========================================
// SETTINGS & SOUND
// ==========================================

function toggleSettings() {
    const modal = document.getElementById('settings-modal');
    modal.classList.toggle('active');
    playSound('click');
}

function toggleSound() {
    gameState.settings.sfx = !gameState.settings.sfx;
    const btn = document.getElementById('sound-btn');
    btn.querySelector('.nav-icon').textContent = gameState.settings.sfx ? '🔊' : '🔇';
}

function playSound(type) {
    if (!gameState.settings.sfx) return;

    // Sound effects would be implemented here with actual audio files
    // For now, we'll use Web Audio API for simple beeps
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        const sounds = {
            click: { freq: 800, duration: 0.05 },
            select: { freq: 600, duration: 0.1 },
            correct: { freq: 880, duration: 0.15 },
            wrong: { freq: 200, duration: 0.2 },
            timeout: { freq: 150, duration: 0.3 },
            powerup: { freq: 1000, duration: 0.1 },
            whoosh: { freq: 400, duration: 0.08 }
        };

        const sound = sounds[type] || sounds.click;

        oscillator.frequency.value = sound.freq;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + sound.duration);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + sound.duration);
    } catch (e) {
        // Audio not supported
    }
}

function initSettings() {
    const sfxToggle = document.getElementById('sfx-toggle');
    const musicToggle = document.getElementById('music-toggle');
    const particlesToggle = document.getElementById('particles-toggle');
    const difficultySelect = document.getElementById('difficulty-select');

    sfxToggle.addEventListener('change', (e) => {
        gameState.settings.sfx = e.target.checked;
    });

    musicToggle.addEventListener('change', (e) => {
        gameState.settings.music = e.target.checked;
    });

    particlesToggle.addEventListener('change', (e) => {
        gameState.settings.particles = e.target.checked;
    });

    difficultySelect.addEventListener('change', (e) => {
        gameState.settings.difficulty = e.target.value;
    });
}

// ==========================================
// RESTART GAME
// ==========================================

function restartGame() {
    // Reset power-ups
    gameState.powerUps = {
        fiftyFifty: 2,
        skip: 1,
        extraTime: 2
    };

    goToSlide(4);
}

// ==========================================
// KEYBOARD NAVIGATION
// ==========================================

function initKeyboardControls() {
    document.addEventListener('keydown', (e) => {
        switch (e.key) {
            case 'ArrowRight':
            case ' ':
                if (gameState.currentSlide < 4 && !gameState.isPlaying) {
                    nextSlide();
                }
                break;
            case 'ArrowLeft':
                if (gameState.currentSlide > 1 && !gameState.isPlaying) {
                    prevSlide();
                }
                break;
            case '1':
            case '2':
            case '3':
            case '4':
                if (gameState.isPlaying) {
                    const buttons = document.querySelectorAll('.answer-btn:not(:disabled)');
                    const index = parseInt(e.key) - 1;
                    if (buttons[index]) {
                        buttons[index].click();
                    }
                }
                break;
            case 'a':
            case 'b':
            case 'c':
            case 'd':
                if (gameState.isPlaying) {
                    const index = e.key.charCodeAt(0) - 97;
                    const buttons = document.querySelectorAll('.answer-btn:not(:disabled)');
                    if (buttons[index]) {
                        buttons[index].click();
                    }
                }
                break;
            case 'Escape':
                const modal = document.getElementById('settings-modal');
                if (modal.classList.contains('active')) {
                    toggleSettings();
                }
                break;
        }
    });
}

// ==========================================
// PROGRESS DOT NAVIGATION
// ==========================================

function initProgressDots() {
    document.querySelectorAll('.progress-dot').forEach(dot => {
        dot.addEventListener('click', () => {
            const slideNum = parseInt(dot.dataset.slide);
            if (!gameState.isPlaying || slideNum < 4) {
                goToSlide(slideNum);
            }
        });
    });
}

// ==========================================
// LEADERBOARD TABS
// ==========================================

function initLeaderboardTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            playSound('click');
            // In a real app, this would load different leaderboard data
        });
    });
}

// ==========================================
// INITIALIZATION
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    // Initialize all systems
    new ParticleSystem();

    initCharacterSelection();
    initWorldSelection();
    initPowerUps();
    initSettings();
    initKeyboardControls();
    initProgressDots();
    initLeaderboardTabs();

    // Initial stat animation
    setTimeout(animateStats, 500);

    // Update progress indicator
    updateProgressIndicator();

    console.log('🎮 Nexus Quest initialized');
});

// Make functions globally available
window.goToSlide = goToSlide;
window.nextSlide = nextSlide;
window.prevSlide = prevSlide;
window.toggleSettings = toggleSettings;
window.toggleSound = toggleSound;
window.restartGame = restartGame;
