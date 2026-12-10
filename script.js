// ==================================
// CROPSMART - CROP RECOMMENDATION
// ==================================

const cropForm = document.getElementById("cropForm");
const result = document.getElementById("result");

// Crop information and demonstration rules
const crops = [
    {
        name: "Rice",
        icon: "🌾",
        image: "images/rice.png",
        description: "Rice is a major food crop that generally grows well in warm conditions with sufficient water.",
        ranges: [
            [60, 100], [30, 60], [30, 60],
            [5.5, 7], [20, 35], [150, 300]
        ]
    },
    {
        name: "Maize",
        icon: "🌽",
        image: "images/maize.png",
        description: "Maize is a versatile cereal crop used for food, animal feed and various products.",
        ranges: [
            [60, 100], [30, 60], [15, 50],
            [5.5, 7.5], [18, 32], [100, 250]
        ]
    },
    {
        name: "Wheat",
        icon: "🌾",
        image: "images/wheat.png",
        description: "Wheat is an important cereal crop commonly grown in cooler growing conditions.",
        ranges: [
            [50, 100], [30, 60], [20, 50],
            [6, 7.5], [10, 25], [30, 100]
        ]
    },
    {
        name: "Cotton",
        icon: "☁️",
        image: "images/cotton.png",
        description: "Cotton is an important commercial crop used in the textile industry.",
        ranges: [
            [80, 140], [35, 70], [15, 50],
            [5.5, 8], [21, 35], [50, 200]
        ]
    }
];

// Read input values
function getInputValues() {
    return [
        Number(document.getElementById("nitrogen").value),
        Number(document.getElementById("phosphorus").value),
        Number(document.getElementById("potassium").value),
        Number(document.getElementById("ph").value),
        Number(document.getElementById("temperature").value),
        Number(document.getElementById("rainfall").value)
    ];
}

// Calculate demonstration suitability score
function calculateScore(values, ranges) {
    let score = 0;

    values.forEach((value, index) => {
        const [minimum, maximum] = ranges[index];

        if (value >= minimum && value <= maximum) {
            score++;
        }
    });

    return score;
}

// Display crop cards
function displayResults(recommendations) {

    if (recommendations.length === 0) {
        result.innerHTML = `
            <div class="result-card">
                <h3>No matching crops found</h3>
                <p>Try entering different soil and weather values.</p>
            </div>
        `;
        return;
    }

    const cards = recommendations.map(crop => `
        <div class="feature-card crop-result-card">
            <img src="${crop.image}" alt="${crop.name}" class="crop-image">
            <h3>${crop.name}</h3>
            <p>${crop.description}</p>

            <h4>Suitability Score: ${crop.score}/6</h4>

            <div style="
                background:#dcebdc;
                height:9px;
                border-radius:10px;
                margin-top:15px;
                overflow:hidden;
            ">
                <div style="
                    width:${crop.score / 6 * 100}%;
                    height:100%;
                    background:#269653;
                    border-radius:10px;
                "></div>
            </div>
        </div>
    `).join("");

    result.innerHTML = `
        <div class="result-card">
            <h3>🌱 Recommended Crop Suggestions</h3>

            <p>
                Based on your entered soil and weather values,
                here are the matching crops.
            </p>

            <div class="feature-grid" style="margin-top:25px;">
                ${cards}
            </div>

            <p style="margin-top:20px;">
                <strong>Note:</strong> These are basic rule-based
                demonstration scores for an academic project,
                not scientifically validated farming recommendations.
            </p>
        </div>
    `;
}

// Crop form submission
cropForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const values = getInputValues();

    if (!values.every(Number.isFinite)) {
        alert("Please enter valid numbers.");
        return;
    }

    const recommendations = crops.map(crop => ({
        ...crop,
        score: calculateScore(values, crop.ranges)
    }));

    const highestScore = Math.max(
        ...recommendations.map(crop => crop.score)
    );

    const bestCrops = recommendations.filter(
        crop => crop.score === highestScore
    );

    displayResults(bestCrops);

    // Bring crop results and weather shortcut into view
    document.querySelector(".weather-shortcut").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
});


// ==================================
// WEATHER FEATURE
// ==================================

const openWeatherBtn = document.getElementById("openWeatherBtn");
const weatherCard = document.getElementById("weather");
const weatherBtn = document.getElementById("weatherBtn");
const cityInput = document.getElementById("cityInput");
const weatherStatus = document.getElementById("weatherStatus");

// Open weather section when shortcut is clicked
openWeatherBtn.addEventListener("click", function() {

    weatherCard.hidden = false;

    weatherCard.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    cityInput.focus();
});

// Fetch weather information
weatherBtn.addEventListener("click", async function() {

    const city = cityInput.value.trim();

    if (!city) {
        weatherStatus.textContent = "Please enter your city name.";
        cityInput.focus();
        return;
    }

    weatherStatus.textContent = "Loading weather...";

    try {

        const locationResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`
        );

        if (!locationResponse.ok) {
            throw new Error("Location request failed");
        }

        const locationData = await locationResponse.json();

        if (!locationData.results || locationData.results.length === 0) {
            weatherStatus.textContent = "City not found. Please try again.";
            return;
        }

        const place = locationData.results[0];

        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`
        );

        if (!weatherResponse.ok) {
            throw new Error("Weather request failed");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        if (!current) {
            throw new Error("Weather data unavailable");
        }

        const weatherDescriptions = {
            0: "☀️ Clear Sky",
            1: "🌤️ Mainly Clear",
            2: "⛅ Partly Cloudy",
            3: "☁️ Overcast",
            45: "🌫️ Foggy",
            48: "🌫️ Foggy",
            51: "🌦️ Light Drizzle",
            53: "🌦️ Moderate Drizzle",
            55: "🌧️ Dense Drizzle",
            61: "🌧️ Light Rain",
            63: "🌧️ Moderate Rain",
            65: "🌧️ Heavy Rain",
            80: "🌦️ Rain Showers",
            81: "🌧️ Rain Showers",
            82: "🌧️ Heavy Rain Showers",
            95: "⛈️ Thunderstorm"
        };

        // Display weather information
        document.querySelector(".weather-info h3").textContent =
            "📍 " + place.name;

        document.getElementById("weatherCondition").textContent =
            weatherDescriptions[current.weather_code] || "🌤️ Weather information";

        document.getElementById("temperatureValue").textContent =
            current.temperature_2m + " °C";

        document.getElementById("humidityValue").textContent =
            current.relative_humidity_2m + " %";

        document.getElementById("windSpeed").textContent =
            current.wind_speed_10m + " km/h";

        weatherStatus.textContent =
            "Weather updated successfully! 🌤️";

    } catch (error) {

        weatherStatus.textContent =
            "Unable to fetch weather. Please try again.";

        console.error("Weather error:", error);
    }
});
// BACK TO TOP BUTTON

const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", function () {
    if (window.scrollY > 300) {
        backToTop.style.display = "block";
    } else {
        backToTop.style.display = "none";
    }
});

backToTop.addEventListener("click", function () {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});
// SCROLL REVEAL ANIMATION

const revealElements = document.querySelectorAll(
    ".features, #cropForm, .weather-shortcut, .weather-card, #about"
);

revealElements.forEach(function (element) {
    element.classList.add("reveal");
});

const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
        if (entry.isIntersecting) {
            entry.target.classList.add("active");
            revealObserver.unobserve(entry.target);
        }
    });
}, {
    threshold: 0.15
});

revealElements.forEach(function (element) {
    revealObserver.observe(element);
});