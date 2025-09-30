const apiKey = "YOUR_KEY"; // Replace with your OpenWeather API key
const cityData = [];

const cityList = document.getElementById("cityList");
const createBtn = document.getElementById("createBtn");
const cityInput = document.getElementById("cityInput");

// Map weather conditions to symbols
const weatherSymbols = {
    Clear: "☀️",
    Clouds: "☁️",
    Rain: "🌧️",
    Drizzle: "🌦️",
    Thunderstorm: "⛈️",
    Snow: "❄️",
    Mist: "🌫️",
    Smoke: "💨",
    Haze: "🌫️",
    Dust: "💨",
    Fog: "🌫️",
    Sand: "💨",
    Ash: "🌋",
    Squall: "🌬️",
    Tornado: "🌪️"
};

// Fetch weather from OpenWeather
async function fetchWeather(city) {
    try {
        const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apiKey}`);
        if (!response.ok) throw new Error("City not found");
        const data = await response.json();
        return {
            city: data.name,
            temp: data.main.temp,
            condition: data.weather[0].main
        };
    } catch (err) {
        alert(err.message);
        return null;
    }
}

// Render city cards
function renderCities() {
    cityList.innerHTML = "";
    cityData.forEach((city, index) => {
        const card = document.createElement("div");
        card.className = "city-card";

        const info = document.createElement("div");
        info.className = "city-info";
        info.innerHTML = `
            <span class="weather-symbol">${weatherSymbols[city.condition] || "❔"}</span>
            <span>${city.city}</span>
            <span>${city.temp.toFixed(1)}°C</span>
            <span>${city.condition}</span>
        `;

        const buttons = document.createElement("div");
        buttons.innerHTML = `
            <button class="update-btn">✏️ Update</button>
            <button class="delete-btn">🗑️ Delete</button>
        `;

        buttons.querySelector(".update-btn").onclick = async () => {
            const newCity = prompt("Enter new city name", city.city);
            if (newCity) {
                const weather = await fetchWeather(newCity);
                if (weather) {
                    cityData[index] = weather;
                    renderCities();
                }
            }
        };

        buttons.querySelector(".delete-btn").onclick = () => {
            cityData.splice(index, 1);
            renderCities();
        };

        card.appendChild(info);
        card.appendChild(buttons);
        cityList.appendChild(card);
    });
}

// Add city
createBtn.addEventListener("click", async () => {
    const city = cityInput.value.trim();
    if (!city) {
        alert("Enter a city name");
        return;
    }
    const weather = await fetchWeather(city);
    if (weather) {
        cityData.push(weather);
        cityInput.value = "";
        renderCities();
    }
});
