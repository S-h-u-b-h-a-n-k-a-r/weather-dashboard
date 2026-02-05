import { apiKey } from './config.js';

const cardsContainer = document.getElementById('cardsContainer');
const cityInput = document.getElementById('cityInput');
const addCityBtn = document.getElementById('addCityBtn');

const cities = [];

addCityBtn.addEventListener('click', () => addCity());

// Convert Kelvin to Celsius
function kelvinToCelsius(k) { return (k - 273.15).toFixed(1); }

// Add city to dashboard
async function addCity() {
  const cityName = cityInput.value.trim();
  if(!cityName) return alert('Enter a city name!');

  const cityLower = cityName.toLowerCase();
  if(cities.includes(cityLower)) return alert('City already added!');

  cityInput.value = '';
  
  try {
    await displayWeather(cityName);
    cities.push(cityLower);
  } catch(err) {
    alert(`Cannot fetch weather for "${cityName}": ${err.message}`);
    console.error(err);
  }
}

// Display weather card
async function displayWeather(city) {
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}`;
  const res = await fetch(url);
  if(!res.ok) throw new Error(`HTTP error! Status: ${res.status}`);

  const data = await res.json();
  if(data.cod !== 200) throw new Error(data.message);

  const temp = kelvinToCelsius(data.main.temp);
  const humidity = data.main.humidity;
  const wind = data.wind.speed;
  const visibility = (data.visibility/1000).toFixed(1);
  const weatherDesc = data.weather[0].description;
  const icon = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  const sunrise = new Date(data.sys.sunrise*1000).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
  const sunset = new Date(data.sys.sunset*1000).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
  const dateObj = new Date();
  const date = dateObj.toLocaleDateString();
  const day = dateObj.toLocaleDateString('en-US', {weekday:'long'});

  const card = document.createElement('div');
  card.className = 'weather-card';
  card.innerHTML = `
    <div class="city">${data.name}, ${data.sys.country}</div>
    <img class="weather-icon" src="${icon}" alt="${weatherDesc}">
    <div class="temperature">${temp}°C</div>
    <div class="info">
      <div>Wind: ${wind} m/s</div>
      <div>Humidity: ${humidity}%</div>
      <div>Visibility: ${visibility} km</div>
    </div>
    <div class="info">
      <div>Sunrise: ${sunrise}</div>
      <div>Sunset: ${sunset}</div>
    </div>
    <div class="day-date">${day}, ${date}</div>
  `;
  cardsContainer.appendChild(card);
}
