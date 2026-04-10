// ===================================
// 0. IRON MAN LOADER ANIMATION
// ===================================

// Show Iron Man Arc Reactor Loading Animation
function showIronManLoader() {
    const loader = document.getElementById('ironManLoader');
    const percentageDisplay = document.getElementById('loaderPercentage');
    let percentage = 0;
    
    // Simulate loading percentage
    const loadingInterval = setInterval(() => {
        percentage += Math.random() * 25;
        
        if (percentage > 100) {
            percentage = 100;
            clearInterval(loadingInterval);
        }
        
        percentageDisplay.textContent = Math.floor(percentage) + '%';
    }, 300);
    
    // Hide loader after 3.5 seconds
    setTimeout(() => {
        loader.classList.add('hidden');
    }, 3500);
}

// Create Animated Background Particles
function createBackgroundParticles() {
    const container = document.getElementById('particleContainer');
    const particleCount = 50;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Random starting position
        const startX = Math.random() * window.innerWidth;
        const startY = window.innerHeight + 10;
        
        // Random animation delay
        const delay = Math.random() * 20;
        
        // Random animation duration
        const duration = 15 + Math.random() * 10;
        
        particle.style.left = startX + 'px';
        particle.style.top = startY + 'px';
        particle.style.setProperty('--delay', delay + 's');
        particle.style.setProperty('--duration', duration + 's');
        particle.style.animation = `floatParticles ${duration}s linear ${delay}s infinite`;
        
        container.appendChild(particle);
    }
}

// Initialize Video (replaces Three.js 3D animation)
function initVideo() {
    const videoContainer = document.getElementById('videoContainer');
    
    // Add glow effect on hover
    videoContainer.addEventListener('mouseenter', () => {
        videoContainer.style.filter = 'brightness(1.2) contrast(1.3) drop-shadow(0 0 20px rgba(0, 217, 255, 0.6))';
    });
    
    videoContainer.addEventListener('mouseleave', () => {
        videoContainer.style.filter = 'brightness(1.1) contrast(1.2)';
    });
    
    // Click to play/pause
    videoContainer.addEventListener('click', () => {
        if (videoContainer.paused) {
            videoContainer.play();
        } else {
            videoContainer.pause();
        }
    });
}

// ===================================
// 2. BACKEND INTEGRATION (PYTHON)
// ===================================

// Call the Python Flask backend and return the text response
async function getAIResponse(userMessage) {
    const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage })
    });

    if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Backend communication failed');
    }

    const data = await response.json();
    return data.response;
}


// ===================================
// 3. CHAT SYSTEM FUNCTIONS
// ===================================

// Add Message to Chat Display
function addMessage(text, isUser = false) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${isUser ? 'user' : 'ai'}`;
    
    // Create prefix
    const prefixSpan = document.createElement('span');
    prefixSpan.className = 'message-prefix';
    prefixSpan.textContent = isUser ? 'USER:' : 'J.A.R.V.I.S:';
    
    // Create content — render simple markdown (bold, code, newlines)
    const contentSpan = document.createElement('span');
    contentSpan.className = 'message-content';
    if (isUser) {
        contentSpan.textContent = text;
    } else {
        contentSpan.innerHTML = renderMarkdown(text);
    }
    
    messageDiv.appendChild(prefixSpan);
    messageDiv.appendChild(contentSpan);
    
    chatMessages.appendChild(messageDiv);
    
    // Auto scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Typing Effect (Simulates thinking)
function showTypingEffect() {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message ai';
    messageDiv.id = 'typing-message';
    
    const prefixSpan = document.createElement('span');
    prefixSpan.className = 'message-prefix';
    prefixSpan.textContent = 'J.A.R.V.I.S:';
    
    const contentSpan = document.createElement('span');
    contentSpan.className = 'message-content analyzing-text';
    contentSpan.innerHTML = 'Analyzing<span class="typing-effect">...</span>';
    
    messageDiv.appendChild(prefixSpan);
    messageDiv.appendChild(contentSpan);
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Render basic markdown: **bold**, `code`, newlines
function renderMarkdown(text) {
    return text
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/`([^`]+)`/g, '<code style="background:rgba(0,217,255,0.12);padding:2px 5px;border-radius:3px;font-family:monospace;">$1</code>')
        .replace(/\n/g, '<br>');
}

// Remove Typing Effect bubble
function removeTypingEffect() {
    const typingMessage = document.getElementById('typing-message');
    if (typingMessage) typingMessage.remove();
}

// Typewriter effect — renders text char by char into an existing element
function typewriterRender(element, text, speed = 18) {
    return new Promise(resolve => {
        const chatMessages = document.getElementById('chatMessages');
        let i = 0;
        // We'll build HTML progressively by appending to a buffer
        const chars = [...text]; // split into proper unicode chars
        function tick() {
            if (i < chars.length) {
                i++;
                element.innerHTML = renderMarkdown(chars.slice(0, i).join(''));
                chatMessages.scrollTop = chatMessages.scrollHeight;
                setTimeout(tick, speed);
            } else {
                resolve();
            }
        }
        tick();
    });
}

// Handle Message Send — async, calls Gemini AI
async function sendMessage() {
    const userInput = document.getElementById('userInput');
    const sendBtn = document.getElementById('sendBtn');
    const message = userInput.value.trim();
    
    if (message === '') return;
    
    // Add user message
    addMessage(message, true);
    userInput.value = '';
    
    // Disable input while waiting
    userInput.disabled = true;
    sendBtn.disabled = true;
    sendBtn.style.opacity = '0.5';
    document.getElementById('typingIndicator').classList.add('show');

    // Show "Analyzing..." bubble
    showTypingEffect();

    try {
        const aiText = await getAIResponse(message);
        
        // Remove typing bubble and show real response with typewriter effect
        removeTypingEffect();
        document.getElementById('typingIndicator').classList.remove('show');

        // Create the AI message element manually so we can typewrite into it
        const chatMessages = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message ai';
        const prefixSpan = document.createElement('span');
        prefixSpan.className = 'message-prefix';
        prefixSpan.textContent = 'J.A.R.V.I.S:';
        const contentSpan = document.createElement('span');
        contentSpan.className = 'message-content';
        messageDiv.appendChild(prefixSpan);
        messageDiv.appendChild(contentSpan);
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        await typewriterRender(contentSpan, aiText);

    } catch (err) {
        removeTypingEffect();
        document.getElementById('typingIndicator').classList.remove('show');
        if (err.message === 'API_KEY_MISSING') {
            addMessage('⚠️ API key not set, sir. Please open script.js and replace GEMINI_API_KEY with your free key from https://aistudio.google.com/app/apikey');
        } else {
            addMessage(`Systems error detected: ${err.message}. Please verify connectivity and try again, sir.`);
        }
    } finally {
        userInput.disabled = false;
        sendBtn.disabled = false;
        sendBtn.style.opacity = '1';
        userInput.focus();
    }
}

// ===================================
// 4. EVENT LISTENERS
// ===================================

document.addEventListener('DOMContentLoaded', () => {
    // Show Iron Man loading animation
    showIronManLoader();
    
    // Create animated background particles
    createBackgroundParticles();
    
    // Initialize Video
    initVideo();
    
    // Update Time Display
    updateTimeDisplay();
    setInterval(updateTimeDisplay, 1000);
    
    // Chat Input Event Listeners
    const userInput = document.getElementById('userInput');
    const sendBtn = document.getElementById('sendBtn');
    
    // Send message on button click
    sendBtn.addEventListener('click', sendMessage);
    
    // Send message on Enter key
    userInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            sendMessage();
        }
    });

    // Handle Suggestion Chips
    document.querySelectorAll('.suggestion-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            userInput.value = chip.textContent;
            sendMessage();
        });
    });
    
    // Remove boot sequence after 3 seconds and show welcome message
    setTimeout(() => {
        const bootSequence = document.querySelector('.boot-sequence');
        if (bootSequence) {
            bootSequence.remove();
        }
        addMessage('System online. Ready to assist you, sir.');
    }, 2500);
});

// ===================================
// 5. UTILITY FUNCTIONS
// ===================================

// Update Time Display
function updateTimeDisplay() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    
    document.getElementById('timeDisplay').textContent = `${hours}:${minutes}:${seconds}`;
}

// ===================================
// COMMENTS & NOTES
// ===================================
/*
VIDEO FEATURES:
1. Autoplay: Video plays automatically when page loads
2. Muted: Video is muted for autoplay (browser requirement)
3. Loop: Video loops continuously
4. Click to Control: Click video to pause/play
5. Hover Glow: Video glows brighter on hover
6. Responsive: Fits perfectly in the container

TO ADD YOUR VIDEO:
1. Place your video file in the same folder as index.html
2. Update the video source: change "your-video.mp4" to your filename
3. Video formats: MP4 (most compatible), WebM, Ogg
4. Supported video types: video/mp4, video/webm, video/ogg

EXAMPLE:
<source src="my-hologram.mp4" type="video/mp4">
<source src="my-hologram.webm" type="video/webm">

CSS FILTERS:
- brightness(1.1): 10% brighter
- contrast(1.2): 20% more contrast
- drop-shadow: Cyan glow effect

CHATBOT FEATURES:
1. Keyword Detection: Searches user input for predefined keywords
2. Contextual Responses: Returns relevant answers from knowledge base
3. Default Fallback: Provides intelligent responses when no keyword matches
4. Typing Animation: Shows "Analyzing..." effect before response
5. Message History: All messages stored in chat panel

ANIMATIONS:
1. Radar Pulses: Background radar effect
2. Neon Glow: Text shadows and box shadows
3. Typing Indicator: Three blinking dots while AI thinks
4. Message Slide: Messages animate in from left
5. Bar Animation: Equalizer bars pulse dynamically

KEYBOARD CONTROLS:
- Type message and press Enter or click Send button
- Click video to pause/play
- Touch support for mobile devices
*/
