// Weather comparison functionality
document.addEventListener('DOMContentLoaded', function() {
    const city1Input = document.getElementById('city1');
    const city2Input = document.getElementById('city2');
    const compareBtn = document.getElementById('compareBtn');
    const comparisonResults = document.querySelector('.comparison-results');
    const errorDiv = document.querySelector('.error');
    
    // Travel planner elements
    const compareMode = document.getElementById('compareMode');
    const travelMode = document.getElementById('travelMode');
    const compareSearch = document.getElementById('compareSearch');
    const travelSearch = document.getElementById('travelSearch');
    const sourceCityInput = document.getElementById('sourceCity');
    const destinationCityInput = document.getElementById('destinationCity');
    const travelSearchBtn = document.getElementById('travelSearchBtn');
    const travelResults = document.getElementById('travelResults');
    
    // API configuration
    const API_KEY = '592903624e7f5481033eb0f615ec2906';
    const API_BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';
    
    // Event listeners
    if (compareBtn) {
        compareBtn.addEventListener('click', compareWeather);
    }
    
    if (city1Input) {
        city1Input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                compareWeather();
            }
        });
    }
    
    if (city2Input) {
        city2Input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                compareWeather();
            }
        });
    }
    
    // Mode toggle functionality
    if (compareMode && travelMode) {
        compareMode.addEventListener('click', function() {
            setMode('compare');
        });
        
        travelMode.addEventListener('click', function() {
            setMode('travel');
        });
    }
    
    // Travel planner event listeners
    if (travelSearchBtn) {
        travelSearchBtn.addEventListener('click', getTravelWeather);
    }
    
    if (sourceCityInput) {
        sourceCityInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                getTravelWeather();
            }
        });
    }
    
    if (destinationCityInput) {
        destinationCityInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                getTravelWeather();
            }
        });
    }
    
    // Compare weather function
    async function compareWeather() {
        const city1 = city1Input.value.trim();
        const city2 = city2Input.value.trim();
        
        if (!city1 || !city2) {
            showError('Please enter both city names.');
            return;
        }
        
        if (city1.toLowerCase() === city2.toLowerCase()) {
            showError('Please enter two different cities.');
            return;
        }
        
        try {
            // Show loading state
            compareBtn.textContent = 'Comparing...';
            compareBtn.disabled = true;
            
            // Fetch weather for both cities
            const [weather1, weather2] = await Promise.all([
                fetchWeather(city1),
                fetchWeather(city2)
            ]);
            
            // Display results
            displayComparison(weather1, weather2);
            
        } catch (error) {
            console.error('Error comparing weather:', error);
            showError('Error fetching weather data. Please check the city names and try again.');
        } finally {
            // Reset button state
            compareBtn.textContent = 'Compare Weather';
            compareBtn.disabled = false;
        }
    }
    
    // Fetch weather for a single city
    async function fetchWeather(city) {
        const response = await fetch(`${API_BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
        
        if (!response.ok) {
            throw new Error(`City not found: ${city}`);
        }
        
        return await response.json();
    }
    
    // Display comparison results
    function displayComparison(weather1, weather2) {
        // Hide error if visible
        if (errorDiv) {
            errorDiv.style.display = 'none';
        }
        
        // Update city 1 data
        updateCityCard('city1', weather1);
        
        // Update city 2 data
        updateCityCard('city2', weather2);
        
        // Generate comparison summary
        generateComparisonSummary(weather1, weather2);
        
        // Show results
        if (comparisonResults) {
            comparisonResults.style.display = 'block';
        }
    }
    
    // Update individual city card
    function updateCityCard(prefix, weather) {
        const cityName = document.getElementById(`${prefix}Name`);
        const cityCountry = document.getElementById(`${prefix}Country`);
        const cityTemp = document.getElementById(`${prefix}Temp`);
        const cityDesc = document.getElementById(`${prefix}Desc`);
        const cityHumidity = document.getElementById(`${prefix}Humidity`);
        const cityWind = document.getElementById(`${prefix}Wind`);
        const cityPressure = document.getElementById(`${prefix}Pressure`);
        
        if (cityName) cityName.textContent = weather.name;
        if (cityCountry) cityCountry.textContent = weather.sys.country;
        if (cityTemp) cityTemp.textContent = `${Math.round(weather.main.temp)}°C`;
        if (cityDesc) cityDesc.textContent = weather.weather[0].description;
        if (cityHumidity) cityHumidity.textContent = `${weather.main.humidity}%`;
        if (cityWind) cityWind.textContent = `${Math.round(weather.wind.speed * 3.6)} km/h`;
        if (cityPressure) cityPressure.textContent = `${weather.main.pressure} hPa`;
    }
    
    // Generate comparison summary
    function generateComparisonSummary(weather1, weather2) {
        const summaryItems = document.getElementById('summaryItems');
        if (!summaryItems) return;
        
        summaryItems.innerHTML = '';
        
        const comparisons = [
            {
                metric: 'Temperature',
                value1: weather1.main.temp,
                value2: weather2.main.temp,
                unit: '°C',
                lowerIsBetter: false,
                description: 'warmer'
            },
            {
                metric: 'Humidity',
                value1: weather1.main.humidity,
                value2: weather2.main.humidity,
                unit: '%',
                lowerIsBetter: true,
                description: 'less humid'
            },
            {
                metric: 'Wind Speed',
                value1: weather1.wind.speed * 3.6, // Convert to km/h
                value2: weather2.wind.speed * 3.6,
                unit: ' km/h',
                lowerIsBetter: true,
                description: 'calmer'
            },
            {
                metric: 'Pressure',
                value1: weather1.main.pressure,
                value2: weather2.main.pressure,
                unit: ' hPa',
                lowerIsBetter: false,
                description: 'higher pressure'
            }
        ];
        
        comparisons.forEach(comparison => {
            const item = document.createElement('div');
            item.className = 'summary-item';
            
            const diff = comparison.value1 - comparison.value2;
            const absDiff = Math.abs(diff);
            
            let comparisonText = '';
            let winnerClass = '';
            
            if (diff === 0) {
                comparisonText = 'Both cities have the same ' + comparison.metric.toLowerCase();
            } else {
                const isFirstBetter = comparison.lowerIsBetter ? diff < 0 : diff > 0;
                const winner = isFirstBetter ? weather1.name : weather2.name;
                const loser = isFirstBetter ? weather2.name : weather1.name;
                
                if (isFirstBetter) {
                    comparisonText = `${weather1.name} is ${comparison.description} (${weather1.name}: ${comparison.value1.toFixed(1)}${comparison.unit}, ${weather2.name}: ${comparison.value2.toFixed(1)}${comparison.unit})`;
                } else {
                    comparisonText = `${weather2.name} is ${comparison.description} (${weather2.name}: ${comparison.value2.toFixed(1)}${comparison.unit}, ${weather1.name}: ${comparison.value1.toFixed(1)}${comparison.unit})`;
                }
                winnerClass = isFirstBetter ? 'winner' : 'loser';
            }
            
            item.innerHTML = `
                <span class="metric">${comparison.metric}</span>
                <span class="comparison ${winnerClass}">${comparisonText}</span>
            `;
            
            summaryItems.appendChild(item);
        });
    }
    
    // Show error message
    function showError(message) {
        if (comparisonResults) {
            comparisonResults.style.display = 'none';
        }
        
        if (travelResults) {
            travelResults.style.display = 'none';
        }
        
        if (errorDiv) {
            const errorText = document.getElementById('errorMessage');
            if (errorText) {
                errorText.textContent = message;
            }
            errorDiv.style.display = 'block';
        }
    }
    
    // Mode toggle function
    function setMode(mode) {
        if (mode === 'compare') {
            compareMode.classList.add('active');
            travelMode.classList.remove('active');
            compareSearch.style.display = 'block';
            travelSearch.style.display = 'none';
            comparisonResults.style.display = 'none';
            travelResults.style.display = 'none';
            if (errorDiv) errorDiv.style.display = 'none';
        } else if (mode === 'travel') {
            travelMode.classList.add('active');
            compareMode.classList.remove('active');
            travelSearch.style.display = 'block';
            compareSearch.style.display = 'none';
            comparisonResults.style.display = 'none';
            travelResults.style.display = 'none';
            if (errorDiv) errorDiv.style.display = 'none';
        }
    }
    
    // Get travel weather function
    async function getTravelWeather() {
        const sourceCity = sourceCityInput.value.trim();
        const destinationCity = destinationCityInput.value.trim();
        
        if (!sourceCity || !destinationCity) {
            showError('Please enter both source and destination cities.');
            return;
        }
        
        try {
            // Show loading state
            travelSearchBtn.textContent = 'Searching...';
            travelSearchBtn.disabled = true;
            
            // Fetch weather for both cities
            const [sourceWeather, destWeather] = await Promise.all([
                fetchWeather(sourceCity),
                fetchWeather(destinationCity)
            ]);
            
            // Display travel results
            displayTravelWeather(sourceWeather, destWeather);
            
        } catch (error) {
            console.error('Error fetching travel weather:', error);
            showError('One or both cities not found. Please check the city names and try again.');
        } finally {
            // Reset button state
            travelSearchBtn.textContent = 'Compare Weather';
            travelSearchBtn.disabled = false;
        }
    }
    
    // Display travel weather data
    function displayTravelWeather(sourceData, destData) {
        // Hide error if visible
        if (errorDiv) {
            errorDiv.style.display = 'none';
        }
        
        // Update source city weather
        document.getElementById('sourceCityName').textContent = sourceData.name;
        document.getElementById('sourceCountry').textContent = sourceData.sys.country;
        document.getElementById('sourceTemp').textContent = Math.round(sourceData.main.temp);
        document.getElementById('sourceDescription').textContent = sourceData.weather[0].description;
        document.getElementById('sourceHumidity').textContent = `${sourceData.main.humidity}%`;
        document.getElementById('sourceWindSpeed').textContent = `${Math.round(sourceData.wind.speed * 3.6)} km/h`;
        document.getElementById('sourcePressure').textContent = `${sourceData.main.pressure} hPa`;
        
        // Update destination city weather
        document.getElementById('destCityName').textContent = destData.name;
        document.getElementById('destCountry').textContent = destData.sys.country;
        document.getElementById('destTemp').textContent = Math.round(destData.main.temp);
        document.getElementById('destDescription').textContent = destData.weather[0].description;
        document.getElementById('destHumidity').textContent = `${destData.main.humidity}%`;
        document.getElementById('destWindSpeed').textContent = `${Math.round(destData.wind.speed * 3.6)} km/h`;
        document.getElementById('destPressure').textContent = `${destData.main.pressure} hPa`;
        
        // Generate travel summary
        generateTravelSummary(sourceData, destData);
        
        // Show travel results
        travelResults.style.display = 'block';
    }
    
    // Generate travel summary
    function generateTravelSummary(sourceData, destData) {
        const tempDiff = destData.main.temp - sourceData.main.temp;
        const humidityDiff = destData.main.humidity - sourceData.main.humidity;
        const windDiff = (destData.wind.speed - sourceData.wind.speed) * 3.6; // Convert to km/h
        
        const summaryItems = document.getElementById('travelSummaryItems');
        
        summaryItems.innerHTML = `
            <div class="summary-item">
                <div class="icon">🌡️</div>
                <div class="label">Temperature Difference</div>
                <div class="value">${tempDiff > 0 ? '+' : ''}${Math.round(tempDiff)}°C</div>
                <div class="description">
                    ${tempDiff > 0 ? 
                        `<span class="better">Warmer at destination</span>` : 
                        tempDiff < 0 ? 
                        `<span class="worse">Cooler at destination</span>` : 
                        'Same temperature'
                    }
                </div>
            </div>
            <div class="summary-item">
                <div class="icon">💧</div>
                <div class="label">Humidity Difference</div>
                <div class="value">${humidityDiff > 0 ? '+' : ''}${Math.round(humidityDiff)}%</div>
                <div class="description">
                    ${humidityDiff > 0 ? 
                        `<span class="worse">More humid at destination</span>` : 
                        humidityDiff < 0 ? 
                        `<span class="better">Less humid at destination</span>` : 
                        'Same humidity'
                    }
                </div>
            </div>
            <div class="summary-item">
                <div class="icon">💨</div>
                <div class="label">Wind Speed Difference</div>
                <div class="value">${windDiff > 0 ? '+' : ''}${Math.round(windDiff)} km/h</div>
                <div class="description">
                    ${windDiff > 0 ? 
                        `<span class="worse">Windier at destination</span>` : 
                        windDiff < 0 ? 
                        `<span class="better">Calmer at destination</span>` : 
                        'Same wind speed'
                    }
                </div>
            </div>
            <div class="summary-item">
                <div class="icon">🎒</div>
                <div class="label">Travel Recommendation</div>
                <div class="value">${getTravelRecommendation(tempDiff, humidityDiff, windDiff)}</div>
                <div class="description">
                    Based on weather conditions between ${sourceData.name} and ${destData.name}
                </div>
            </div>
        `;
    }
    
    // Get travel recommendation
    function getTravelRecommendation(tempDiff, humidityDiff, windDiff) {
        let score = 0;
        
        // Temperature scoring (prefer moderate temperatures)
        if (Math.abs(tempDiff) < 5) score += 2;
        else if (Math.abs(tempDiff) < 10) score += 1;
        else if (Math.abs(tempDiff) > 15) score -= 1;
        
        // Humidity scoring (prefer lower humidity)
        if (humidityDiff < -10) score += 1;
        else if (humidityDiff > 20) score -= 1;
        
        // Wind scoring (prefer calmer conditions)
        if (windDiff < -5) score += 1;
        else if (windDiff > 10) score -= 1;
        
        if (score >= 3) return 'Excellent';
        else if (score >= 1) return 'Good';
        else if (score >= -1) return 'Fair';
        else return 'Challenging';
    }
}); 