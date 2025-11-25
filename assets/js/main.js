/* ===================================
   AuraSync AI - Main JavaScript
   Particle System, Animations & Interactions
   =================================== */

(function() {
    'use strict';

    // ============================================
    // 1. PARTICLE SYSTEM (Canvas Background)
    // ============================================
    
    class ParticleSystem {
        constructor() {
            this.canvas = document.getElementById('particle-canvas');
            if (!this.canvas) return;
            
            this.ctx = this.canvas.getContext('2d');
            this.particles = [];
            this.particleCount = this.getParticleCount();
            this.mouse = { x: null, y: null, radius: 150 };
            this.animationId = null;
            
            this.init();
        }
        
        getParticleCount() {
            // Responsive particle count based on screen size [web:15][web:31]
            const width = window.innerWidth;
            if (width < 768) return 30;
            if (width < 1024) return 50;
            return 80;
        }
        
        init() {
            this.setCanvasSize();
            this.createParticles();
            this.animate();
            
            // Event listeners
            window.addEventListener('resize', () => this.handleResize());
            this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
            this.canvas.addEventListener('mouseleave', () => this.handleMouseLeave());
        }
        
        setCanvasSize() {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }
        
        createParticles() {
            this.particles = [];
            for (let i = 0; i < this.particleCount; i++) {
                this.particles.push(new Particle(this.canvas.width, this.canvas.height));
            }
        }
        
        handleResize() {
            this.setCanvasSize();
            this.particleCount = this.getParticleCount();
            this.createParticles();
        }
        
        handleMouseMove(e) {
            this.mouse.x = e.x;
            this.mouse.y = e.y;
        }
        
        handleMouseLeave() {
            this.mouse.x = null;
            this.mouse.y = null;
        }
        
        connectParticles() {
            // Optimized connection drawing [web:15][web:31]
            for (let i = 0; i < this.particles.length; i++) {
                for (let j = i + 1; j < this.particles.length; j++) {
                    const dx = this.particles[i].x - this.particles[j].x;
                    const dy = this.particles[i].y - this.particles[j].y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    // Only connect particles within threshold distance
                    if (distance < 120) {
                        const opacity = 1 - (distance / 120);
                        this.ctx.strokeStyle = `rgba(0, 217, 255, ${opacity * 0.3})`;
                        this.ctx.lineWidth = 1;
                        this.ctx.beginPath();
                        this.ctx.moveTo(this.particles[i].x, this.particles[i].y);
                        this.ctx.lineTo(this.particles[j].x, this.particles[j].y);
                        this.ctx.stroke();
                    }
                }
            }
        }
        
        animate() {
            // Use requestAnimationFrame for 60fps performance [web:35][web:38]
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
            
            // Update and draw particles
            this.particles.forEach(particle => {
                particle.update(this.mouse);
                particle.draw(this.ctx);
            });
            
            // Draw connections between nearby particles
            this.connectParticles();
            
            this.animationId = requestAnimationFrame(() => this.animate());
        }
        
        destroy() {
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
            }
        }
    }
    
    // ============================================
    // 2. PARTICLE CLASS
    // ============================================
    
    class Particle {
        constructor(canvasWidth, canvasHeight) {
            this.x = Math.random() * canvasWidth;
            this.y = Math.random() * canvasHeight;
            this.size = Math.random() * 2 + 1;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.canvasWidth = canvasWidth;
            this.canvasHeight = canvasHeight;
            
            // Color variations (cyan to purple)
            const colors = [
                'rgba(0, 217, 255, 0.8)',
                'rgba(123, 47, 247, 0.8)',
                'rgba(99, 102, 241, 0.8)'
            ];
            this.color = colors[Math.floor(Math.random() * colors.length)];
        }
        
        update(mouse) {
            // Mouse interaction - particles repel from cursor [web:15]
            if (mouse.x && mouse.y) {
                const dx = this.x - mouse.x;
                const dy = this.y - mouse.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < mouse.radius) {
                    const force = (mouse.radius - distance) / mouse.radius;
                    const directionX = dx / distance;
                    const directionY = dy / distance;
                    this.x += directionX * force * 3;
                    this.y += directionY * force * 3;
                }
            }
            
            // Move particle
            this.x += this.speedX;
            this.y += this.speedY;
            
            // Boundary checking with wrapping [web:36][web:38]
            if (this.x < 0 || this.x > this.canvasWidth) {
                this.speedX *= -1;
            }
            if (this.y < 0 || this.y > this.canvasHeight) {
                this.speedY *= -1;
            }
        }
        
        draw(ctx) {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    // ============================================
    // 3. TYPING ANIMATION
    // ============================================
    
    class TypingAnimation {
        constructor(element, phrases, options = {}) {
            this.element = element;
            this.phrases = phrases;
            this.currentPhraseIndex = 0;
            this.currentCharIndex = 0;
            this.isDeleting = false;
            
            // Options with defaults
            this.typingSpeed = options.typingSpeed || 100;
            this.deletingSpeed = options.deletingSpeed || 50;
            this.pauseDuration = options.pauseDuration || 2000;
            
            this.start();
        }
        
        start() {
            this.type();
        }
        
        type() {
            const currentPhrase = this.phrases[this.currentPhraseIndex];
            
            if (this.isDeleting) {
                // Delete characters
                this.element.textContent = currentPhrase.substring(0, this.currentCharIndex - 1);
                this.currentCharIndex--;
                
                if (this.currentCharIndex === 0) {
                    this.isDeleting = false;
                    this.currentPhraseIndex = (this.currentPhraseIndex + 1) % this.phrases.length;
                    setTimeout(() => this.type(), 500);
                    return;
                }
            } else {
                // Type characters
                this.element.textContent = currentPhrase.substring(0, this.currentCharIndex + 1);
                this.currentCharIndex++;
                
                if (this.currentCharIndex === currentPhrase.length) {
                    this.isDeleting = true;
                    setTimeout(() => this.type(), this.pauseDuration);
                    return;
                }
            }
            
            const speed = this.isDeleting ? this.deletingSpeed : this.typingSpeed;
            setTimeout(() => this.type(), speed);
        }
    }
    
    // ============================================
    // 4. SCROLL REVEAL ANIMATION
    // ============================================
    
    class ScrollReveal {
        constructor(selector, options = {}) {
            this.elements = document.querySelectorAll(selector);
            this.options = {
                threshold: options.threshold || 0.15,
                rootMargin: options.rootMargin || '0px'
            };
            
            this.init();
        }
        
        init() {
            // Use Intersection Observer for performance [web:34][web:37]
            const observerOptions = {
                threshold: this.options.threshold,
                rootMargin: this.options.rootMargin
            };
            
            this.observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('revealed');
                        // Optional: unobserve after reveal for better performance
                        this.observer.unobserve(entry.target);
                    }
                });
            }, observerOptions);
            
            this.elements.forEach(element => {
                this.observer.observe(element);
            });
        }
    }
    
    // ============================================
    // 5. COUNTER ANIMATION
    // ============================================
    
    class CounterAnimation {
        constructor(element) {
            this.element = element;
            this.target = parseFloat(element.dataset.target);
            this.duration = 2000; // 2 seconds
            this.hasAnimated = false;
            
            this.init();
        }
        
        init() {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !this.hasAnimated) {
                        this.animate();
                        this.hasAnimated = true;
                        observer.unobserve(this.element);
                    }
                });
            }, { threshold: 0.5 });
            
            observer.observe(this.element);
        }
        
        animate() {
            const startTime = performance.now();
            const startValue = 0;
            
            const update = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / this.duration, 1);
                
                // Easing function for smooth animation [web:38]
                const easeOutQuart = 1 - Math.pow(1 - progress, 4);
                const currentValue = startValue + (this.target - startValue) * easeOutQuart;
                
                // Format number based on target
                if (this.target >= 1000) {
                    this.element.textContent = (currentValue / 1000).toFixed(1);
                } else if (this.target >= 100) {
                    this.element.textContent = Math.floor(currentValue);
                } else {
                    this.element.textContent = currentValue.toFixed(1);
                }
                
                if (progress < 1) {
                    requestAnimationFrame(update);
                }
            };
            
            requestAnimationFrame(update);
        }
    }
    
    // ============================================
    // 6. NAVIGATION
    // ============================================
    
    class Navigation {
        constructor() {
            this.header = document.getElementById('header');
            this.navToggle = document.getElementById('nav-toggle');
            this.navClose = document.getElementById('nav-close');
            this.navMenu = document.getElementById('nav-menu');
            this.navLinks = document.querySelectorAll('.nav__link');
            
            this.init();
        }
        
        init() {
            // Scroll effect
            window.addEventListener('scroll', () => this.handleScroll());
            
            // Mobile menu toggle
            if (this.navToggle) {
                this.navToggle.addEventListener('click', () => this.toggleMenu());
            }
            
            if (this.navClose) {
                this.navClose.addEventListener('click', () => this.closeMenu());
            }
            
            // Close menu when clicking nav links
            this.navLinks.forEach(link => {
                link.addEventListener('click', () => this.closeMenu());
            });
            
            // Active link on scroll
            window.addEventListener('scroll', () => this.setActiveLink());
        }
        
        handleScroll() {
            if (window.scrollY > 50) {
                this.header.classList.add('scrolled');
            } else {
                this.header.classList.remove('scrolled');
            }
        }
        
        toggleMenu() {
            this.navMenu.classList.toggle('show-menu');
            document.body.style.overflow = this.navMenu.classList.contains('show-menu') ? 'hidden' : '';
        }
        
        closeMenu() {
            this.navMenu.classList.remove('show-menu');
            document.body.style.overflow = '';
        }
        
        setActiveLink() {
            const sections = document.querySelectorAll('section[id]');
            const scrollY = window.pageYOffset;
            
            sections.forEach(section => {
                const sectionHeight = section.offsetHeight;
                const sectionTop = section.offsetTop - 100;
                const sectionId = section.getAttribute('id');
                const link = document.querySelector(`.nav__link[href*="${sectionId}"]`);
                
                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    link?.classList.add('active');
                } else {
                    link?.classList.remove('active');
                }
            });
        }
    }
    
    // ============================================
    // 7. PRICING TOGGLE
    // ============================================
    
    class PricingToggle {
        constructor() {
            this.toggle = document.getElementById('pricing-toggle');
            this.monthlyLabel = document.getElementById('monthly-label');
            this.yearlyLabel = document.getElementById('yearly-label');
            this.priceAmounts = document.querySelectorAll('.pricing-card__price .amount[data-monthly]');
            this.isYearly = false;
            
            if (this.toggle) this.init();
        }
        
        init() {
            this.toggle.addEventListener('click', () => this.handleToggle());
        }
        
        handleToggle() {
            this.isYearly = !this.isYearly;
            this.toggle.classList.toggle('active');
            
            // Update label states
            if (this.isYearly) {
                this.monthlyLabel.classList.remove('active');
                this.yearlyLabel.classList.add('active');
            } else {
                this.monthlyLabel.classList.add('active');
                this.yearlyLabel.classList.remove('active');
            }
            
            // Update prices with animation
            this.priceAmounts.forEach(amount => {
                const monthly = amount.dataset.monthly;
                const yearly = amount.dataset.yearly;
                
                // Fade out
                amount.style.opacity = '0';
                amount.style.transform = 'translateY(-10px)';
                
                setTimeout(() => {
                    amount.textContent = this.isYearly ? yearly : monthly;
                    
                    // Fade in
                    amount.style.opacity = '1';
                    amount.style.transform = 'translateY(0)';
                }, 150);
            });
        }
    }
    
    // ============================================
    // 8. FORM HANDLING
    // ============================================
    
    class FormHandler {
        constructor(formSelector) {
            this.form = document.querySelector(formSelector);
            if (this.form) this.init();
        }
        
        init() {
            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        }
        
        handleSubmit(e) {
            e.preventDefault();
            
            const formData = new FormData(this.form);
            const email = formData.get('email') || this.form.querySelector('input[type="email"]')?.value;
            
            // Basic validation
            if (!this.validateEmail(email)) {
                this.showMessage('Please enter a valid email address', 'error');
                return;
            }
            
            // Simulate form submission
            this.showMessage('Thank you for subscribing!', 'success');
            this.form.reset();
        }
        
        validateEmail(email) {
            const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return regex.test(email);
        }
        
        showMessage(message, type) {
            // Create toast notification
            const toast = document.createElement('div');
            toast.className = `toast toast--${type}`;
            toast.textContent = message;
            toast.style.cssText = `
                position: fixed;
                bottom: 20px;
                right: 20px;
                padding: 1rem 1.5rem;
                background: ${type === 'success' ? '#00d9ff' : '#ff4444'};
                color: white;
                border-radius: 0.5rem;
                font-weight: 600;
                z-index: 9999;
                animation: slideIn 0.3s ease;
            `;
            
            document.body.appendChild(toast);
            
            setTimeout(() => {
                toast.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        }
    }
    
    // ============================================
    // 9. SMOOTH SCROLL
    // ============================================
    
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                if (href === '#') return;
                
                e.preventDefault();
                const target = document.querySelector(href);
                
                if (target) {
                    const headerOffset = 80;
                    const targetPosition = target.offsetTop - headerOffset;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }
    
    // ============================================
    // 10. INITIALIZATION
    // ============================================
    
    function init() {
        // Initialize all components when DOM is ready
        
        // Particle system
        const particleSystem = new ParticleSystem();
        
        // Typing animation in hero
        const typingElement = document.getElementById('typing-text');
        if (typingElement) {
            new TypingAnimation(typingElement, [
                'Intelligent Automation',
                'AI-Powered Insights',
                'Real-Time Analytics',
                'Future of SaaS'
            ]);
        }
        
        // Scroll reveal animations [web:34][web:37]
        new ScrollReveal('.reveal-on-scroll');
        
        // Counter animations
        document.querySelectorAll('.stat-number[data-target]').forEach(element => {
            new CounterAnimation(element);
        });
        
        // Navigation
        new Navigation();
        
        // Pricing toggle
        new PricingToggle();
        
        // Form handling
        new FormHandler('#newsletter-form');
        
        // Smooth scroll
        initSmoothScroll();
        
        // Performance optimization: Cleanup on page unload
        window.addEventListener('beforeunload', () => {
            particleSystem.destroy();
        });
    }
    
    // Run initialization when DOM is fully loaded
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
})();
