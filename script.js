// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Create floating stars effect
function createFloatingStars() {
    const starsContainer = document.createElement('div');
    starsContainer.className = 'floating-stars';
    starsContainer.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        pointer-events: none;
        z-index: 1;
    `;
    document.body.appendChild(starsContainer);

    for (let i = 0; i < 50; i++) {
        const star = document.createElement('div');
        star.style.cssText = `
            position: absolute;
            width: 2px;
            height: 2px;
            background: rgba(255, 255, 255, 0.8);
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: twinkle ${2 + Math.random() * 3}s infinite;
        `;
        starsContainer.appendChild(star);
    }
}

// Add twinkle animation
const style = document.createElement('style');
style.textContent = `
    @keyframes twinkle {
        0%, 100% { opacity: 0.3; transform: scale(1); }
        50% { opacity: 1; transform: scale(1.2); }
    }
`;
document.head.appendChild(style);

// Initialize floating stars
createFloatingStars();

// Video autoplay optimization
document.addEventListener('DOMContentLoaded', function() {
    const video = document.querySelector('.demo-video');
    
    if (video) {
        // Set video to start at a specific time (in seconds)
        // Change 10 to whatever seconds you want to skip
        const START_TIME = 10; // Skip first 10 seconds
        
        // Set video playback speed (1.0 = normal, 1.5 = 1.5x speed, 2.0 = 2x speed)
        const PLAYBACK_SPEED = 1.8
        ; // 1.5x faster than normal
        
        // Ensure video plays smoothly
        video.addEventListener('loadstart', function() {
            video.style.opacity = '0';
        });
        
        video.addEventListener('loadedmetadata', function() {
            // Set the start time once metadata is loaded
            video.currentTime = START_TIME;
            // Set the playback speed
            video.playbackRate = PLAYBACK_SPEED;
        });
        
        video.addEventListener('canplay', function() {
            video.style.opacity = '1';
            video.style.transition = 'opacity 0.5s ease';
            // Ensure speed is set when video can play
            video.playbackRate = PLAYBACK_SPEED;
        });
        
        // Handle video loading errors gracefully
        video.addEventListener('error', function() {
            console.log('Video failed to load');
        });
        
        // Ensure video starts at the right time when it begins playing
        video.addEventListener('play', function() {
            if (video.currentTime < START_TIME) {
                video.currentTime = START_TIME;
            }
            // Ensure speed is maintained when playing
            video.playbackRate = PLAYBACK_SPEED;
        });
    }
});

// Email persistence helpers (client-side)
function getSavedEmails() {
    try {
        const raw = localStorage.getItem('plus_ai_saved_emails');
        return raw ? JSON.parse(raw) : [];
    } catch (err) {
        console.error('Failed to read saved emails from localStorage', err);
        return [];
    }
}

function saveEmail(email) {
    try {
        const emails = getSavedEmails();
        // Avoid exact duplicates
        if (!emails.includes(email)) {
            emails.push(email);
            localStorage.setItem('plus_ai_saved_emails', JSON.stringify(emails));
        }
        return true;
    } catch (err) {
        console.error('Failed to save email', err);
        return false;
    }
}

function exportEmailsCSV() {
    const emails = getSavedEmails();
    if (!emails.length) {
        showNotification('No saved emails to export.', 'error');
        return;
    }

    const csvContent = 'email\n' + emails.map(e => `"${e.replace(/"/g, '""')}"`).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'saved-emails.csv';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 1000);
}

function createExportButton() {
    const container = document.querySelector('.signup-content') || document.getElementById('signupForm');
    if (!container) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'export-button';
    btn.textContent = 'Export Saved';
    btn.style.cssText = 'margin-left:10px;padding:0.5rem 1rem;border-radius:8px;background:#222;color:#fff;border:1px solid rgba(255,255,255,0.06);cursor:pointer;';
    btn.addEventListener('click', exportEmailsCSV);

    // Insert after the submit button if present
    const submitButton = document.querySelector('.submit-button');
    if (submitButton && submitButton.parentNode) {
        submitButton.parentNode.appendChild(btn);
    } else {
        container.appendChild(btn);
    }
}

// Form submission handling (persist email locally and optionally POST to a backend)
document.getElementById('signupForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const emailEl = document.getElementById('email');
    const email = emailEl.value && emailEl.value.trim();
    const submitButton = document.querySelector('.submit-button');
    const buttonText = submitButton.querySelector('span');

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
        showNotification('Please enter a valid email address.', 'error');
        return;
    }

    // UI feedback
    buttonText.textContent = 'Submitting...';
    submitButton.disabled = true;
    submitButton.style.opacity = '0.7';

    // Save locally first
    const savedLocally = saveEmail(email);

    // Optionally send to backend if endpoint is configured
    const endpoint = window.SIGNUP_ENDPOINT || null; // set this in your page to enable server-side saves
    if (endpoint) {
        fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
        }).then(res => {
            if (!res.ok) throw new Error('Network response was not ok');
            return res.json();
        }).then(() => {
            showNotification('Thank you for your interest! We\'ll be in touch soon.', 'success');
        }).catch(err => {
            console.error('Server save failed', err);
            showNotification('Saved locally but failed to send to server.', 'error');
        }).finally(() => {
            buttonText.textContent = 'Get Early Access';
            submitButton.disabled = false;
            submitButton.style.opacity = '1';
            emailEl.value = '';
        });
    } else {
        // No backend configured — just show success for local save
        if (savedLocally) {
            showNotification('Saved! We\'ll be in touch soon.', 'success');
        } else {
            showNotification('Couldn\'t save your email locally.', 'error');
        }

        // Restore UI
        setTimeout(() => {
            buttonText.textContent = 'Get Early Access';
            submitButton.disabled = false;
            submitButton.style.opacity = '1';
            emailEl.value = '';
        }, 600);
    }
});

// Create export button on load
document.addEventListener('DOMContentLoaded', createExportButton);

// Notification system
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        border-radius: 12px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        transform: translateX(100%);
        transition: transform 0.3s ease;
        backdrop-filter: blur(10px);
        border: 1px solid rgba(255, 255, 255, 0.2);
        max-width: 300px;
    `;
    
    if (type === 'success') {
        notification.style.background = 'linear-gradient(135deg, #10b981, #059669)';
    } else if (type === 'error') {
        notification.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
    } else {
        notification.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
    }
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Auto remove
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Add scroll effect to navbar
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.style.background = 'rgba(10, 10, 10, 0.95)';
        navbar.style.backdropFilter = 'blur(25px)';
    } else {
        navbar.style.background = 'rgba(10, 10, 10, 0.8)';
        navbar.style.backdropFilter = 'blur(20px)';
    }
});

// Add parallax effect to hero section
window.addEventListener('scroll', function() {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    if (hero) {
        hero.style.transform = `translateY(${scrolled * 0.5}px)`;
    }
});

// Add mouse movement effect to hero
document.addEventListener('mousemove', function(e) {
    const hero = document.querySelector('.hero');
    if (hero) {
        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;
        
        hero.style.background = `
            linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%),
            radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(120, 119, 198, 0.3) 0%, transparent 50%),
            radial-gradient(circle at ${(1-x) * 100}% ${(1-y) * 100}%, rgba(255, 119, 198, 0.3) 0%, transparent 50%)
        `;
    }
});

// Add animation on scroll
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animation
document.querySelectorAll('.feature-card, .demo-container, .signup-content').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});