// Language Toggle Functionality
class LanguageSwitcher {
    constructor() {
        this.currentLang = 'de'; // Default language
        this.languageBtn = document.getElementById('languageBtn');
        this.init();
    }

    init() {
        // Load saved language preference
        const savedLang = localStorage.getItem('preferredLanguage');
        if (savedLang) {
            this.currentLang = savedLang;
        }
        
        this.updateLanguageDisplay();
        this.setupEventListeners();
        this.updateFormPlaceholders();
    }

    setupEventListeners() {
        if (this.languageBtn) {
            this.languageBtn.addEventListener('click', () => {
                this.toggleLanguage();
            });
        }
    }

    toggleLanguage() {
        this.currentLang = this.currentLang === 'de' ? 'en' : 'de';
        this.updateLanguageDisplay();
        this.updateFormPlaceholders();
        this.savePreference();
    }

    updateLanguageDisplay() {
        // Update button text
        if (this.languageBtn) {
            this.languageBtn.textContent = this.currentLang === 'de' ? 'EN' : 'DE';
        }
        
        // Update all elements with data-lang attribute
        const elements = document.querySelectorAll('[data-lang]');
        elements.forEach(element => {
            if (element.getAttribute('data-lang') === this.currentLang) {
                element.style.display = '';
            } else {
                element.style.display = 'none';
            }
        });

        // Update html lang attribute
        document.documentElement.lang = this.currentLang;
    }

    updateFormPlaceholders() {
        // Update form placeholders based on language
        const inputs = document.querySelectorAll('input, textarea');
        inputs.forEach(input => {
            const placeholderDE = input.getAttribute('data-lang-de');
            const placeholderEN = input.getAttribute('data-lang-en');
            
            if (placeholderDE && placeholderEN) {
                input.placeholder = this.currentLang === 'de' ? placeholderDE : placeholderEN;
            }
        });
    }

    savePreference() {
        localStorage.setItem('preferredLanguage', this.currentLang);
    }
}

// Modal Functionality
class ModalManager {
    constructor() {
        this.modal = document.getElementById('inquiryModal');
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Open modal buttons
        document.querySelectorAll('.open-inquiry-modal').forEach(button => {
            button.addEventListener('click', () => {
                this.openModal();
            });
        });

        // Close modal buttons
        document.querySelectorAll('.modal-close, .close-modal').forEach(button => {
            button.addEventListener('click', () => {
                this.closeModal();
            });
        });

        // Close modal when clicking on backdrop
        if (this.modal) {
            this.modal.addEventListener('click', (e) => {
                if (e.target === this.modal || e.target.classList.contains('modal-backdrop')) {
                    this.closeModal();
                }
            });
        }

        // Close modal with ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal.classList.contains('active')) {
                this.closeModal();
            }
        });
    }

    openModal() {
        if (this.modal) {
            this.modal.classList.add('active');
            document.body.classList.add('modal-open');
            document.documentElement.style.overflow = 'hidden';
        }
    }

    closeModal() {
        if (this.modal) {
            this.modal.classList.remove('active');
            document.body.classList.remove('modal-open');
            document.documentElement.style.overflow = '';
            
            // Reset inquiry form if it exists
            const inquiryForm = window.inquiryForm;
            if (inquiryForm) {
                inquiryForm.resetForm();
            }
        }
    }
}

// Button Navigation
function initButtonNavigation() {
    console.log('Initializing button navigation...');
    
    // Handle buttons with data-url attribute
    document.querySelectorAll('button[data-url]').forEach(button => {
        console.log('Found button with URL:', button.getAttribute('data-url'));
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const url = this.getAttribute('data-url');
            console.log('Button clicked, URL:', url);
            if (url && url !== 'null' && url !== 'undefined') {
                window.location.href = url;
            } else {
                console.error('Invalid URL:', url);
            }
        });
    });

    // Also handle buttons with onclick attributes for backward compatibility
    document.querySelectorAll('button[onclick*="window.location.href"]').forEach(button => {
        const onclick = button.getAttribute('onclick');
        if (onclick && !button.hasAttribute('data-url')) {
            // Extract URL from onclick
            const match = onclick.match(/window\.location\.href\s*=\s*'([^']+)'/);
            if (match && match[1]) {
                button.setAttribute('data-url', match[1]);
                button.removeAttribute('onclick');
            }
        }
    });
}

// Form Handling
class ContactForm {
    constructor() {
        this.form = document.getElementById('contactForm');
        this.init();
    }

    init() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleSubmit();
            });
        }
    }

    async handleSubmit() {
        const formData = new FormData(this.form);
        const data = Object.fromEntries(formData);
        
        // Simple validation
        if (!data.name || !data.email || !data.phone || !data.message) {
            this.showMessage('Bitte füllen Sie alle Felder aus.', 'error');
            return;
        }

        try {
            const response = await fetch('/submit_contact', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data)
            });

            const result = await response.json();
            
            if (result.success) {
                this.showMessage(result.message, 'success');
                this.form.reset();
            } else {
                this.showMessage(result.message, 'error');
            }
        } catch (error) {
            this.showMessage('Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.', 'error');
        }
    }

    showMessage(message, type) {
        // Remove existing messages
        const existingMessage = document.querySelector('.form-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `form-message ${type}`;
        messageDiv.textContent = message;
        
        // Add styles
        messageDiv.style.padding = '15px';
        messageDiv.style.margin = '10px 0';
        messageDiv.style.borderRadius = '5px';
        messageDiv.style.textAlign = 'center';
        messageDiv.style.fontWeight = 'bold';
        
        if (type === 'success') {
            messageDiv.style.background = '#d4edda';
            messageDiv.style.color = '#155724';
            messageDiv.style.border = '1px solid #c3e6cb';
        } else {
            messageDiv.style.background = '#f8d7da';
            messageDiv.style.color = '#721c24';
            messageDiv.style.border = '1px solid #f5c6cb';
        }

        if (this.form) {
            this.form.insertBefore(messageDiv, this.form.firstChild);
        }
        
        // Remove message after 5 seconds
        setTimeout(() => {
            messageDiv.remove();
        }, 5000);
    }
}

// Smooth scrolling for navigation links
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            }
        });
    });
}

// Global scroll function
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing scripts...');
    
    new LanguageSwitcher();
    new ModalManager();
    new ContactForm();
    initSmoothScrolling();
    initButtonNavigation();
    
    // Add loading animation
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.3s ease';
    
    setTimeout(() => {
        document.body.style.opacity = '1';
    }, 100);

    console.log('All scripts initialized');
});

// Add some interactive features
document.addEventListener('DOMContentLoaded', () => {
    // Add hover effects to service cards
    const serviceCards = document.querySelectorAll('.service-card');
    serviceCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-10px)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0)';
        });
    });

    // Add hover effects to pricing features
    const pricingFeatures = document.querySelectorAll('.pricing-feature');
    pricingFeatures.forEach(feature => {
        feature.addEventListener('mouseenter', () => {
            feature.style.transform = 'translateY(-5px)';
        });
        
        feature.addEventListener('mouseleave', () => {
            feature.style.transform = 'translateY(0)';
        });
    });
});