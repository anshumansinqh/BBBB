// Navbar mobile menu functionality
document.addEventListener('DOMContentLoaded', function() {
    const navbarToggle = document.querySelector('.navbar-toggle');
    const navbarMenu = document.querySelector('.navbar-menu');
    const navbarSearch = document.getElementById('navbarSearch');
    
    if (navbarToggle && navbarMenu) {
        navbarToggle.addEventListener('click', function() {
            navbarMenu.classList.toggle('active');
            navbarToggle.classList.toggle('is-active');
        });
        
        // Close mobile menu when clicking on a link
        const navbarLinks = document.querySelectorAll('.navbar-link');
        navbarLinks.forEach(link => {
            link.addEventListener('click', function() {
                navbarMenu.classList.remove('active');
                navbarToggle.classList.remove('is-active');
            });
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', function(event) {
            if (!navbarToggle.contains(event.target) && !navbarMenu.contains(event.target)) {
                navbarMenu.classList.remove('active');
                navbarToggle.classList.remove('is-active');
            }
        });
    }
    
    // Navbar search functionality
    if (navbarSearch) {
        navbarSearch.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                const city = this.value.trim();
                if (city) {
                    // Determine which page to redirect to based on current page
                    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
                    let targetPage = 'weather.html'; // Default to weather page
                    
                    // If we're on the forecast page, redirect to forecast page
                    if (currentPage === 'forecast.html') {
                        targetPage = 'forecast.html';
                    }
                    
                    // Redirect to appropriate page with search parameter
                    window.location.href = `${targetPage}?city=${encodeURIComponent(city)}`;
                }
            }
        });
    }
    
    // Add active class to current page link
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navbarLinks = document.querySelectorAll('.navbar-link');
    
    navbarLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        }
    });
});
