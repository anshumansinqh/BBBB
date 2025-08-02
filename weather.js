// Weather functionality
document.addEventListener('DOMContentLoaded', function() {
    const cityInput = document.getElementById('cityInput');
    const searchBtn = document.getElementById('searchBtn');
    const weatherInfo = document.querySelector('.weather-info');
    const errorDiv = document.querySelector('.error');
    
    // API configuration
    const API_KEY = '592903624e7f5481033eb0f615ec2906';
    const API_BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';
    
    // Check for city parameter in URL (from navbar search)
    const urlParams = new URLSearchParams(window.location.search);
    const cityParam = urlParams.get('city');
    
    if (cityParam && cityInput) {
        cityInput.value = cityParam;
        getWeather();
    }
    
    // Event listeners
    if (searchBtn) {
        searchBtn.addEventListener('click', getWeather);
    }
    
    if (cityInput) {
        cityInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                getWeather();
            }
        });
    }
    
    // Get weather function
    async function getWeather() {
        const city = cityInput.value.trim();
        
        if (!city) {
            showError('Please enter a city name.');
            return;
        }
        
        try {
            // Show loading state
            searchBtn.textContent = 'Searching...';
            searchBtn.disabled = true;
            
            // Make API call
            const response = await fetch(`${API_BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
            
        if (!response.ok) {
                throw new Error('City not found');
            }
            
            const data = await response.json();
            displayWeather(data);
            
        } catch (error) {
            console.error('Error fetching weather:', error);
            showError('City not found. Please check the city name and try again.');
        } finally {
            // Reset button state
            searchBtn.textContent = 'Search';
            searchBtn.disabled = false;
        }
    }
    
    // Display weather data
    function displayWeather(data) {
        // Hide error if visible
        if (errorDiv) {
            errorDiv.style.display = 'none';
        }
        
        // Update weather info
        const cityName = document.getElementById('cityName');
        const country = document.getElementById('country');
        const temp = document.getElementById('temp');
        const description = document.getElementById('description');
        const humidity = document.getElementById('humidity');
        const windSpeed = document.getElementById('windSpeed');
        const pressure = document.getElementById('pressure');
        
        if (cityName) cityName.textContent = data.name;
        if (country) country.textContent = data.sys.country;
        if (temp) temp.textContent = Math.round(data.main.temp);
        if (description) description.textContent = data.weather[0].description;
        if (humidity) humidity.textContent = `${data.main.humidity}%`;
        if (windSpeed) windSpeed.textContent = `${Math.round(data.wind.speed * 3.6)} km/h`; // Convert m/s to km/h
        if (pressure) pressure.textContent = `${data.main.pressure} hPa`;
        
        // Show weather info
        if (weatherInfo) {
            weatherInfo.style.display = 'block';
        }
        
        // Add weather-based background class
        updateBackground(data.weather[0].main);
    }
    
    // Show error message
    function showError(message) {
        if (weatherInfo) {
            weatherInfo.style.display = 'none';
        }
        
        if (errorDiv) {
            const errorText = errorDiv.querySelector('p');
            if (errorText) {
                errorText.textContent = message;
            }
            errorDiv.style.display = 'block';
        }
    }
    
    // Update background based on weather
    function updateBackground(weatherType) {
        // Remove existing weather classes
        document.body.classList.remove('weather-clear', 'weather-clouds', 'weather-rain', 'weather-snow', 'weather-thunderstorm');
        
        // Add appropriate class based on weather
        switch (weatherType.toLowerCase()) {
            case 'clear':
                document.body.classList.add('weather-clear');
                break;
            case 'clouds':
                document.body.classList.add('weather-clouds');
                break;
            case 'rain':
            case 'drizzle':
                document.body.classList.add('weather-rain');
                break;
            case 'snow':
                document.body.classList.add('weather-snow');
                break;
            case 'thunderstorm':
                document.body.classList.add('weather-thunderstorm');
                break;
        }
    }
    
    // Demo function for testing without API key
    function demoWeather() {
        const demoData = {
            name: 'London',
            sys: { country: 'GB' },
            main: {
                temp: 18,
                humidity: 65,
                pressure: 1013
            },
            weather: [{ description: 'partly cloudy' }],
            wind: { speed: 5.2 }
        };
        
        displayWeather(demoData);
    }
    
    // Uncomment the line below to test with demo data (when no API key is available)
    // demoWeather();
});