// Contact form functionality
document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contactForm');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const formData = new FormData(contactForm);
            const name = formData.get('name');
            const email = formData.get('email');
            const subject = formData.get('subject');
            const message = formData.get('message');
            
            // Basic validation
            if (!name || !email || !subject || !message) {
                showMessage('Please fill in all fields.', 'error');
                return;
            }
            
            if (!isValidEmail(email)) {
                showMessage('Please enter a valid email address.', 'error');
                return;
            }
            
            // Simulate form submission (replace with actual API call)
            showMessage('Sending message...', 'info');
            
            setTimeout(() => {
                showMessage('Thank you! Your message has been sent successfully.', 'success');
                contactForm.reset();
            }, 2000);
        });
    }
    
    // Email validation function
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }
    
    // Show message function
    function showMessage(message, type) {
        // Remove existing message
        const existingMessage = document.querySelector('.form-message');
        if (existingMessage) {
            existingMessage.remove();
        }
        
        // Create new message element
        const messageElement = document.createElement('div');
        messageElement.className = `form-message form-message-${type}`;
        messageElement.textContent = message;
        
        // Add styles
        messageElement.style.cssText = `
            padding: 1rem;
            margin-top: 1rem;
            border-radius: 8px;
            font-weight: 500;
            text-align: center;
        `;
        
        // Set colors based on type
        switch (type) {
            case 'success':
                messageElement.style.backgroundColor = 'rgba(34, 197, 94, 0.1)';
                messageElement.style.color = '#4ade80';
                messageElement.style.border = '1px solid rgba(34, 197, 94, 0.3)';
                break;
            case 'error':
                messageElement.style.backgroundColor = 'rgba(220, 38, 38, 0.1)';
                messageElement.style.color = '#fca5a5';
                messageElement.style.border = '1px solid rgba(220, 38, 38, 0.3)';
                break;
            case 'info':
                messageElement.style.backgroundColor = 'rgba(37, 99, 235, 0.1)';
                messageElement.style.color = '#93c5fd';
                messageElement.style.border = '1px solid rgba(37, 99, 235, 0.3)';
                break;
        }
        
        // Insert message after form
        contactForm.appendChild(messageElement);
        
        // Auto-remove success and info messages after 5 seconds
        if (type === 'success' || type === 'info') {
            setTimeout(() => {
                if (messageElement.parentNode) {
                    messageElement.remove();
                }
            }, 5000);
        }
    }
}); 