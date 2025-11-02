// Inquiry Form Functionality
class InquiryForm {
    constructor() {
        this.currentStep = 1;
        this.formData = {
            propertyType: '',
            size: 'medium',
            frequency: 'weekly',
            cleanliness: 'normal',
            address: '',
            timeline: '1_week',
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            additionalInfo: ''
        };
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateProgressBar();
    }

    setupEventListeners() {
        // Property card selection
        document.querySelectorAll('.property-card').forEach(card => {
            card.addEventListener('click', () => {
                this.selectPropertyCard(card);
            });
        });

        // Next step buttons
        document.querySelectorAll('.next-step').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const nextStep = parseInt(button.getAttribute('data-next'));
                this.goToStep(nextStep);
            });
        });

        // Previous step buttons
        document.querySelectorAll('.prev-step').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const prevStep = parseInt(button.getAttribute('data-prev'));
                this.goToStep(prevStep);
            });
        });

        // Form input changes for price calculation
        document.querySelectorAll('#size, #frequency, #cleanliness').forEach(select => {
            select.addEventListener('change', () => {
                this.updateFormData();
                this.calculatePrice();
            });
        });

        // Address input
        document.getElementById('address').addEventListener('input', (e) => {
            this.formData.address = e.target.value;
        });

        // Timeline selection
        document.getElementById('timeline').addEventListener('change', (e) => {
            this.formData.timeline = e.target.value;
        });

        // Contact form inputs
        document.querySelectorAll('#firstName, #lastName, #email, #phone, #additionalInfo').forEach(input => {
            input.addEventListener('input', (e) => {
                this.formData[e.target.name] = e.target.value;
                this.updateSummary();
            });
        });

        // Form submission
        document.getElementById('submitInquiry').addEventListener('click', (e) => {
            e.preventDefault();
            this.submitInquiry();
        });

        // Close modal on success
        document.querySelectorAll('.close-modal').forEach(button => {
            button.addEventListener('click', () => {
                this.closeModal();
            });
        });
    }

    selectPropertyCard(card) {
        // Remove active class from all cards
        document.querySelectorAll('.property-card').forEach(c => {
            c.classList.remove('active');
        });

        // Add active class to selected card
        card.classList.add('active');

        // Get property type
        this.formData.propertyType = card.getAttribute('data-type');

        // Enable next button
        const nextButton = document.querySelector('.next-step[data-next="2"]');
        if (nextButton) {
            nextButton.disabled = false;
        }

        // Update price calculation
        this.calculatePrice();
    }

    goToStep(step) {
        // Hide all steps
        document.querySelectorAll('.inquiry-step').forEach(stepEl => {
            stepEl.classList.remove('active');
        });

        // Show target step
        const targetStep = document.getElementById(`step${step}`);
        if (targetStep) {
            targetStep.classList.add('active');
            this.currentStep = step;
            this.updateProgressBar();
        }

        // Update summary when going to step 3
        if (step === 3) {
            this.updateSummary();
        }
    }

    updateProgressBar() {
        // Update progress steps
        document.querySelectorAll('.progress-step').forEach(step => {
            const stepNumber = parseInt(step.getAttribute('data-step'));
            if (stepNumber <= this.currentStep) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });
    }

    updateFormData() {
        this.formData.size = document.getElementById('size').value;
        this.formData.frequency = document.getElementById('frequency').value;
        this.formData.cleanliness = document.getElementById('cleanliness').value;
        this.formData.address = document.getElementById('address').value;
        this.formData.timeline = document.getElementById('timeline').value;
    }

    calculatePrice() {
        if (!this.formData.propertyType) return;

        // Base prices for different cleaning types
        const basePrices = {
            'household': 89,
            'office': 149,
            'deep': 299,
            'construction': 399,
            'commercial': 199,
            'disposal': 249
        };

        // Size multipliers
        const sizeMultipliers = {
            'small': 0.7,
            'medium': 1.0,
            'large': 1.5,
            'xlarge': 2.0
        };

        // Frequency multipliers
        const frequencyMultipliers = {
            'once': 1.0,
            'weekly': 0.8,
            'biweekly': 0.9,
            'monthly': 1.2
        };

        // Cleanliness multipliers
        const cleanlinessMultipliers = {
            'clean': 1.0,
            'normal': 1.1,
            'dirty': 1.3,
            'very_dirty': 1.6
        };

        const basePrice = basePrices[this.formData.propertyType] || 89;
        const sizeMultiplier = sizeMultipliers[this.formData.size] || 1.0;
        const frequencyMultiplier = frequencyMultipliers[this.formData.frequency] || 1.0;
        const cleanlinessMultiplier = cleanlinessMultipliers[this.formData.cleanliness] || 1.0;

        let calculatedPrice = basePrice * sizeMultiplier * frequencyMultiplier * cleanlinessMultiplier;

        // Round to nearest 10
        calculatedPrice = Math.round(calculatedPrice / 10) * 10;

        // Update price display
        const priceElement = document.getElementById('estimatedPrice');
        const priceContainer = document.getElementById('priceEstimate');

        if (priceElement && priceContainer) {
            priceElement.textContent = `€${calculatedPrice}`;
            // Store for submission
            this.formData.estimatedPrice = `€${calculatedPrice}`;
            priceContainer.style.display = 'block';
        }
    }

    updateSummary() {
        const summaryContent = document.getElementById('summaryContent');
        if (!summaryContent) return;

        // Service type translations
        const serviceTypes = {
            'household': { de: 'Haushaltsreinigung', en: 'Household Cleaning' },
            'office': { de: 'Büroreinigung', en: 'Office Cleaning' },
            'deep': { de: 'Grundreinigung', en: 'Deep Cleaning' },
            'construction': { de: 'Baureinigung', en: 'Construction Cleaning' },
            'commercial': { de: 'Gewerbereinigung', en: 'Commercial Cleaning' },
            'disposal': { de: 'Entrümpelung', en: 'Disposal Service' }
        };

        // Size translations
        const sizes = {
            'small': { de: 'Klein (bis 50m²)', en: 'Small (up to 50m²)' },
            'medium': { de: 'Mittel (50-100m²)', en: 'Medium (50-100m²)' },
            'large': { de: 'Groß (100-200m²)', en: 'Large (100-200m²)' },
            'xlarge': { de: 'Sehr groß (200m²+)', en: 'Very large (200m²+)' }
        };

        // Frequency translations
        const frequencies = {
            'once': { de: 'Einmalig', en: 'One-time' },
            'weekly': { de: 'Wöchentlich', en: 'Weekly' },
            'biweekly': { de: 'Zweiwöchentlich', en: 'Bi-weekly' },
            'monthly': { de: 'Monatlich', en: 'Monthly' }
        };

        // Cleanliness translations
        const cleanlinessLevels = {
            'clean': { de: 'Gepflegt', en: 'Well-maintained' },
            'normal': { de: 'Normal verschmutzt', en: 'Normally dirty' },
            'dirty': { de: 'Stark verschmutzt', en: 'Very dirty' },
            'very_dirty': { de: 'Extrem verschmutzt', en: 'Extremely dirty' }
        };

        // Timeline translations
        const timelines = {
            'asap': { de: 'So schnell wie möglich', en: 'As soon as possible' },
            '1_week': { de: 'Innerhalb 1 Woche', en: 'Within 1 week' },
            '2_weeks': { de: '1-2 Wochen', en: '1-2 weeks' },
            '1_month': { de: '2-4 Wochen', en: '2-4 weeks' },
            'flexible': { de: 'Flexibel', en: 'Flexible' }
        };

        // Get current language
        const currentLang = document.documentElement.lang || 'de';

        const serviceTypeText = serviceTypes[this.formData.propertyType]?.[currentLang] || this.formData.propertyType;
        const sizeText = sizes[this.formData.size]?.[currentLang] || this.formData.size;
        const frequencyText = frequencies[this.formData.frequency]?.[currentLang] || this.formData.frequency;
        const cleanlinessText = cleanlinessLevels[this.formData.cleanliness]?.[currentLang] || this.formData.cleanliness;
        const timelineText = timelines[this.formData.timeline]?.[currentLang] || this.formData.timeline;

        summaryContent.innerHTML = `
            <div class="summary-item">
                <strong>${currentLang === 'de' ? 'Service-Typ:' : 'Service Type:'}</strong>
                <span>${serviceTypeText}</span>
            </div>
            <div class="summary-item">
                <strong>${currentLang === 'de' ? 'Größe:' : 'Size:'}</strong>
                <span>${sizeText}</span>
            </div>
            <div class="summary-item">
                <strong>${currentLang === 'de' ? 'Häufigkeit:' : 'Frequency:'}</strong>
                <span>${frequencyText}</span>
            </div>
            <div class="summary-item">
                <strong>${currentLang === 'de' ? 'Zustand:' : 'Condition:'}</strong>
                <span>${cleanlinessText}</span>
            </div>
            <div class="summary-item">
                <strong>${currentLang === 'de' ? 'Zeitplan:' : 'Timeline:'}</strong>
                <span>${timelineText}</span>
            </div>
            <div class="summary-item">
                <strong>${currentLang === 'de' ? 'Adresse:' : 'Address:'}</strong>
                <span>${this.formData.address || (currentLang === 'de' ? 'Nicht angegeben' : 'Not provided')}</span>
            </div>
            <div class="summary-item">
                <strong>${currentLang === 'de' ? 'Name:' : 'Name:'}</strong>
                <span>${this.formData.firstName} ${this.formData.lastName}</span>
            </div>
            <div class="summary-item">
                <strong>${currentLang === 'de' ? 'Kontakt:' : 'Contact:'}</strong>
                <span>${this.formData.email} | ${this.formData.phone}</span>
            </div>
            ${this.formData.additionalInfo ? `
            <div class="summary-item">
                <strong>${currentLang === 'de' ? 'Zusätzliche Info:' : 'Additional Info:'}</strong>
                <span>${this.formData.additionalInfo}</span>
            </div>
            ` : ''}
        `;
    }

    async submitInquiry() {
        // Validate required fields
        if (!this.formData.firstName || !this.formData.lastName || !this.formData.email || !this.formData.phone) {
            this.showMessage(
                document.documentElement.lang === 'de' 
                    ? 'Bitte füllen Sie alle erforderlichen Felder aus.' 
                    : 'Please fill in all required fields.',
                'error'
            );
            return;
        }

        try {
            const submitButton = document.getElementById('submitInquiry');
            const originalText = submitButton.textContent;
            
            // Show loading state
            submitButton.textContent = document.documentElement.lang === 'de' ? 'Wird gesendet...' : 'Sending...';
            submitButton.disabled = true;

            const response = await fetch('/submit_inquiry', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(this.formData)
            });

            const result = await response.json();
            
            if (result.success) {
                this.showSuccess(result);
            } else {
                this.showMessage(result.message, 'error');
            }
        } catch (error) {
            this.showMessage(
                document.documentElement.lang === 'de'
                    ? 'Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.'
                    : 'An error occurred. Please try again.',
                'error'
            );
        } finally {
            // Reset button state
            const submitButton = document.getElementById('submitInquiry');
            submitButton.textContent = document.documentElement.lang === 'de' ? 'Kostenlose Anfrage senden' : 'Send Free Inquiry';
            submitButton.disabled = false;
        }
    }

    showSuccess(result) {
        // Hide all steps
        document.querySelectorAll('.inquiry-step').forEach(step => {
            step.style.display = 'none';
        });

        // Show success message
        const successMessage = document.getElementById('successMessage');
        const successText = document.getElementById('successText');
        const inquiryId = document.getElementById('inquiryId');

        if (successMessage && successText && inquiryId) {
            successText.textContent = result.message;
            inquiryId.textContent = `Anfrage-Nr: ${result.inquiry_id}`;
            successMessage.style.display = 'block';
        }
    }

    showMessage(message, type) {
        // Remove existing messages
        const existingMessage = document.querySelector('.inquiry-message');
        if (existingMessage) {
            existingMessage.remove();
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = `inquiry-message ${type}`;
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

        // Insert message at the top of step 3
        const step3 = document.getElementById('step3');
        if (step3) {
            step3.insertBefore(messageDiv, step3.firstChild);
        }
        
        // Remove message after 5 seconds
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.remove();
            }
        }, 5000);
    }

    resetForm() {
        this.currentStep = 1;
        this.formData = {
            propertyType: '',
            size: 'medium',
            frequency: 'weekly',
            cleanliness: 'normal',
            address: '',
            timeline: '1_week',
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            additionalInfo: ''
        };

        // Reset UI
        document.querySelectorAll('.property-card').forEach(card => {
            card.classList.remove('active');
        });

        document.querySelectorAll('.inquiry-step').forEach(step => {
            step.classList.remove('active');
        });

        document.getElementById('step1').classList.add('active');

        document.querySelectorAll('.progress-step').forEach(step => {
            step.classList.remove('active');
        });

        document.querySelector('.progress-step[data-step="1"]').classList.add('active');

        const nextButton = document.querySelector('.next-step[data-next="2"]');
        if (nextButton) {
            nextButton.disabled = true;
        }

        document.getElementById('priceEstimate').style.display = 'none';
        document.getElementById('successMessage').style.display = 'none';

        // Reset form inputs
        document.getElementById('size').value = 'medium';
        document.getElementById('frequency').value = 'weekly';
        document.getElementById('cleanliness').value = 'normal';
        document.getElementById('address').value = '';
        document.getElementById('timeline').value = '1_week';
        document.getElementById('firstName').value = '';
        document.getElementById('lastName').value = '';
        document.getElementById('email').value = '';
        document.getElementById('phone').value = '';
        document.getElementById('additionalInfo').value = '';
    }

    closeModal() {
        const modal = document.getElementById('inquiryModal');
        if (modal) {
            modal.classList.remove('active');
            document.body.classList.remove('modal-open');
            document.documentElement.style.overflow = '';
            this.resetForm();
        }
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    // Initialize inquiry form
    window.inquiryForm = new InquiryForm();
});