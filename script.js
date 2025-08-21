// Array of your photo filenames
const photos = [
    '04a8aa63-6fcb-4206-a061-e3ffdf596ff7.jpg',
    '1b220a77-92ba-457b-87a3-4eb1f3708145.jpg',
    '2512bfec-930b-4a97-bbd2-fea6980029c1.jpg',
    '2f5167db-54ad-4949-b4a3-8bf276f0ca1a.jpg',
    '3905537b-4466-4b57-9daf-a61087b1a181.jpg',
    '47eb7dcf-73cf-4151-a8a3-d271f9f6d454.jpg',
    '4b91cfca-5eb7-46e4-9a5c-dd7f45cb67c5.jpg',
    '562b6ab9-1989-41e3-911c-29b1395a7d85.jpg',
    '5f1884b9-7e32-49da-bf8d-0a4546edc2d6.jpg',
    '7187a98e-023d-4141-b979-300d102b7ff2.jpg',
    '73842ea4-914c-4979-bcdf-facc80505a12.jpg',
    '85eca683-75e7-4758-932e-104225282027.jpg',
    '931e9967-7be1-439b-ac4a-52da9aefbf94.jpg',
    'ae918d9e-e637-408e-aba4-76f44aa906a9.jpg',
    'af02e5bd-1366-4dbd-ba37-1151d7f364bb.jpg',
    'b8b6c253-5199-4466-9dfc-737c2d69d25b.jpg',
    'ca2f31c3-b3c5-4af8-b7b8-04dd26a4d8ff.jpg',
    'e2d2e8ad-5eb3-4429-aa7d-199ea39916d9.jpg',
    'e8834449-cbec-4a2a-a493-9aa708e9b1e8.jpg',
    'e8a5e7d9-1ba1-4e56-a810-a1a8d1d14093.jpg',
    'f062bbbe-a9ee-414e-bc6c-269458dff81d.jpg'
];

// Mysterious love messages
const secretMessages = [
    "I think about you more than you'll ever know... 💭",
    "Distance is just a number when hearts are connected... 🌍",
    "You're the reason I believe in magic... ✨",
    "Every star in the sky reminds me of your beauty... ⭐",
    "In a world full of chaos, you are my peace... 🕊️",
    "Your smile lives in my dreams... 😊",
    "Time stops when I think of you... ⏰",
    "You are my favorite notification... 📱",
    "My heart skips a beat every time I see your name... 💓",
    "You make ordinary moments feel extraordinary... 🌟",
    "I carry your heart with me always... 💖",
    "You're not just my love, you're my home... 🏠",
    "Every sunset makes me think of you... 🌅",
    "You're the plot twist I never saw coming... 📚",
    "With you, forever doesn't seem long enough... ♾️"
];

let mysteryState = {
    discoveredPhotos: [],
    secretsRevealed: [],
    currentlyHovering: false,
    lastSecretTime: 0,
    mysteryElements: [],
    particles: [],
    discoveryStreak: 0,
    achievements: [],
    lastDiscoveryTime: 0,
    lastPhotoReveal: 0, // Add cooldown for photo reveals
    isRevealing: false, // Flag to prevent overlapping reveals
    gameTimer: {
        totalTime: 60, // 1 minute in seconds
        remainingTime: 60,
        timerInterval: null,
        isActive: false,
        gameEnded: false
    },
    hintSystem: {
        lastHint: 0,
        hintQueue: []
    }
};

// Save progress to localStorage
function saveProgress() {
    const progressData = {
        discoveredPhotos: mysteryState.discoveredPhotos,
        achievements: mysteryState.achievements,
        secretsRevealed: mysteryState.secretsRevealed,
        discoveryStreak: mysteryState.discoveryStreak,
        lastDiscoveryTime: mysteryState.lastDiscoveryTime
    };
    localStorage.setItem('loveMemoriesProgress', JSON.stringify(progressData));
}

// Load progress from localStorage
function loadProgress() {
    const saved = localStorage.getItem('loveMemoriesProgress');
    if (saved) {
        try {
            const progressData = JSON.parse(saved);
            mysteryState.discoveredPhotos = progressData.discoveredPhotos || [];
            mysteryState.achievements = progressData.achievements || [];
            mysteryState.secretsRevealed = progressData.secretsRevealed || [];
            mysteryState.discoveryStreak = progressData.discoveryStreak || 0;
            mysteryState.lastDiscoveryTime = progressData.lastDiscoveryTime || 0;
            
            // If all photos are discovered, disable timer
            if (mysteryState.discoveredPhotos.length === photos.length) {
                mysteryState.gameTimer.gameEnded = true;
                mysteryState.gameTimer.isActive = false;
                document.getElementById('game-timer').style.display = 'none';
            } else if (mysteryState.discoveredPhotos.length > 0) {
                // If some photos are discovered but not all, start the timer
                startGameTimer();
            }
            
            // Update the counter and hearts immediately after loading
            updateCounter();
            
            // Hide already discovered mystery elements
            setTimeout(() => {
                hidePreviouslyDiscoveredElements();
            }, 1000);
            
            return true;
        } catch (e) {
            console.log('Error loading progress, starting fresh');
            return false;
        }
    }
    return false;
}

// Hide mystery elements for already discovered photos
function hidePreviouslyDiscoveredElements() {
    mysteryState.mysteryElements.forEach(element => {
        if (element.dataset.photo && mysteryState.discoveredPhotos.includes(parseInt(element.dataset.photo))) {
            element.style.opacity = '0';
            element.style.pointerEvents = 'none';
        }
    });
}

// Enhanced discovery hints
const discoveryHints = [
    "🔍 Try hovering near the edges...",
    "✨ Some secrets appear when you least expect them",
    "💫 Move slowly and watch for glimmers",
    "🌟 The corners hold special surprises",
    "💎 Double-click in empty spaces",
    "🎯 Try making circular motions with your mouse",
    "🔮 Some treasures only appear after midnight... just kidding!",
    "💕 Follow your heart... literally follow the floating hearts",
    "🗝️ Patience reveals the greatest treasures",
    "⭐ Sometimes clicking rapidly in one spot helps"
];

// Achievement system
const achievements = [
    { id: 'first_discovery', name: 'First Steps', description: 'Discovered your first memory!', icon: '🎉' },
    { id: 'streak_3', name: 'Getting Warmer', description: 'Found 3 memories in a row!', icon: '🔥' },
    { id: 'streak_5', name: 'On Fire!', description: 'Amazing 5-discovery streak!', icon: '🚀' },
    { id: 'halfway', name: 'Halfway There', description: 'Discovered half of all memories!', icon: '🌙' },
    { id: 'speed_demon', name: 'Speed Demon', description: 'Found 3 memories in 30 seconds!', icon: '⚡' },
    { id: 'explorer', name: 'Digital Explorer', description: 'Clicked 50 times!', icon: '🧭' },
    { id: 'persistent', name: 'Never Give Up', description: 'Kept searching for 5 minutes!', icon: '💪' },
    { id: 'completion', name: 'Master of Mysteries', description: 'Found all memories!', icon: '👑' }
];

let clickCount = 0;
let startTime = Date.now();
let rapidDiscoveries = [];

// Initialize the mysterious experience
document.addEventListener('DOMContentLoaded', function() {
    initializeCounter();
    
    // Load saved progress first
    const hasProgress = loadProgress();
    
    // Don't start timer automatically - it will start when first photo is found
    
    initializeMystery();
    startAmbientEffects();
    setupMouseTracking();
    initializeTreasureMap();
    startHintSystem();
    startAchievementTracking();
    
    // If progress was loaded, show a welcome back message
    if (hasProgress && mysteryState.discoveredPhotos.length > 0) {
        setTimeout(() => {
            const bubble = document.getElementById('message-bubble');
            bubble.textContent = `✨ Welcome back! You've already discovered ${mysteryState.discoveredPhotos.length} memories! ✨`;
            bubble.classList.remove('hidden');
            bubble.style.left = '50%';
            bubble.style.top = '20%';
            bubble.style.transform = 'translateX(-50%)';
            
            setTimeout(() => bubble.classList.add('show'), 100);
            
            setTimeout(() => {
                bubble.classList.remove('show');
                setTimeout(() => bubble.classList.add('hidden'), 500);
            }, 3000);
        }, 2000);
    }
});

// Game Timer Functions
function startGameTimer() {
    if (!mysteryState.gameTimer.isActive) {
        mysteryState.gameTimer.isActive = true;
        mysteryState.gameTimer.timerInterval = setInterval(updateTimer, 1000);
    }
}

function updateTimer() {
    if (mysteryState.gameTimer.gameEnded) return;
    
    mysteryState.gameTimer.remainingTime--;
    const timerDisplay = document.getElementById('timer-countdown');
    
    // Format time as MM:SS
    const minutes = Math.floor(mysteryState.gameTimer.remainingTime / 60);
    const seconds = mysteryState.gameTimer.remainingTime % 60;
    const formattedTime = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    timerDisplay.textContent = formattedTime;
    
    // Add warning classes
    timerDisplay.classList.remove('warning', 'critical');
    if (mysteryState.gameTimer.remainingTime <= 30 && mysteryState.gameTimer.remainingTime > 10) {
        timerDisplay.classList.add('warning');
    } else if (mysteryState.gameTimer.remainingTime <= 10) {
        timerDisplay.classList.add('critical');
    }
    
    // Check if time is up
    if (mysteryState.gameTimer.remainingTime <= 0) {
        gameOver();
    }
}

function gameOver() {
    mysteryState.gameTimer.gameEnded = true;
    mysteryState.gameTimer.isActive = false;
    clearInterval(mysteryState.gameTimer.timerInterval);
    
    // Show game over screen
    setTimeout(() => {
        showGameOverScreen();
    }, 500);
}

function showGameOverScreen() {
    const gameOverScreen = document.getElementById('game-over-screen');
    const finalCount = document.getElementById('final-count');
    
    finalCount.textContent = mysteryState.discoveredPhotos.length;
    
    gameOverScreen.classList.remove('hidden');
    setTimeout(() => gameOverScreen.classList.add('show'), 100);
}

function retryGame() {
    // Reset all progress
    resetProgress();
}

function continueWithoutTimer() {
    // Hide game over screen and continue without timer
    const gameOverScreen = document.getElementById('game-over-screen');
    const timerElement = document.getElementById('game-timer');
    
    gameOverScreen.classList.remove('show');
    setTimeout(() => {
        gameOverScreen.classList.add('hidden');
        timerElement.style.display = 'none'; // Hide timer
    }, 600);
    
    // Reset game ended flag but don't restart timer
    mysteryState.gameTimer.gameEnded = false;
}

// Enhanced hint system
function startHintSystem() {
    setInterval(() => {
        if (mysteryState.discoveredPhotos.length < photos.length && 
            Date.now() - mysteryState.hintSystem.lastHint > 30000) { // Every 30 seconds
            showDynamicHint();
        }
    }, 5000);
}

function showDynamicHint() {
    const hintBubble = document.getElementById('hint-bubble');
    const discovered = mysteryState.discoveredPhotos.length;
    const total = photos.length;
    
    let hint;
    if (discovered === 0) {
        hint = "🌟 Start by moving your mouse around the canvas!";
    } else if (discovered < 3) {
        hint = discoveryHints[Math.floor(Math.random() * 3)];
    } else if (discovered < total * 0.5) {
        hint = discoveryHints[Math.floor(Math.random() * 6) + 2];
    } else {
        hint = discoveryHints[Math.floor(Math.random() * 4) + 6];
    }
    
    hintBubble.textContent = hint;
    hintBubble.classList.remove('hidden');
    hintBubble.classList.add('show');
    
    setTimeout(() => {
        hintBubble.classList.remove('show');
        setTimeout(() => hintBubble.classList.add('hidden'), 500);
    }, 4000);
    
    mysteryState.hintSystem.lastHint = Date.now();
}

// Achievement tracking
function startAchievementTracking() {
    // Track time spent
    setInterval(() => {
        const timeSpent = Date.now() - startTime;
        if (timeSpent > 300000 && !mysteryState.achievements.includes('persistent')) { // 5 minutes
            unlockAchievement('persistent');
        }
    }, 10000);
}

function unlockAchievement(achievementId) {
    if (mysteryState.achievements.includes(achievementId)) return;
    
    mysteryState.achievements.push(achievementId);
    saveProgress(); // Save progress when achievement is unlocked
    
    const achievement = achievements.find(a => a.id === achievementId);
    
    if (achievement) {
        showAchievementNotification(achievement);
    }
}

function showAchievementNotification(achievement) {
    const notification = document.getElementById('achievement-notification');
    const icon = notification.querySelector('.achievement-icon');
    const text = notification.querySelector('.achievement-text');
    
    icon.textContent = achievement.icon;
    text.textContent = `${achievement.name}: ${achievement.description}`;
    
    notification.classList.remove('hidden');
    setTimeout(() => notification.classList.add('show'), 100);
    
    // Create celebration effect
    createAchievementExplosion();
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.classList.add('hidden'), 500);
    }, 4000);
}

function createAchievementExplosion() {
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const star = document.createElement('div');
            star.innerHTML = ['⭐', '🌟', '✨', '💫', '🎉'][Math.floor(Math.random() * 5)];
            star.style.position = 'fixed';
            star.style.left = Math.random() * window.innerWidth + 'px';
            star.style.top = Math.random() * window.innerHeight + 'px';
            star.style.fontSize = (Math.random() * 1.5 + 1) + 'rem';
            star.style.pointerEvents = 'none';
            star.style.zIndex = '2000';
            star.style.animation = `achievementStar ${Math.random() * 2 + 2}s ease-out forwards`;
            
            document.body.appendChild(star);
            
            setTimeout(() => star.remove(), 4000);
        }, i * 50);
    }
}

// Initialize treasure map
function initializeTreasureMap() {
    const mapGrid = document.getElementById('map-grid');
    for (let i = 0; i < 21; i++) {
        const cell = document.createElement('div');
        cell.classList.add('map-cell', 'unknown');
        cell.textContent = '❓';
        cell.dataset.photoIndex = i;
        mapGrid.appendChild(cell);
    }
}

function updateTreasureMap() {
    const cells = document.querySelectorAll('.map-cell');
    cells.forEach((cell, index) => {
        if (mysteryState.discoveredPhotos.includes(index)) {
            cell.classList.remove('unknown', 'nearby');
            cell.classList.add('found');
            cell.textContent = '💝';
        }
    });
}

function showTreasureMap() {
    const map = document.getElementById('treasure-map');
    updateTreasureMap();
    map.classList.remove('hidden');
    setTimeout(() => map.classList.add('show'), 100);
}

function hideTreasureMap() {
    const map = document.getElementById('treasure-map');
    map.classList.remove('show');
    setTimeout(() => map.classList.add('hidden'), 600);
}

// Enhanced discovery effects
function createDiscoveryRipple(x, y) {
    const ripple = document.createElement('div');
    ripple.classList.add('discovery-ripple');
    ripple.style.position = 'fixed';
    ripple.style.left = (x - 100) + 'px';
    ripple.style.top = (y - 100) + 'px';
    
    document.body.appendChild(ripple);
    setTimeout(() => ripple.remove(), 1000);
}

// Power-up system
function activateRevealPowerup() {
    if (mysteryState.powerups.reveal <= 0) return;
    
    mysteryState.powerups.reveal--;
    document.getElementById('reveal-count').textContent = mysteryState.powerups.reveal;
    
    if (mysteryState.powerups.reveal === 0) {
        document.getElementById('reveal-powerup').classList.add('disabled');
    }
    
    // Reveal nearby mystery elements temporarily
    mysteryState.mysteryElements.forEach(element => {
        if (!element.classList.contains('active')) {
            element.style.opacity = '0.6';
            element.style.pointerEvents = 'all';
            element.classList.add('temporary-reveal');
            
            setTimeout(() => {
                if (!element.classList.contains('active')) {
                    element.style.opacity = '0';
                    element.style.pointerEvents = 'none';
                }
                element.classList.remove('temporary-reveal');
            }, 5000);
        }
    });
    
    // Add powerup pulse effect
    const powerupElement = document.getElementById('reveal-powerup');
    const pulse = document.createElement('div');
    pulse.classList.add('powerup-pulse');
    powerupElement.appendChild(pulse);
    setTimeout(() => pulse.remove(), 2000);
    
    showDynamicHint();
}

function activateHintPowerup() {
    if (mysteryState.powerups.hint <= 0) return;
    
    mysteryState.powerups.hint--;
    document.getElementById('hint-count').textContent = mysteryState.powerups.hint;
    
    if (mysteryState.powerups.hint === 0) {
        document.getElementById('hint-powerup').classList.add('disabled');
    }
    
    // Show treasure map briefly
    showTreasureMap();
    setTimeout(() => hideTreasureMap(), 3000);
    
    // Add powerup pulse effect
    const powerupElement = document.getElementById('hint-powerup');
    const pulse = document.createElement('div');
    pulse.classList.add('powerup-pulse');
    powerupElement.appendChild(pulse);
    setTimeout(() => pulse.remove(), 2000);
}

// Initialize counter hearts
function initializeCounter() {
    const counterHearts = document.getElementById('counter-hearts');
    for (let i = 0; i < photos.length; i++) {
        const heart = document.createElement('span');
        heart.classList.add('counter-heart');
        heart.textContent = '💖';
        heart.style.animationDelay = (i * 0.1) + 's';
        counterHearts.appendChild(heart);
    }
}

// Enhanced update counter with streak and achievements
function updateCounter() {
    const counterNumber = document.getElementById('counter-number');
    const counterHearts = document.querySelectorAll('.counter-heart');
    const count = mysteryState.discoveredPhotos.length;
    
    // Update number with animation
    counterNumber.textContent = count;
    counterNumber.classList.add('updated');
    setTimeout(() => counterNumber.classList.remove('updated'), 600);
    
    // Light up hearts
    counterHearts.forEach((heart, index) => {
        if (index < count) {
            heart.classList.add('discovered');
        }
    });
    
    // Update discovery streak
    const currentTime = Date.now();
    if (currentTime - mysteryState.lastDiscoveryTime < 10000) { // Within 10 seconds
        mysteryState.discoveryStreak++;
    } else {
        mysteryState.discoveryStreak = 1;
    }
    
    mysteryState.lastDiscoveryTime = currentTime;
    
    // Show streak if > 1
    if (mysteryState.discoveryStreak > 1) {
        const streakDisplay = document.getElementById('streak-display');
        document.getElementById('streak-count').textContent = mysteryState.discoveryStreak;
        streakDisplay.classList.remove('hidden');
        streakDisplay.classList.add('show');
        
        setTimeout(() => {
            streakDisplay.classList.remove('show');
        }, 3000);
    }
    
    // Track rapid discoveries for speed achievement
    rapidDiscoveries.push(currentTime);
    rapidDiscoveries = rapidDiscoveries.filter(time => currentTime - time < 30000); // Last 30 seconds
    
    // Check achievements
    if (count === 1) {
        unlockAchievement('first_discovery');
    }
    if (mysteryState.discoveryStreak === 3) {
        unlockAchievement('streak_3');
    }
    if (mysteryState.discoveryStreak === 5) {
        unlockAchievement('streak_5');
    }
    if (count === Math.ceil(photos.length / 2)) {
        unlockAchievement('halfway');
    }
    if (rapidDiscoveries.length >= 3) {
        unlockAchievement('speed_demon');
    }
    
    // Update treasure map
    updateTreasureMap();
    
    // Check if all photos discovered
    if (count === photos.length) {
        unlockAchievement('completion');
        // Stop timer on completion
        if (mysteryState.gameTimer.isActive) {
            mysteryState.gameTimer.gameEnded = true;
            mysteryState.gameTimer.isActive = false;
            clearInterval(mysteryState.gameTimer.timerInterval);
        }
        setTimeout(() => showCompletionCard(), 2000);
    }
}

// Initialize the mysterious canvas
function initializeMystery() {
    createMysteryElements();
    createSecretTriggers();
    hideHintAfterDelay();
}

// Create floating mystery elements
function createMysteryElements() {
    const canvas = document.getElementById('mystery-canvas');
    
    // Create more mystery spots since we have more photos
    for (let i = 0; i < 25; i++) {
        setTimeout(() => {
            const element = document.createElement('div');
            element.classList.add('mystery-element');
            element.style.left = Math.random() * 80 + 10 + '%';
            element.style.top = Math.random() * 70 + 15 + '%';
            element.style.animationDelay = Math.random() * 6 + 's';
            
            // Higher chance this element contains a photo since we have 21 photos
            if (Math.random() < 0.75) {
                const photoIndex = Math.floor(Math.random() * photos.length);
                element.dataset.photo = photoIndex;
                element.addEventListener('click', () => revealPhoto(photoIndex, element));
            } else {
                element.addEventListener('click', () => showSecretMessage(element));
            }
            
            canvas.appendChild(element);
            mysteryState.mysteryElements.push(element);
            
            // Make it appear after a random delay
            setTimeout(() => {
                element.classList.add('active');
            }, Math.random() * 3000 + 1000);
        }, i * 300);
    }
}

// Create hidden trigger areas
function createSecretTriggers() {
    const canvas = document.getElementById('mystery-canvas');
    
    for (let i = 0; i < 35; i++) {
        const trigger = document.createElement('div');
        trigger.classList.add('secret-trigger');
        trigger.style.left = Math.random() * 95 + '%';
        trigger.style.top = Math.random() * 90 + '%';
        
        // Add cooldown to prevent rapid triggering
        let lastTriggered = 0;
        
        trigger.addEventListener('mouseenter', () => {
            if (Date.now() - lastTriggered > 2000 && Math.random() < 0.15) { // Reduced chance and added cooldown
                showRandomSecretMessage(trigger);
                lastTriggered = Date.now();
            }
        });
        
        trigger.addEventListener('click', () => {
            if (Date.now() - lastTriggered > 1000) { // Cooldown for clicks
                if (Math.random() < 0.4 && !mysteryState.isRevealing) { // Added revealing check
                    const photoIndex = Math.floor(Math.random() * photos.length);
                    if (!mysteryState.discoveredPhotos.includes(photoIndex)) {
                        revealPhoto(photoIndex, trigger);
                        lastTriggered = Date.now();
                    }
                } else if (!mysteryState.isRevealing) { // Only show secret message if not revealing
                    showSecretMessage(trigger);
                    lastTriggered = Date.now();
                }
            }
        });
        
        canvas.appendChild(trigger);
    }
}

// Enhanced mouse tracking for engaging interactions
function setupMouseTracking() {
    const canvas = document.getElementById('mystery-canvas');
    let mouseTrail = [];
    
    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Create trailing particles
        if (Math.random() < 0.15) { // Increased particle frequency
            createTrailParticle(x, y);
        }
        
        // Random secret reveals with better timing
        if (Math.random() < 0.002 && Date.now() - mysteryState.lastSecretTime > 2000) {
            showRandomSecretMessage({ x: e.clientX, y: e.clientY });
            mysteryState.lastSecretTime = Date.now();
        }
        
        // Enhanced proximity detection
        mysteryState.mysteryElements.forEach(element => {
            const elemRect = element.getBoundingClientRect();
            const distance = Math.sqrt(
                Math.pow(e.clientX - (elemRect.left + elemRect.width/2), 2) + 
                Math.pow(e.clientY - (elemRect.top + elemRect.height/2), 2)
            );
            
            if (distance < 120) {
                element.style.opacity = '0.9';
                element.style.transform = 'scale(1.3)';
                element.style.boxShadow = '0 0 30px rgba(255, 107, 107, 0.8)';
            } else if (distance < 200) {
                element.style.opacity = '0.5';
                element.style.transform = 'scale(1.1)';
                element.style.boxShadow = '0 0 15px rgba(255, 107, 107, 0.4)';
            } else {
                element.style.opacity = '';
                element.style.transform = '';
                element.style.boxShadow = '';
            }
        });
    });
    
    // Enhanced click tracking
    canvas.addEventListener('click', (e) => {
        clickCount++;
        
        // Create ripple effect on every click
        createDiscoveryRipple(e.clientX, e.clientY);
        
        // Check for explorer achievement
        if (clickCount >= 50 && !mysteryState.achievements.includes('explorer')) {
            unlockAchievement('explorer');
        }
        
        // Lower chance for surprise discovery on empty clicks, but no delay conflicts
        if (Math.random() < 0.03 && !mysteryState.isRevealing) {
            const photoIndex = Math.floor(Math.random() * photos.length);
            if (!mysteryState.discoveredPhotos.includes(photoIndex)) {
                // Show secret message first, then reveal photo
                showRandomSecretMessage({ x: e.clientX, y: e.clientY });
                setTimeout(() => {
                    if (!mysteryState.isRevealing) { // Double check before revealing
                        revealPhoto(photoIndex, { getBoundingClientRect: () => ({ 
                            left: e.clientX, top: e.clientY, width: 0, height: 0 
                        })});
                    }
                }, 1000); // Reduced delay and added safety check
            }
        }
    });
    
    // Enhanced double-click discovery (reduced chance)
    canvas.addEventListener('dblclick', (e) => {
        if (Math.random() < 0.15 && !mysteryState.isRevealing) { // Added revealing check
            const undiscovered = photos.map((_, i) => i).filter(i => !mysteryState.discoveredPhotos.includes(i));
            if (undiscovered.length > 0) {
                const photoIndex = undiscovered[Math.floor(Math.random() * undiscovered.length)];
                // Reduced delay and added safety check
                setTimeout(() => {
                    if (!mysteryState.isRevealing) { // Double check before revealing
                        revealPhoto(photoIndex, { getBoundingClientRect: () => ({ 
                            left: e.clientX, top: e.clientY, width: 0, height: 0 
                        })});
                    }
                }, 200); // Much shorter delay
            }
        }
    });
    
    // Random events on mouse leave
    canvas.addEventListener('mouseleave', () => {
        if (Math.random() < 0.25) {
            setTimeout(() => {
                showDynamicHint();
            }, Math.random() * 3000 + 1000);
        }
    });
}

// Reveal a photo with mysterious effect
function revealPhoto(photoIndex, triggerElement) {
    // Add cooldown to prevent multiple photos showing rapidly
    const now = Date.now();
    if (now - mysteryState.lastPhotoReveal < 2000) { // Increased to 2 second cooldown
        return;
    }
    
    // Additional check to prevent overlapping reveals
    if (mysteryState.isRevealing) {
        return;
    }
    
    mysteryState.isRevealing = true; // Set revealing flag
    
    if (mysteryState.discoveredPhotos.includes(photoIndex)) {
        // Already discovered, show a different photo
        const undiscovered = photos.map((_, i) => i).filter(i => !mysteryState.discoveredPhotos.includes(i));
        if (undiscovered.length > 0) {
            photoIndex = undiscovered[Math.floor(Math.random() * undiscovered.length)];
        } else {
            // All photos discovered, just show this one again
            mysteryState.isRevealing = false; // Reset flag
            showPhotoViewer(photoIndex);
            return;
        }
    }
    
    mysteryState.lastPhotoReveal = now; // Set cooldown
    
    // Start timer when first photo is discovered
    if (mysteryState.discoveredPhotos.length === 0 && !mysteryState.gameTimer.isActive) {
        startGameTimer();
        showMessage('⏰ Timer started! You have 1 minute to find all photos!', 'timer-start');
    }
    
    mysteryState.discoveredPhotos.push(photoIndex);
    updateCounter();
    saveProgress(); // Save progress when a photo is discovered
    
    showPhotoViewer(photoIndex);
    
    // Create mystical effect at trigger location
    createMysticalExplosion(triggerElement);
    
    // Hide the trigger element
    if (triggerElement && triggerElement.classList.contains('mystery-element')) {
        triggerElement.style.opacity = '0';
        triggerElement.style.pointerEvents = 'none';
    }
    
    // Reset revealing flag after a delay
    setTimeout(() => {
        mysteryState.isRevealing = false;
    }, 1000);
}

// Show photo viewer
function showPhotoViewer(photoIndex) {
    const viewer = document.getElementById('photo-viewer');
    const img = document.getElementById('revealed-photo');
    const message = document.getElementById('photo-message');
    
    // Ensure we're not showing a previous image
    if (viewer.classList.contains('show')) {
        // If viewer is already showing, hide it first
        viewer.classList.remove('show');
        setTimeout(() => {
            displayPhoto();
        }, 300);
    } else {
        displayPhoto();
    }
    
    function displayPhoto() {
        const imagePath = `assets/${photos[photoIndex]}`;
        
        img.src = imagePath;
        message.textContent = getRandomMessage();
        
        viewer.classList.remove('hidden');
        setTimeout(() => viewer.classList.add('show'), 50);
    }
}

// Generic message display function
function showMessage(text, type = 'default') {
    const bubble = document.getElementById('message-bubble');
    
    bubble.textContent = text;
    bubble.classList.remove('hidden');
    
    // Add specific type class if provided
    bubble.className = 'message-bubble';
    if (type !== 'default') {
        bubble.classList.add(type);
    }
    
    // Center the bubble on screen
    bubble.style.left = '50%';
    bubble.style.top = '20%';
    bubble.style.transform = 'translateX(-50%)';
    
    setTimeout(() => bubble.classList.add('show'), 50);
    
    // Hide after 3 seconds
    setTimeout(() => {
        bubble.classList.remove('show');
        setTimeout(() => {
            bubble.classList.add('hidden');
            bubble.className = 'message-bubble'; // Reset classes
        }, 500);
    }, 3000);
}

// Show random secret message
function showRandomSecretMessage(position) {
    const bubble = document.getElementById('message-bubble');
    const message = secretMessages[Math.floor(Math.random() * secretMessages.length)];
    
    bubble.textContent = message;
    bubble.classList.remove('hidden');
    
    // Position the bubble
    let x, y;
    if (position.x && position.y) {
        x = position.x;
        y = position.y;
    } else {
        const rect = position.getBoundingClientRect();
        x = rect.left + rect.width/2;
        y = rect.top - 10;
    }
    
    bubble.style.left = Math.min(x - 150, window.innerWidth - 320) + 'px';
    bubble.style.top = Math.max(y - 40, 10) + 'px';
    
    setTimeout(() => bubble.classList.add('show'), 50);
    
    // Hide after random time
    setTimeout(() => {
        bubble.classList.remove('show');
        setTimeout(() => bubble.classList.add('hidden'), 500);
    }, Math.random() * 3000 + 2000);
    
    mysteryState.secretsRevealed.push(message);
    saveProgress(); // Save progress when secret message is revealed
}

// Show secret message for clicked mystery element
function showSecretMessage(element) {
    showRandomSecretMessage(element);
    
    // Make element pulse and fade
    element.style.animation = 'mysticalPulse 1s ease-out forwards';
    setTimeout(() => {
        element.style.opacity = '0.1';
        element.style.pointerEvents = 'none';
    }, 1000);
}

// Get random love message
function getRandomMessage() {
    const messages = [
        "This moment captured my heart... 💕",
        "Every pixel of this photo holds my love... 🖼️",
        "Beautiful memories, just like you... ✨",
        "This is where my heart lives... 🏠",
        "Time frozen in perfection... ⏰",
        "You make every moment magical... 🪄",
        "This is my favorite view... 👁️",
        "Love letters written in light... 💌",
        "Forever starts with moments like this... ♾️",
        "My heart smiles looking at this... 😊",
        "This photo holds a piece of my soul... 💖",
        "Every memory with you is precious... 💎",
        "You turn ordinary moments into magic... 🌟",
        "This is happiness in picture form... 😄",
        "My love for you shines in every photo... ☀️",
        "This moment makes my heart skip a beat... 💓",
        "You're my sunshine in every frame... 🌅",
        "This photo whispers 'I love you'... 🤫",
        "Every picture tells our love story... 📖",
        "This memory will live in my heart forever... 💝",
        "You make even silence beautiful... 🤍",
        "This is pure joy captured in time... 🎉",
        "My favorite kind of treasure... 🏆",
        "This photo is a warm hug from the past... 🤗",
        "You're the star in every picture... ⭐",
        "This moment is painted with love... 🎨",
        "Every photo with you is a masterpiece... 🖼️",
        "This is what dreams are made of... 💭",
        "You make my world more colorful... 🌈",
        "This picture holds a thousand 'I love yous'... 💕"
    ];
    return messages[Math.floor(Math.random() * messages.length)];
}

// Hide photo viewer
function hidePhoto() {
    const viewer = document.getElementById('photo-viewer');
    viewer.classList.remove('show');
    setTimeout(() => viewer.classList.add('hidden'), 600);
}

// Show completion card
function showCompletionCard() {
    const card = document.getElementById('completion-card');
    const photosContainer = document.getElementById('completion-photos');
    
    // Clear and populate photos
    photosContainer.innerHTML = '';
    photos.forEach((photo, index) => {
        const photoDiv = document.createElement('div');
        photoDiv.classList.add('completion-photo');
        photoDiv.style.backgroundImage = `url('assets/${photo}')`;
        photoDiv.style.setProperty('--delay', (index * 0.3) + 's');
        photosContainer.appendChild(photoDiv);
    });
    
    // Show card with animation
    card.classList.remove('hidden');
    setTimeout(() => card.classList.add('show'), 100);
    
    // Create celebration effects
    setTimeout(() => createMassiveHeartExplosion(), 500);
}

// Hide completion card
function hideCompletionCard() {
    const card = document.getElementById('completion-card');
    card.classList.remove('show');
    setTimeout(() => card.classList.add('hidden'), 800);
}

// Create massive heart explosion for completion
function createMassiveHeartExplosion() {
    for (let i = 0; i < 30; i++) {
        setTimeout(() => {
            const heart = document.createElement('div');
            heart.innerHTML = ['💕', '💖', '💗', '💝', '💘', '✨', '🌟', '💫'][Math.floor(Math.random() * 8)];
            heart.style.position = 'fixed';
            heart.style.left = Math.random() * window.innerWidth + 'px';
            heart.style.top = Math.random() * window.innerHeight + 'px';
            heart.style.fontSize = (Math.random() * 2 + 1) + 'rem';
            heart.style.pointerEvents = 'none';
            heart.style.zIndex = '2001';
            heart.style.animation = `completionExplosion ${Math.random() * 2 + 3}s ease-out forwards`;
            
            document.body.appendChild(heart);
            
            setTimeout(() => heart.remove(), 5000);
        }, i * 100);
    }
}

// Create mystical explosion effect
function createMysticalExplosion(element) {
    const rect = element ? element.getBoundingClientRect() : { left: window.innerWidth/2, top: window.innerHeight/2, width: 0, height: 0 };
    
    for (let i = 0; i < 8; i++) {
        setTimeout(() => {
            const spark = document.createElement('div');
            spark.innerHTML = ['✨', '💫', '⭐', '🌟'][Math.floor(Math.random() * 4)];
            spark.style.position = 'fixed';
            spark.style.left = rect.left + rect.width/2 + 'px';
            spark.style.top = rect.top + rect.height/2 + 'px';
            spark.style.fontSize = '1.5rem';
            spark.style.pointerEvents = 'none';
            spark.style.zIndex = '1001';
            spark.style.animation = `mysticalSpark 2s ease-out forwards`;
            
            document.body.appendChild(spark);
            setTimeout(() => spark.remove(), 2000);
        }, i * 100);
    }
}

// Create trail particle
function createTrailParticle(x, y) {
    const canvas = document.getElementById('mystery-canvas');
    const particle = document.createElement('div');
    particle.style.position = 'absolute';
    particle.style.left = x + 'px';
    particle.style.top = y + 'px';
    particle.style.width = '3px';
    particle.style.height = '3px';
    particle.style.background = 'rgba(255, 107, 107, 0.6)';
    particle.style.borderRadius = '50%';
    particle.style.pointerEvents = 'none';
    particle.style.animation = 'fadeOut 2s ease-out forwards';
    
    canvas.appendChild(particle);
    setTimeout(() => particle.remove(), 2000);
}

// Hide hint message after delay
function hideHintAfterDelay() {
    setTimeout(() => {
        const hint = document.getElementById('hint-message');
        hint.style.opacity = '0';
        hint.style.transform = 'translate(-50%, -50%) scale(0.8)';
        
        setTimeout(() => {
            hint.innerHTML = '<p style="font-size: 0.9rem; opacity: 0.3;">Something magical is happening... keep exploring... 👻</p>';
            hint.style.opacity = '1';
            hint.style.transform = 'translate(-50%, -50%) scale(1)';
        }, 1000);
    }, 10000);
}

// Start ambient effects
function startAmbientEffects() {
    startFloatingHearts();
    startBackgroundParticles();
    randomMysteryEvents();
}

// Floating hearts
function startFloatingHearts() {
    setInterval(() => {
        const heart = document.createElement('div');
        heart.classList.add('floating-heart');
        heart.textContent = ['💕', '💖', '💗', '💝', '💘', '❤️', '✨', '💫'][Math.floor(Math.random() * 8)];
        heart.style.left = Math.random() * 100 + 'vw';
        heart.style.animationDelay = Math.random() * 2 + 's';
        heart.style.fontSize = (Math.random() * 1 + 0.8) + 'rem';
        
        document.getElementById('floating-hearts').appendChild(heart);
        
        setTimeout(() => heart.remove(), 6000);
    }, 2000);
}

// Background particles
function startBackgroundParticles() {
    setInterval(() => {
        for (let i = 0; i < 3; i++) {
            const particle = document.createElement('div');
            particle.classList.add('particle');
            particle.style.left = Math.random() * 100 + 'vw';
            particle.style.animationDelay = Math.random() * 2 + 's';
            particle.style.animationDuration = (Math.random() * 4 + 6) + 's';
            
            document.getElementById('particles').appendChild(particle);
            
            setTimeout(() => particle.remove(), 8000);
        }
    }, 1000);
}

// Random mystery events
function randomMysteryEvents() {
    setInterval(() => {
        if (Math.random() < 0.3) {
            // Random secret message
            showRandomSecretMessage({ 
                x: Math.random() * window.innerWidth, 
                y: Math.random() * window.innerHeight * 0.7 + window.innerHeight * 0.15 
            });
        }
        
        if (Math.random() < 0.2) {
            // Random mystical explosion
            createMysticalExplosion({ 
                getBoundingClientRect: () => ({ 
                    left: Math.random() * window.innerWidth, 
                    top: Math.random() * window.innerHeight, 
                    width: 0, 
                    height: 0 
                })
            });
        }
        
        if (Math.random() < 0.1 && mysteryState.discoveredPhotos.length < photos.length) {
            // Hint about undiscovered photos
            const hint = document.getElementById('hint-message');
            const originalContent = hint.innerHTML;
            hint.innerHTML = `<p style="color: #ff8e53;">💫 ${photos.length - mysteryState.discoveredPhotos.length} secrets still remain... 💫</p>`;
            
            setTimeout(() => {
                hint.innerHTML = originalContent;
            }, 3000);
        }
    }, 15000 + Math.random() * 10000); // Every 15-25 seconds
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; transform: scale(1); }
        to { opacity: 0; transform: scale(0); }
    }
    
    @keyframes mysticalSpark {
        0% {
            opacity: 1;
            transform: scale(0) rotate(0deg);
        }
        50% {
            opacity: 1;
            transform: scale(1.5) rotate(180deg) translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px);
        }
        100% {
            opacity: 0;
            transform: scale(0) rotate(360deg) translate(${Math.random() * 200 - 100}px, ${Math.random() * 200 - 100}px);
        }
    }
    
    @keyframes mysticalPulse {
        0% { transform: scale(1); }
        50% { transform: scale(2) rotate(180deg); opacity: 1; }
        100% { transform: scale(0) rotate(360deg); opacity: 0; }
    }
    
    @keyframes completionExplosion {
        0% {
            opacity: 1;
            transform: scale(0) rotate(0deg);
        }
        20% {
            opacity: 1;
            transform: scale(1.5) rotate(90deg);
        }
        80% {
            opacity: 1;
            transform: scale(1.2) rotate(270deg) translate(${Math.random() * 300 - 150}px, ${Math.random() * 300 - 150}px);
        }
        100% {
            opacity: 0;
            transform: scale(0) rotate(360deg) translate(${Math.random() * 500 - 250}px, ${Math.random() * 500 - 250}px);
        }
    }
    
    @keyframes achievementStar {
        0% {
            opacity: 1;
            transform: scale(0) rotate(0deg);
        }
        30% {
            opacity: 1;
            transform: scale(1.3) rotate(180deg);
        }
        100% {
            opacity: 0;
            transform: scale(0) rotate(360deg) translate(${Math.random() * 400 - 200}px, ${Math.random() * 400 - 200}px);
        }
    }
`;
document.head.appendChild(style);

// Close photo viewer when clicking outside
document.addEventListener('click', (e) => {
    if (e.target.id === 'photo-viewer') {
        hidePhoto();
    }
});

// Add keyboard shortcut to reset (Ctrl+Shift+R)
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        hidePhoto();
    }
    // Secret reset combination: Ctrl+Shift+R
    if (e.ctrlKey && e.shiftKey && e.key === 'R') {
        if (confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
            resetProgress();
        }
    }
});
function showLoveLetters() {
    const loveLetters = document.getElementById('love-letters');
    loveLetters.style.display = 'block';
    loveLetters.classList.add('show');
    
    // Update the header title with current count
    const lettersHeader = loveLetters.querySelector('.letters-header h3');
    const count = mysteryState.discoveredPhotos.length;
    lettersHeader.textContent = `� Photos Unlocked (${count}/${photos.length}) �`;
    
    // Update the letters progress counter
    const lettersUnlocked = document.getElementById('letters-unlocked');
    const lettersTotal = document.getElementById('letters-total');
    if (lettersUnlocked) lettersUnlocked.textContent = count;
    if (lettersTotal) lettersTotal.textContent = photos.length;
    
    // Generate love letters based on discovered photos
    const lettersGrid = loveLetters.querySelector('.letters-grid');
    lettersGrid.innerHTML = '';
    
    const loveMessages = [
        "My dearest love, every photo we've taken together is a treasure that I hold close to my heart. 💕",
        "When I look at our memories, I see not just moments, but the beautiful story of us. 🌟",
        "Distance may separate us, but these photos remind me that love knows no boundaries. 🌍",
        "Each picture is a love letter written in light, capturing the magic between us. ✨",
        "In every smile, every laugh, every stolen glance - I see forever with you. 💖",
        "These memories are proof that some loves are so strong, they can be captured forever. 📸",
        "Through every season, every adventure, every quiet moment - you are my constant. 🍃",
        "Our photos tell the story of two hearts that found their home in each other. 🏠",
        "When words aren't enough, these pictures speak the language of our love. 💌",
        "Every memory we've made is a star in the constellation of our love story. ⭐",
        "In a world full of temporary things, you are my forever captured in these moments. ♾️",
        "These photos are my favorite kind of time travel - back to moments with you. ⏰",
        "Each image holds a piece of my heart, a whisper of my love for you. 💝",
        "Looking at these, I'm reminded that with you, every moment becomes a masterpiece. 🎨",
        "Our love story, written in pixels, painted in memories, sealed with kisses. 💋"
    ];
    
    // Create letters based on discovered photos
    mysteryState.discoveredPhotos.forEach((photoIndex, index) => {
        const letter = document.createElement('div');
        letter.className = 'love-letter';
        letter.innerHTML = `
            <div class="letter-footer">
                <img src="assets/${photos[photoIndex]}" alt="Memory" class="letter-photo">
            </div>
        `;
        lettersGrid.appendChild(letter);
    });
    
    if (mysteryState.discoveredPhotos.length === 0) {
        lettersGrid.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">💌</span>
                <p>Discover photos to unlock love letters...</p>
            </div>
        `;
    }
}

// Memory Timeline functionality
function showTimeline() {
    const timeline = document.getElementById('memory-timeline');
    timeline.style.display = 'block';
    timeline.classList.add('show');
    
    // Update the header title with current count
    const timelineHeader = timeline.querySelector('.timeline-header h3');
    const count = mysteryState.discoveredPhotos.length;
    timelineHeader.textContent = `📅 Memory Timeline (${count}/${photos.length}) 📅`;
    
    const timelineContainer = timeline.querySelector('.timeline-container');
    timelineContainer.innerHTML = '';
    
    const timelineData = [
        { title: "First Photo Together", description: "The moment our story began..." },
        { title: "Adventure Begins", description: "Every journey starts with a single step" },
        { title: "Growing Closer", description: "Hearts finding their rhythm together" },
        { title: "Making Memories", description: "Collecting moments like precious gems" },
        { title: "Deepening Bond", description: "Love growing stronger with each passing day" },
        { title: "Special Moments", description: "Times that take our breath away" },
        { title: "Overcoming Challenges", description: "Together we can face anything" },
        { title: "Celebrating Love", description: "Every day is a celebration with you" },
        { title: "Building Dreams", description: "Planning our beautiful future together" },
        { title: "Forever and Always", description: "Our love story continues..." }
    ];
    
    // Create timeline entries based on discovered photos
    mysteryState.discoveredPhotos.forEach((photoIndex, index) => {
        if (index < timelineData.length) {
            const timelineItem = document.createElement('div');
            timelineItem.className = 'timeline-item';
            timelineItem.innerHTML = `
                <div class="timeline-marker">
                    <span class="timeline-number">${index + 1}</span>
                </div>
                <div class="timeline-content">
                    <h3 class="timeline-title">${timelineData[index].title}</h3>
                    <p class="timeline-description">${timelineData[index].description}</p>
                    <div class="timeline-photo">
                        <img src="assets/${photos[photoIndex]}" alt="Memory ${index + 1}">
                    </div>
                    <div class="timeline-date">Memory ${index + 1} • Discovered</div>
                </div>
            `;
            timelineContainer.appendChild(timelineItem);
        }
    });
    
    if (mysteryState.discoveredPhotos.length === 0) {
        timelineContainer.innerHTML = `
            <div class="empty-state">
                <span class="empty-icon">📅</span>
                <p>Discover photos to build your memory timeline...</p>
            </div>
        `;
    }
}

// Close overlays
function closeLoveLetters() {
    const loveLetters = document.getElementById('love-letters');
    loveLetters.classList.remove('show');
    setTimeout(() => {
        loveLetters.style.display = 'none';
    }, 600); // Wait for animation to complete
}

function closeTimeline() {
    const timeline = document.getElementById('memory-timeline');
    timeline.classList.remove('show');
    setTimeout(() => {
        timeline.style.display = 'none';
    }, 600); // Wait for animation to complete
}

// Aliases for HTML onclick handlers
function hideLoveLetters() {
    closeLoveLetters();
}

function hideMemoryTimeline() {
    closeTimeline();
}

// Reset progress function (if needed for testing or user wants to restart)
function resetProgress() {
    localStorage.removeItem('loveMemoriesProgress');
    
    // Reset timer state
    if (mysteryState.gameTimer.timerInterval) {
        clearInterval(mysteryState.gameTimer.timerInterval);
    }
    mysteryState.gameTimer.remainingTime = mysteryState.gameTimer.totalTime;
    mysteryState.gameTimer.isActive = false;
    mysteryState.gameTimer.gameEnded = false;
    
    location.reload(); // Reload page to restart fresh
}

// Add keyboard shortcut to reset (Ctrl+Shift+R)
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        hidePhoto();
    }
    // Secret reset combination: Ctrl+Shift+R
    if (e.ctrlKey && e.shiftKey && e.key === 'R') {
        if (confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
            resetProgress();
        }
    }
});

// Debug function - can be called from browser console
window.debugReset = function() {
    console.log('Resetting all progress and localStorage...');
    resetProgress();
};

// Debug function to check current state
window.debugState = function() {
    console.log('Current mystery state:', mysteryState);
    console.log('LocalStorage data:', localStorage.getItem('loveMemoriesProgress'));
    console.log('Photos array length:', photos.length);
    console.log('Discovered photos:', mysteryState.discoveredPhotos);
};

// Debug function to test photo loading
window.testPhoto = function(index = 0) {
    console.log('Testing photo at index:', index);
    console.log('Photo filename:', photos[index]);
    console.log('Full path:', `assets/${photos[index]}`);
    revealPhoto(index, null);
};

// Start over game function - resets everything and starts fresh
function startOverGame() {
    // Show confirmation dialog
    if (confirm('Are you sure you want to start over? This will reset all your progress and start a new adventure!')) {
        // Reset all progress
        resetProgress();
        
        // Hide completion screen
        document.getElementById('completion-screen').style.display = 'none';
        
        // Show the main interface
        document.getElementById('photo-canvas').style.display = 'block';
        document.getElementById('hint-message').style.display = 'block';
        
        // Timer will start when first photo is discovered
        
        // Show a welcome back message
        showMessage(' Welcome back! Your new mysterious adventure begins now...', 'magic');
    }
}
