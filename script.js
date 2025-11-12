// ===== WELCOME SPLASH SCREEN =====

// Confetti Animation
class Confetti {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.colors = ['#9C1A1C', '#006233', '#FFD700', '#FFFFFF'];

        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    createParticle() {
        return {
            x: Math.random() * this.canvas.width,
            y: -10,
            size: Math.random() * 8 + 4,
            speedY: Math.random() * 3 + 2,
            speedX: Math.random() * 2 - 1,
            color: this.colors[Math.floor(Math.random() * this.colors.length)],
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 10 - 5
        };
    }

    start() {
        // Create initial burst
        for (let i = 0; i < 150; i++) {
            this.particles.push(this.createParticle());
        }
        this.animate();
    }

    animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        this.particles.forEach((particle, index) => {
            particle.y += particle.speedY;
            particle.x += particle.speedX;
            particle.rotation += particle.rotationSpeed;

            this.ctx.save();
            this.ctx.translate(particle.x, particle.y);
            this.ctx.rotate((particle.rotation * Math.PI) / 180);
            this.ctx.fillStyle = particle.color;
            this.ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);
            this.ctx.restore();

            // Remove particles that are off screen
            if (particle.y > this.canvas.height) {
                this.particles.splice(index, 1);
            }
        });

        if (this.particles.length > 0) {
            requestAnimationFrame(() => this.animate());
        }
    }
}

// Enter Site Function
function enterSite() {
    const splash = document.getElementById('welcome-splash');
    const confettiCanvas = document.getElementById('confetti-canvas');

    // Start confetti
    const confetti = new Confetti(confettiCanvas);
    confetti.start();

    // Play entrance sound effect (optional - can be added later)
    // You can add an audio element: const audio = new Audio('sounds/whoosh.mp3'); audio.play();

    // Hide splash screen after a delay
    setTimeout(() => {
        splash.classList.add('hidden');

        // Remove splash from DOM after transition
        setTimeout(() => {
            splash.remove();
        }, 800);
    }, 1000);
}

// Auto-trigger confetti on load (after animations complete)
window.addEventListener('load', () => {
    const confettiCanvas = document.getElementById('confetti-canvas');
    if (confettiCanvas) {
        setTimeout(() => {
            const confetti = new Confetti(confettiCanvas);
            // Create subtle confetti during wait
            for (let i = 0; i < 30; i++) {
                setTimeout(() => {
                    confetti.particles.push(confetti.createParticle());
                    if (confetti.particles.length === 1) {
                        confetti.animate();
                    }
                }, i * 100);
            }
        }, 3000);
    }
});

// ===== Smooth Scrolling =====
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

// ===== Chatbot Functionality =====
const chatbotContainer = document.getElementById('chatbot-container');
const chatbotMessages = document.getElementById('chatbot-messages');
const userInput = document.getElementById('user-input');

// n8n Webhook Configuration
const WEBHOOK_URL = 'https://oreamirah123.app.n8n.cloud/webhook/morocco-chatbot/chat';
let conversationId = generateConversationId();

function generateConversationId() {
    return 'conv_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function toggleChatbot() {
    chatbotContainer.classList.toggle('active');
    if (chatbotContainer.classList.contains('active')) {
        userInput.focus();
    }
}

function openChatbot() {
    chatbotContainer.classList.add('active');
    userInput.focus();
}

function closeChatbot() {
    chatbotContainer.classList.remove('active');
}

async function sendMessage() {
    const message = userInput.value.trim();
    if (message === '') return;

    console.log('🚀 [JEU DFC CAN] Envoi du message:', message);
    console.log('🔗 [JEU DFC CAN] Webhook URL:', WEBHOOK_URL);

    // Display user message
    addMessage(message, 'user');
    userInput.value = '';

    // Show typing indicator
    const typingIndicator = addTypingIndicator();

    try {
        const requestData = {
            message: message,
            conversationId: conversationId,
            timestamp: new Date().toISOString()
        };

        console.log('📤 [JEU DFC CAN] Données envoyées:', requestData);

        // Call n8n webhook
        const startTime = Date.now();
        const response = await fetch(WEBHOOK_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestData)
        });

        const responseTime = Date.now() - startTime;
        console.log(`⏱️ [JEU DFC CAN] Réponse reçue en ${responseTime}ms`);
        console.log('📊 [JEU DFC CAN] Status:', response.status, response.statusText);

        // Remove typing indicator
        removeTypingIndicator(typingIndicator);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ [JEU DFC CAN] Erreur HTTP:', response.status, errorText);
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const contentType = response.headers.get('content-type');
        console.log('📋 [JEU DFC CAN] Content-Type:', contentType);

        let data;
        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            data = await response.text();
        }

        console.log('📥 [JEU DFC CAN] Données reçues:', data);

        // Extract bot response from the webhook response
        let botResponse = '';

        if (data.response) {
            botResponse = data.response;
            console.log('✅ [JEU DFC CAN] Format détecté: data.response');
        } else if (data.message) {
            botResponse = data.message;
            console.log('✅ [JEU DFC CAN] Format détecté: data.message');
        } else if (data.output) {
            botResponse = data.output;
            console.log('✅ [JEU DFC CAN] Format détecté: data.output');
        } else if (typeof data === 'string') {
            botResponse = data;
            console.log('✅ [JEU DFC CAN] Format détecté: plain text');
        } else {
            botResponse = JSON.stringify(data);
            console.warn('⚠️ [JEU DFC CAN] Format non reconnu, affichage JSON brut');
        }

        console.log('💬 [JEU DFC CAN] Réponse du bot:', botResponse);

        // Display bot response
        addMessage(botResponse, 'bot');
        console.log('✅ [JEU DFC CAN] Message affiché avec succès!');

    } catch (error) {
        console.error('❌ [JEU DFC CAN] Erreur de connexion:', error);
        console.error('❌ [JEU DFC CAN] Erreur détaillée:', {
            name: error.name,
            message: error.message,
            stack: error.stack
        });

        // Remove typing indicator
        removeTypingIndicator(typingIndicator);

        // Detailed error guidance
        if (error.message.includes('Failed to fetch')) {
            console.error('🔍 [JEU DFC CAN] CAUSE PROBABLE: Problème CORS ou webhook inaccessible');
            console.error('💡 [JEU DFC CAN] SOLUTION 1: Vérifiez que le workflow n8n est ACTIVÉ');
            console.error('💡 [JEU DFC CAN] SOLUTION 2: Ajoutez les headers CORS dans n8n:');
            console.error('   - Access-Control-Allow-Origin: *');
            console.error('   - Access-Control-Allow-Methods: POST, OPTIONS');
            console.error('   - Access-Control-Allow-Headers: Content-Type');
            console.error('💡 [JEU DFC CAN] SOLUTION 3: Ouvrez DEBUG_CHATBOT.html pour plus d\'infos');
        }

        console.log('🔄 [JEU DFC CAN] Utilisation de la réponse locale de secours');

        // Fallback to local response if API fails
        const fallbackResponse = getLocalBotResponse(message);
        addMessage(fallbackResponse + '\n\n⚠️ (Réponse locale - Webhook non disponible)', 'bot');
    }
}

function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = sender === 'bot' ? 'bot-message' : 'user-message';

    const messageText = document.createElement('p');
    messageText.textContent = text;
    messageDiv.appendChild(messageText);

    chatbotMessages.appendChild(messageDiv);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

function addTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'bot-message typing-indicator';
    typingDiv.id = 'typing-indicator';

    const dotsContainer = document.createElement('div');
    dotsContainer.className = 'typing-dots';

    for (let i = 0; i < 3; i++) {
        const dot = document.createElement('span');
        dot.className = 'typing-dot';
        dotsContainer.appendChild(dot);
    }

    typingDiv.appendChild(dotsContainer);
    chatbotMessages.appendChild(typingDiv);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

    return typingDiv;
}

function removeTypingIndicator(indicator) {
    if (indicator && indicator.parentNode) {
        indicator.parentNode.removeChild(indicator);
    }
}

// Fallback local responses if webhook fails
function getLocalBotResponse(userMessage) {
    const message = userMessage.toLowerCase();

    // Predefined responses based on keywords
    if (message.includes('bonjour') || message.includes('salut') || message.includes('hello')) {
        return 'Bonjour ! Bienvenue sur JEU DFC CAN. Comment puis-je vous aider à commencer votre aventure de pronostics ?';
    }

    if (message.includes('comment') && (message.includes('jouer') || message.includes('marche'))) {
        return 'C\'est simple ! Inscrivez-vous, faites vos pronostics pour chaque match de la CAN Maroc 2025, et gagnez des points en fonction de la précision de vos prédictions. Plus vos pronostics sont justes, plus vous gagnez de points !';
    }

    if (message.includes('prix') || message.includes('gagner') || message.includes('récompense')) {
        return 'Nous offrons des prix incroyables ! Le 1er prix est de 10,000 DH avec un voyage à Marrakech et des billets VIP pour la finale. Le 2ème prix est de 5,000 DH, et le 3ème prix de 2,500 DH. Tous accompagnés de cadeaux exclusifs !';
    }

    if (message.includes('inscription') || message.includes('inscrire') || message.includes('compte')) {
        return 'Pour vous inscrire, cliquez sur le bouton "S\'inscrire maintenant". Vous devrez fournir votre nom, email et créer un mot de passe. C\'est gratuit et ne prend que quelques minutes !';
    }

    if (message.includes('aide') || message.includes('help') || message.includes('support')) {
        return 'Je suis là pour vous aider ! Vous pouvez me poser des questions sur les règles du jeu, l\'inscription, les prix, ou tout autre aspect de JEU DFC CAN. N\'hésitez pas !';
    }

    // Default response
    return 'Merci pour votre message ! Comment puis-je vous aider avec JEU DFC CAN ?';
}

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

// ===== Scroll Animations =====
function revealOnScroll() {
    const elements = document.querySelectorAll('.step-card, .feature-item, .prize-card');

    elements.forEach(element => {
        const elementTop = element.getBoundingClientRect().top;
        const elementVisible = 150;

        if (elementTop < window.innerHeight - elementVisible) {
            element.style.opacity = '1';
            element.style.transform = 'translateY(0)';
        }
    });
}

// Initial setup for scroll animations
document.addEventListener('DOMContentLoaded', () => {
    const elements = document.querySelectorAll('.step-card, .feature-item, .prize-card');
    elements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(30px)';
        element.style.transition = 'all 0.6s ease';
    });
});

window.addEventListener('scroll', revealOnScroll);
window.addEventListener('load', revealOnScroll);

// ===== Navbar Scroll Effect =====
let lastScroll = 0;
const navbar = document.querySelector('.navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;

    if (currentScroll <= 0) {
        navbar.style.boxShadow = '0 2px 20px rgba(0, 0, 0, 0.1)';
    } else {
        navbar.style.boxShadow = '0 2px 30px rgba(0, 0, 0, 0.2)';
    }

    lastScroll = currentScroll;
});

// ===== Particle Effect (Optional Enhancement) =====
function createParticles() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    for (let i = 0; i < 20; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'absolute';
        particle.style.width = Math.random() * 5 + 'px';
        particle.style.height = particle.style.width;
        particle.style.background = 'rgba(255, 215, 0, 0.5)';
        particle.style.borderRadius = '50%';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.pointerEvents = 'none';
        particle.style.animation = `float ${Math.random() * 3 + 2}s ease-in-out infinite`;
        hero.appendChild(particle);
    }
}

// Call particle creation on load
window.addEventListener('load', createParticles);

// ===== Easter Egg: Confetti on Prize Cards Click =====
document.querySelectorAll('.prize-card').forEach(card => {
    card.addEventListener('click', function() {
        this.style.animation = 'none';
        setTimeout(() => {
            this.style.animation = '';
        }, 10);
    });
});

// ===== Console Welcome Message =====
console.log('%c🏆 JEU DFC CAN - Sécurise ton Marrakech! 🏆', 'color: #9C1A1C; font-size: 24px; font-weight: bold;');
console.log('%cBienvenue sur le jeu de pronostics officiel de la CAN Maroc 2025!', 'color: #FFD700; font-size: 16px;');

// ===== Auto-open chatbot on first visit (optional) =====
setTimeout(() => {
    const hasVisited = localStorage.getItem('hasVisitedDFCCAN');
    if (!hasVisited) {
        openChatbot();
        localStorage.setItem('hasVisitedDFCCAN', 'true');

        // Welcome message
        setTimeout(() => {
            addMessage('Bienvenue sur JEU DFC CAN ! Je suis votre assistant virtuel. Je peux vous aider à comprendre comment jouer, les prix à gagner, et bien plus encore. Comment puis-je vous aider aujourd\'hui ?', 'bot');
        }, 1000);
    }
}, 2000);
