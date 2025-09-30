// IAflow Landing Page - Interactive Workflow Form
// Smart, Discret, Respecté

class WorkflowForm {
    constructor() {
        this.currentStep = 1;
        this.formData = {};
        this.userProfile = null; // 'entrepreneur' or 'dreamer'
        
        this.init();
    }

    init() {
        // Initialize dynamic title animation
        this.initDynamicTitle();
        
        // Initialize form interactions
        this.initFormInteractions();
        
        // Initialize footer animation
        this.initFooterAnimation();
        
        // Initialize form submission
        this.initFormSubmission();
    }

    initDynamicTitle() {
        const titleElement = document.getElementById('dynamicTitle');
        
        // After 3 seconds, change the title
        setTimeout(() => {
            titleElement.style.opacity = '0';
            titleElement.style.transform = 'translateY(-10px)';
            
            setTimeout(() => {
                titleElement.textContent = 'Reprenez le contrôle.';
                titleElement.style.opacity = '1';
                titleElement.style.transform = 'translateY(0)';
            }, 300);
        }, 3000);
    }

    initFormInteractions() {
        // Handle input interactions for step progression
        document.addEventListener('input', (e) => {
            if (e.target.matches('input[type="text"], input[type="email"], input[type="tel"], textarea')) {
                this.handleInputChange(e.target);
            }
        });

        // Handle Enter key for progression
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && e.target.matches('input[type="text"], input[type="email"], input[type="tel"]')) {
                e.preventDefault();
                this.progressToNextStep();
            }
        });

        // Handle choice button clicks
        document.addEventListener('click', (e) => {
            if (e.target.matches('.choice-btn')) {
                this.handleChoiceSelection(e.target);
            }
        });
    }

    handleInputChange(input) {
        const value = input.value.trim();
        const currentNode = input.closest('.workflow-node');
        
        if (value) {
            // Store the value
            this.formData[input.name] = value;
            
            // Add visual feedback
            input.style.borderColor = '#9F7AEA';
            input.style.boxShadow = '0 0 0 2px rgba(159, 122, 234, 0.2)';
            
            // Enable progression after a short delay
            clearTimeout(this.progressTimeout);
            this.progressTimeout = setTimeout(() => {
                if (this.canProgressFromCurrentStep()) {
                    this.showProgressIndicator(currentNode);
                }
            }, 1000);
        }
    }

    canProgressFromCurrentStep() {
        switch (this.currentStep) {
            case 1: return this.formData.prenom && this.formData.prenom.length > 1;
            case 2: return this.formData.email && this.isValidEmail(this.formData.email);
            case 3: return this.formData.telephone && this.formData.telephone.length > 8;
            case 4: return this.userProfile !== null;
            case 5: return this.formData.objectif && this.formData.objectif.length > 10;
            default: return false;
        }
    }

    showProgressIndicator(node) {
        // Add a subtle glow effect to indicate readiness
        node.style.boxShadow = '0 0 20px rgba(159, 122, 234, 0.3)';
        
        // Auto-progress after 2 seconds if user doesn't manually progress
        setTimeout(() => {
            if (this.canProgressFromCurrentStep()) {
                this.progressToNextStep();
            }
        }, 2000);
    }

    progressToNextStep() {
        if (!this.canProgressFromCurrentStep()) return;

        const currentNode = document.querySelector(`.workflow-node[data-step="${this.currentStep}"]`);
        
        // Mark current node as completed
        currentNode.classList.add('completed');
        currentNode.classList.remove('active');
        
        // Show connector
        const connector = currentNode.querySelector('.node-connector');
        if (connector) {
            connector.style.opacity = '1';
        }

        // Progress to next step
        this.currentStep++;
        this.createNextNode();
    }

    createNextNode() {
        const workflowForm = document.getElementById('workflowForm');
        let nodeHTML = '';

        switch (this.currentStep) {
            case 2:
                nodeHTML = this.createEmailNode();
                break;
            case 3:
                nodeHTML = this.createPhoneNode();
                break;
            case 4:
                nodeHTML = this.createProfileNode();
                break;
            case 5:
                nodeHTML = this.createObjectiveNode();
                break;
            case 6:
                this.showTrustTelling();
                return;
            default:
                return;
        }

        // Add new node
        workflowForm.insertAdjacentHTML('beforeend', nodeHTML);
        
        // Animate new node
        const newNode = workflowForm.lastElementChild;
        setTimeout(() => {
            newNode.classList.add('active');
        }, 100);

        // Focus on new input
        const newInput = newNode.querySelector('input, textarea, .choice-btn');
        if (newInput && newInput.tagName !== 'BUTTON') {
            setTimeout(() => newInput.focus(), 300);
        }
    }

    createEmailNode() {
        return `
            <div class="workflow-node" id="node-2" data-step="2">
                <div class="node-content">
                    <label for="email">E-mail</label>
                    <input type="email" id="email" name="email" required>
                </div>
                <div class="node-connector"></div>
            </div>
        `;
    }

    createPhoneNode() {
        return `
            <div class="workflow-node" id="node-3" data-step="3">
                <div class="node-content">
                    <label for="telephone">Numéro de téléphone (pour WhatsApp)</label>
                    <input type="tel" id="telephone" name="telephone" required>
                </div>
                <div class="node-connector"></div>
            </div>
        `;
    }

    createProfileNode() {
        return `
            <div class="workflow-node" id="node-4" data-step="4">
                <div class="node-content">
                    <label>Vous êtes plutôt...</label>
                    <div class="choice-buttons">
                        <button type="button" class="choice-btn" data-profile="entrepreneur">
                            Entrepreneur
                        </button>
                        <button type="button" class="choice-btn" data-profile="dreamer">
                            Rêveur / Apprenant
                        </button>
                    </div>
                </div>
                <div class="node-connector"></div>
            </div>
        `;
    }

    createObjectiveNode() {
        const isEntrepreneur = this.userProfile === 'entrepreneur';
        const question = isEntrepreneur 
            ? "Quel est votre plus grand défi actuellement ?"
            : "Qu'est-ce que vous souhaitez accomplir avec l'IA ?";
        
        return `
            <div class="workflow-node" id="node-5" data-step="5">
                <div class="node-content">
                    <label for="objectif">${question}</label>
                    <textarea id="objectif" name="objectif" required placeholder="Décrivez votre situation en quelques mots..."></textarea>
                </div>
                <div class="node-connector"></div>
            </div>
        `;
    }

    handleChoiceSelection(button) {
        const profile = button.dataset.profile;
        const allButtons = button.parentNode.querySelectorAll('.choice-btn');
        
        // Update visual state
        allButtons.forEach(btn => btn.classList.remove('selected'));
        button.classList.add('selected');
        
        // Store selection
        this.userProfile = profile;
        this.formData.profile = profile;
        
        // Auto-progress after selection
        setTimeout(() => {
            this.progressToNextStep();
        }, 800);
    }

    showTrustTelling() {
        const trustTelling = document.getElementById('trustTelling');
        trustTelling.style.display = 'block';
        
        setTimeout(() => {
            trustTelling.classList.add('show');
            
            // Create final button after trust-telling appears
            setTimeout(() => {
                this.createFinalButton();
            }, 500);
        }, 100);
    }

    createFinalButton() {
        const workflowForm = document.getElementById('workflowForm');
        
        const buttonHTML = `
            <div class="workflow-node" id="final-node" data-step="final">
                <div class="node-content">
                    <button type="submit" class="final-button" id="finalButton">
                        Activer mon Accès
                    </button>
                </div>
            </div>
        `;
        
        workflowForm.insertAdjacentHTML('beforeend', buttonHTML);
        
        // Animate final button
        const finalNode = workflowForm.lastElementChild;
        setTimeout(() => {
            finalNode.classList.add('active');
        }, 100);
        
        // Add final connector from last node
        const lastNode = document.querySelector('.workflow-node[data-step="5"]');
        if (lastNode) {
            const connector = lastNode.querySelector('.node-connector');
            if (connector) {
                connector.style.opacity = '1';
            }
        }
    }

    initFormSubmission() {
        document.addEventListener('click', (e) => {
            if (e.target.id === 'finalButton') {
                e.preventDefault();
                this.submitForm();
            }
        });
    }

    async submitForm() {
        const button = document.getElementById('finalButton');
        const originalText = button.textContent;
        
        // Show loading state
        button.textContent = 'Activation en cours...';
        button.disabled = true;
        button.style.opacity = '0.7';
        
        try {
            // Track Facebook Pixel event
            if (typeof fbq !== 'undefined') {
                fbq('track', 'Lead', {
                    content_name: 'IAflow Community Join',
                    content_category: 'Lead Generation',
                    value: 1,
                    currency: 'EUR'
                });
            }
            
            // Prepare form data
            const submissionData = {
                prenom: this.formData.prenom,
                email: this.formData.email,
                telephone: this.formData.telephone,
                profile: this.formData.profile,
                objectif: this.formData.objectif,
                timestamp: new Date().toISOString(),
                source: 'Landing Page IAflow'
            };
            
            // Submit to Netlify Forms (will be configured)
            await this.submitToNetlify(submissionData);
            
            // Show success and redirect
            this.showSuccess();
            
        } catch (error) {
            console.error('Submission error:', error);
            this.showError();
        }
    }

    async submitToNetlify(data) {
        // Submit to both Netlify Forms and our custom function
        const formData = new URLSearchParams({
            'form-name': 'iaflow-leads',
            ...data
        });

        // Submit to Netlify Forms for backup
        const netlifyResponse = fetch('/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData.toString()
        });

        // Submit to our custom function for email notification
        const functionResponse = fetch('/.netlify/functions/send-lead-notification', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData.toString()
        });

        // Wait for both requests
        const [netlifyResult, functionResult] = await Promise.allSettled([
            netlifyResponse, 
            functionResponse
        ]);

        // Check if at least one succeeded
        if (netlifyResult.status === 'rejected' && functionResult.status === 'rejected') {
            throw new Error('Both submission methods failed');
        }

        return { netlifyResult, functionResult };
    }

    showSuccess() {
        const button = document.getElementById('finalButton');
        
        // Show success state
        button.textContent = '✓ Accès Activé !';
        button.style.background = 'linear-gradient(135deg, #10B981 0%, #059669 100%)';
        
        // Redirect to WhatsApp after 2 seconds
        setTimeout(() => {
            window.open('https://chat.whatsapp.com/HdI1sWbPgrG8Q4O19OLfdr?mode=ems_copy_t', '_blank');
            
            // Show final message
            setTimeout(() => {
                this.showFinalMessage();
            }, 1000);
        }, 2000);
    }

    showError() {
        const button = document.getElementById('finalButton');
        
        button.textContent = 'Erreur - Réessayer';
        button.style.background = 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)';
        button.disabled = false;
        button.style.opacity = '1';
        
        // Reset after 3 seconds
        setTimeout(() => {
            button.textContent = 'Activer mon Accès';
            button.style.background = 'var(--gradient-neural)';
        }, 3000);
    }

    showFinalMessage() {
        const workflowForm = document.getElementById('workflowForm');
        
        const messageHTML = `
            <div class="success-message show">
                <h3>Bienvenue dans la communauté IAflow !</h3>
                <p>Vous devriez maintenant être connecté au groupe WhatsApp. Si ce n'est pas le cas, 
                <a href="https://chat.whatsapp.com/HdI1sWbPgrG8Q4O19OLfdr?mode=ems_copy_t" target="_blank" style="color: white; text-decoration: underline;">cliquez ici</a>.</p>
            </div>
        `;
        
        workflowForm.insertAdjacentHTML('beforeend', messageHTML);
    }

    initFooterAnimation() {
        // Animate copyright when user scrolls to bottom
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const copyright = document.getElementById('copyright');
                    
                    // Add connecting line animation
                    setTimeout(() => {
                        copyright.classList.add('show');
                    }, 300);
                }
            });
        }, { threshold: 0.5 });

        const footer = document.querySelector('.footer');
        if (footer) {
            observer.observe(footer);
        }
    }

    // Utility functions
    isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
}

// Initialize the workflow form when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new WorkflowForm();
});

// Add some neural effects
class NeuralEffects {
    constructor() {
        this.initParallax();
        this.initHoverEffects();
    }

    initParallax() {
        // Subtle parallax effect for the photo
        window.addEventListener('scroll', () => {
            const scrolled = window.pageYOffset;
            const photo = document.querySelector('.profile-photo');
            
            if (photo) {
                const rate = scrolled * -0.1;
                photo.style.transform = `translateY(${rate}px)`;
            }
        });
    }

    initHoverEffects() {
        // Add neural glow effects on hover
        document.addEventListener('mouseover', (e) => {
            if (e.target.matches('.workflow-node.active .node-content')) {
                e.target.style.boxShadow = '0 0 30px rgba(159, 122, 234, 0.2)';
            }
        });

        document.addEventListener('mouseout', (e) => {
            if (e.target.matches('.workflow-node .node-content')) {
                e.target.style.boxShadow = '';
            }
        });
    }
}

// Initialize neural effects
document.addEventListener('DOMContentLoaded', () => {
    new NeuralEffects();
});

// Add smooth scrolling for any internal links
document.addEventListener('click', (e) => {
    if (e.target.matches('a[href^="#"]')) {
        e.preventDefault();
        const target = document.querySelector(e.target.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }
});

// Performance optimization: Preload WhatsApp link
document.addEventListener('DOMContentLoaded', () => {
    const link = document.createElement('link');
    link.rel = 'dns-prefetch';
    link.href = '//chat.whatsapp.com';
    document.head.appendChild(link);
});
