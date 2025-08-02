// 7-Day Weather Forecast functionality
document.addEventListener('DOMContentLoaded', function() {
    const cityInput = document.getElementById('cityInput');
    const searchBtn = document.getElementById('searchBtn');
    const loadingState = document.getElementById('loadingState');
    const errorState = document.getElementById('errorState');
    const forecastResults = document.getElementById('forecastResults');
    const locationName = document.getElementById('locationName');
    const locationCountry = document.getElementById('locationCountry');
    const forecastCards = document.getElementById('forecastCards');
    const summaryGrid = document.getElementById('summaryGrid');
    
    // API configuration
    const API_KEY = '592903624e7f5481033eb0f615ec2906';
    const API_BASE_URL = 'https://api.openweathermap.org/data/2.5/forecast';
    
    // Chart instances
    let temperatureChart, precipitationChart, windChart, humidityChart;
    
    // Event listeners
    if (searchBtn) {
        searchBtn.addEventListener('click', getForecast);
    }
    
    if (cityInput) {
        cityInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                getForecast();
            }
        });
    }
    
    // Check for city parameter in URL
    const urlParams = new URLSearchParams(window.location.search);
    const cityParam = urlParams.get('city');
    if (cityParam) {
        cityInput.value = cityParam;
        getForecast();
    }
    
    // Get forecast function
    async function getForecast() {
        const city = cityInput.value.trim();
        
        if (!city) {
            showError('Please enter a city name.');
            return;
        }
        
        try {
            // Show loading state
            showLoading();
            
            // Fetch forecast data
            const forecastData = await fetchForecast(city);
            
            // Display results
            displayForecast(forecastData);
            
        } catch (error) {
            console.error('Error fetching forecast:', error);
            showError('Error fetching forecast data. Please check the city name and try again.');
        }
    }
    
    // Fetch forecast data
    async function fetchForecast(city) {
        const response = await fetch(`${API_BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
        
        if (!response.ok) {
            throw new Error(`City not found: ${city}`);
        }
        
        return await response.json();
    }
    
    // Display forecast results
    function displayForecast(data) {
        // Hide loading and error states
        hideLoading();
        hideError();
        
        // Update location info
        locationName.textContent = data.city.name;
        locationCountry.textContent = data.city.country;
        
        // Process daily data (group by day)
        const dailyData = processDailyData(data.list);
        
        // Display daily forecast cards
        displayDailyCards(dailyData);
        
        // Create charts
        createCharts(dailyData);
        
        // Display summary
        displaySummary(dailyData);
        
        // Show results
        forecastResults.style.display = 'block';
    }
    
    // Process daily data from 3-hour intervals
    function processDailyData(hourlyData) {
        const dailyData = {};
        
        hourlyData.forEach(item => {
            const date = new Date(item.dt * 1000);
            const dayKey = date.toISOString().split('T')[0];
            
            if (!dailyData[dayKey]) {
                dailyData[dayKey] = {
                    date: date,
                    dayName: date.toLocaleDateString('en-US', { weekday: 'long' }),
                    dayShort: date.toLocaleDateString('en-US', { weekday: 'short' }),
                    dateFormatted: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                    temps: [],
                    humidity: [],
                    windSpeed: [],
                    precipitation: [],
                    descriptions: [],
                    icons: []
                };
            }
            
            dailyData[dayKey].temps.push(item.main.temp);
            dailyData[dayKey].humidity.push(item.main.humidity);
            dailyData[dayKey].windSpeed.push(item.wind.speed * 3.6); // Convert to km/h
            dailyData[dayKey].precipitation.push(item.pop * 100); // Convert to percentage
            dailyData[dayKey].descriptions.push(item.weather[0].description);
            dailyData[dayKey].icons.push(item.weather[0].icon);
        });
        
        // Calculate daily averages and extremes
        Object.keys(dailyData).forEach(dayKey => {
            const day = dailyData[dayKey];
            day.maxTemp = Math.max(...day.temps);
            day.minTemp = Math.min(...day.temps);
            day.avgTemp = day.temps.reduce((a, b) => a + b, 0) / day.temps.length;
            day.avgHumidity = day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length;
            day.avgWindSpeed = day.windSpeed.reduce((a, b) => a + b, 0) / day.windSpeed.length;
            day.maxPrecipitation = Math.max(...day.precipitation);
            day.avgPrecipitation = day.precipitation.reduce((a, b) => a + b, 0) / day.precipitation.length;
            
            // Get most common weather description and icon
            const descriptionCounts = {};
            day.descriptions.forEach(desc => {
                descriptionCounts[desc] = (descriptionCounts[desc] || 0) + 1;
            });
            day.mainDescription = Object.keys(descriptionCounts).reduce((a, b) => 
                descriptionCounts[a] > descriptionCounts[b] ? a : b
            );
            
            const iconCounts = {};
            day.icons.forEach(icon => {
                iconCounts[icon] = (iconCounts[icon] || 0) + 1;
            });
            day.mainIcon = Object.keys(iconCounts).reduce((a, b) => 
                iconCounts[a] > iconCounts[b] ? a : b
            );
        });
        
        return dailyData;
    }
    
    // Display daily forecast cards
    function displayDailyCards(dailyData) {
        forecastCards.innerHTML = '';
        
        Object.keys(dailyData).forEach((dayKey, index) => {
            const day = dailyData[dayKey];
            const card = document.createElement('div');
            card.className = 'forecast-card';
            card.onclick = () => selectDay(index);
            
            card.innerHTML = `
                <div class="card-date">
                    <div class="day">${day.dayShort}</div>
                    <div class="date">${day.dateFormatted}</div>
                </div>
                <div class="card-weather">
                    <div class="icon">
                        <img src="https://openweathermap.org/img/wn/${day.mainIcon}@2x.png" alt="${day.mainDescription}">
                    </div>
                    <div class="description">${day.mainDescription}</div>
                </div>
                <div class="card-temp">
                    <div class="temp-high">
                        <div class="label">High</div>
                        <div class="value">${Math.round(day.maxTemp)}°</div>
                    </div>
                    <div class="temp-low">
                        <div class="label">Low</div>
                        <div class="value">${Math.round(day.minTemp)}°</div>
                    </div>
                </div>
                <div class="card-details">
                    <div class="detail-item">
                        <div class="label">Rain</div>
                        <div class="value">${Math.round(day.maxPrecipitation)}%</div>
                    </div>
                    <div class="detail-item">
                        <div class="label">Wind</div>
                        <div class="value">${Math.round(day.avgWindSpeed)} km/h</div>
                    </div>
                </div>
            `;
            
            forecastCards.appendChild(card);
        });
    }
    
    // Select day function
    function selectDay(index) {
        const cards = document.querySelectorAll('.forecast-card');
        cards.forEach(card => card.classList.remove('selected'));
        cards[index].classList.add('selected');
    }
    
    // Create charts
    function createCharts(dailyData) {
        const days = Object.keys(dailyData).map(key => dailyData[key].dayShort);
        const maxTemps = Object.keys(dailyData).map(key => dailyData[key].maxTemp);
        const minTemps = Object.keys(dailyData).map(key => dailyData[key].minTemp);
        const precipitation = Object.keys(dailyData).map(key => dailyData[key].maxPrecipitation);
        const windSpeed = Object.keys(dailyData).map(key => dailyData[key].avgWindSpeed);
        const humidity = Object.keys(dailyData).map(key => dailyData[key].avgHumidity);
        
        // Destroy existing charts
        if (temperatureChart) temperatureChart.destroy();
        if (precipitationChart) precipitationChart.destroy();
        if (windChart) windChart.destroy();
        if (humidityChart) humidityChart.destroy();
        
        // Temperature Chart
        const tempCtx = document.getElementById('temperatureChart').getContext('2d');
        temperatureChart = new Chart(tempCtx, {
            type: 'line',
            data: {
                labels: days,
                datasets: [
                    {
                        label: 'High Temperature',
                        data: maxTemps,
                        borderColor: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4
                    },
                    {
                        label: 'Low Temperature',
                        data: minTemps,
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#ffffff',
                            font: {
                                size: 12
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: '#cbd5e1'
                        },
                        grid: {
                            color: '#374151'
                        }
                    },
                    y: {
                        ticks: {
                            color: '#cbd5e1'
                        },
                        grid: {
                            color: '#374151'
                        }
                    }
                }
            }
        });
        
        // Precipitation Chart
        const precipCtx = document.getElementById('precipitationChart').getContext('2d');
        precipitationChart = new Chart(precipCtx, {
            type: 'bar',
            data: {
                labels: days,
                datasets: [{
                    label: 'Precipitation Probability',
                    data: precipitation,
                    backgroundColor: 'rgba(59, 130, 246, 0.8)',
                    borderColor: '#3b82f6',
                    borderWidth: 2,
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#ffffff',
                            font: {
                                size: 12
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: '#cbd5e1'
                        },
                        grid: {
                            color: '#374151'
                        }
                    },
                    y: {
                        ticks: {
                            color: '#cbd5e1'
                        },
                        grid: {
                            color: '#374151'
                        }
                    }
                }
            }
        });
        
        // Wind Speed Chart
        const windCtx = document.getElementById('windChart').getContext('2d');
        windChart = new Chart(windCtx, {
            type: 'line',
            data: {
                labels: days,
                datasets: [{
                    label: 'Wind Speed',
                    data: windSpeed,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#ffffff',
                            font: {
                                size: 12
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: '#cbd5e1'
                        },
                        grid: {
                            color: '#374151'
                        }
                    },
                    y: {
                        ticks: {
                            color: '#cbd5e1'
                        },
                        grid: {
                            color: '#374151'
                        }
                    }
                }
            }
        });
        
        // Humidity Chart
        const humidityCtx = document.getElementById('humidityChart').getContext('2d');
        humidityChart = new Chart(humidityCtx, {
            type: 'doughnut',
            data: {
                labels: days,
                datasets: [{
                    data: humidity,
                    backgroundColor: [
                        '#ef4444',
                        '#f97316',
                        '#eab308',
                        '#84cc16',
                        '#22c55e',
                        '#06b6d4',
                        '#3b82f6'
                    ],
                    borderWidth: 2,
                    borderColor: '#1a1a1a'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#ffffff',
                            font: {
                                size: 10
                            }
                        }
                    }
                }
            }
        });
    }
    
    // Display weather summary
    function displaySummary(dailyData) {
        const days = Object.keys(dailyData);
        const allTemps = days.flatMap(key => [dailyData[key].maxTemp, dailyData[key].minTemp]);
        const allPrecipitation = days.map(key => dailyData[key].maxPrecipitation);
        const allWindSpeed = days.map(key => dailyData[key].avgWindSpeed);
        const allHumidity = days.map(key => dailyData[key].avgHumidity);
        
        const summary = {
            avgHigh: Math.round(allTemps.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0) / 7),
            avgLow: Math.round(allTemps.filter((_, i) => i % 2 === 1).reduce((a, b) => a + b, 0) / 7),
            maxPrecipitation: Math.round(Math.max(...allPrecipitation)),
            avgWindSpeed: Math.round(allWindSpeed.reduce((a, b) => a + b, 0) / 7),
            avgHumidity: Math.round(allHumidity.reduce((a, b) => a + b, 0) / 7),
            rainyDays: allPrecipitation.filter(p => p > 50).length
        };
        
        summaryGrid.innerHTML = `
            <div class="summary-item">
                <div class="icon">🌡️</div>
                <div class="label">Average High</div>
                <div class="value">${summary.avgHigh}°C</div>
                <div class="description">Weekly average high temperature</div>
            </div>
            <div class="summary-item">
                <div class="icon">❄️</div>
                <div class="label">Average Low</div>
                <div class="value">${summary.avgLow}°C</div>
                <div class="description">Weekly average low temperature</div>
            </div>
            <div class="summary-item">
                <div class="icon">🌧️</div>
                <div class="label">Max Rain Chance</div>
                <div class="value">${summary.maxPrecipitation}%</div>
                <div class="description">Highest precipitation probability</div>
            </div>
            <div class="summary-item">
                <div class="icon">💨</div>
                <div class="label">Avg Wind Speed</div>
                <div class="value">${summary.avgWindSpeed} km/h</div>
                <div class="description">Weekly average wind speed</div>
            </div>
            <div class="summary-item">
                <div class="icon">💧</div>
                <div class="label">Avg Humidity</div>
                <div class="value">${summary.avgHumidity}%</div>
                <div class="description">Weekly average humidity</div>
            </div>
            <div class="summary-item">
                <div class="icon">☔</div>
                <div class="label">Rainy Days</div>
                <div class="value">${summary.rainyDays}/7</div>
                <div class="description">Days with >50% rain chance</div>
            </div>
        `;
    }
    
    // Show loading state
    function showLoading() {
        loadingState.style.display = 'block';
        errorState.style.display = 'none';
        forecastResults.style.display = 'none';
    }
    
    // Hide loading state
    function hideLoading() {
        loadingState.style.display = 'none';
    }
    
    // Show error state
    function showError(message) {
        hideLoading();
        errorState.style.display = 'block';
        forecastResults.style.display = 'none';
        
        const errorMessage = document.getElementById('errorMessage');
        if (errorMessage) {
            errorMessage.textContent = message;
        }
    }
    
    // Hide error state
    function hideError() {
        errorState.style.display = 'none';
    }
}); 