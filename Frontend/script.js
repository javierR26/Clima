const searchButton = document.getElementById("button");
const searchResultsCollapse = document.getElementById("collapseExample");
const mainCardContainer = document.getElementById("Card_Principal");
const cityInputField = document.getElementById("input");
let colores = {}
let vantaEffect = null;

let selectedCityName = "";


window.addEventListener("load", () => {
  fetchWeatherByCoordinates(4.625, -74.125, "Bogotá");
});


searchButton.addEventListener("click", function () {
  const query = cityInputField.value.trim();
  if (!query) return;

  searchResultsCollapse.hidden = false;

  fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=10&language=es&format=json`)
    .then(response => {
      if (!response.ok) throw new Error("Error en la petición: " + response.status);
      return response.json();
    })
    .then(data => {
      const results = data.results || [];
      searchResultsCollapse.innerHTML = "";

      results.forEach(location => {
        searchResultsCollapse.innerHTML += `
          <div onclick="llamar(${location.latitude},${location.longitude},'${location.name}')"
               class="card card-body w-100 mb-1 p-2 d-flex flex-row align-items-center gap-2"
               style="border: 1px solid gray; cursor: pointer;">
            <img src="https://flagsapi.com/${location.country_code}/flat/64.png"
                 style="width: 60px; height: 60px;" />
            <p class="mb-0">
              ${location.country} (${location.country_code})<br>
              ${location.name}<br>
              ${location.admin1 || ""}
            </p>
          </div>
        `;
      });
    })
    .catch(error => {
      console.error("Hubo un problema con la operación fetch (geocoding):", error);
    })
});

function fetchWeatherByCoordinates(latitude, longitude, cityName) {
  const spinner = document.getElementById('loadingOverlay');
  spinner.style.display = 'flex';
  searchResultsCollapse.hidden = true;
  selectedCityName = cityName;
  cityInputField.value = "";

  fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=uv_index_max&current=temperature_2m,wind_speed_10m&current=is_day&hourly=precipitation_probability,temperature_2m,precipitation_probability,weathercode,wind_speed_10m&forecast_days=4&timezone=auto`)
    .then(response => {
      if (!response.ok) throw new Error("Error en la petición: " + response.status);
      return response.json();
    })
    .then(data => {
      renderWeatherData(data);
    })
    .catch(error => {
      console.error("Hubo un problema con la operación fetch (weather):", error);
    }).finally(() => {
      spinner.style.display = 'none'; // Ocultar spinner SIEMPRE
    });
}

window.llamar = fetchWeatherByCoordinates;

function renderWeatherData(data) {
  console.log(data.hourly.precipitation_probability.at(-1));
  console.log(data.hourly_units && data.hourly_units.precipitation_probability);
  console.log(data.current.temperature_2m);
  console.log(data.current_units && data.current_units.temperature_2m);
  console.log(data.current.wind_speed_10m);
  console.log(data.current_units && data.current_units.wind_speed_10m);
  console.log(data.current.is_day);
  console.log(data.daily.uv_index_max.at(-1));

  const nextFourHours = [];
  const nextFourTemperatures = [];

  const currentDateTime = new Date(data.current.time);

  for (let i = 0; i < data.hourly.time.length; i++) {
    const forecastDateTime = new Date(data.hourly.time[i]);

    if (forecastDateTime > currentDateTime) {
      const hour = data.hourly.time[i].split("T")[1];
      const temperature = data.hourly.temperature_2m[i];

      nextFourHours.push(hour);
      nextFourTemperatures.push(temperature);
    }

    if (nextFourHours.length === 4) {
      break;
    }
  }

  console.log(nextFourHours);
  console.log(nextFourTemperatures);
  let weatherState = "";
  let weatherBackground = "";
  let backgroundCard = "https://cdn.pixabay.com/photo/2013/10/16/10/17/clouds-196230_640.jpg"


  const currentHour = new Date().getHours();
  let rainProbability =
    data.hourly?.precipitation_probability?.[currentHour] ?? 0;

  const isDay = data.current.is_day;

  if (rainProbability >= 50) {
    weatherState = "Lluvia";
    weatherBackground = "https://i.pinimg.com/736x/b0/2f/ba/b02fbaf49fdf21f2c9f4acfecc713e16.jpg";
    colores = {
      skyColor: 0x33286,
      cloudColor: 0x737e90,
      cloudShadowColor: 0x1c1c1c,
      sunColor: 0x555555,
      sunGlareColor: 0x333333,
      sunlightColor: 0x777777
    };
  } else if (isDay === 1) {
    weatherState = rainProbability < 20 ? "Soleado" : "Nublado";
    weatherBackground =
      rainProbability < 20
        ? "https://i.pinimg.com/736x/29/99/c0/2999c03bfd710c70ad689edb11110734.jpg"
        : "https://i.pinimg.com/736x/81/26/92/8126926cfa512fcc4f8d99cecedaff33.jpg";
    colores = {
      skyColor: 0xb1f4,
      cloudColor: 0xadc1de,
      cloudShadowColor: 0x183550,
      sunColor: 0xff9919,
      sunGlareColor: 0xff6633,
      sunlightColor: 0xff9933
    };

  } else {
    weatherState = "Noche";
    weatherBackground = "https://cdn.pixabay.com/photo/2016/11/29/02/20/cosmos-1866820_1280.jpg";
    backgroundCard = "https://cdn.pixabay.com/photo/2012/11/28/08/54/milky-way-67504_1280.jpg";
    colores = {
      skyColor: 0xb0f47,
      cloudColor: 0x737e90,
      cloudShadowColor: 0x183550,
      sunColor: 0x1856,
      sunGlareColor: 0x10b,
      sunlightColor: 0x160959
    };
  }

  iniciarVanta(colores);


  let forecastCardsHTML = "";
  for (let j = 0; j < nextFourHours.length; j++) {
    forecastCardsHTML += `
      <div class="col-sm-3" id="Principal" >
        <div class="card" style="background-image: url(${backgroundCard});background-size: cover;background-position: center; color: white;">
          <div class="card-body">
            <h5 class="card-title">${nextFourTemperatures[j]}°C</h5>
            <h1>${nextFourHours[j]}</h1>
          </div>
        </div>
      </div>
    `;
  }

  mainCardContainer.innerHTML = `
    <div class="card w-100 mt-3 mb-3" id="Prueba" style="background-image: url(${weatherBackground});background-size: cover;background-position: center; color: white;">
      <div class="card-body mx-5">
        <h1 class="card-text ">${selectedCityName}</h1>
      </div>

      <div class="card-body mx-5">
        <h2 id="Clima">${weatherState}</h2>
        <h1>${data.current.temperature_2m}${data.current_units && data.current_units.temperature_2m ? data.current_units.temperature_2m : ''}</h1>
        <span>Hoy - humedad 72%</span>
      </div>

      <div class="card-body mx-5">
        <span>Viento: ${data.current.wind_speed_10m} ${data.current_units && data.current_units.wind_speed_10m ? data.current_units.wind_speed_10m : ''}</span>
        <span>indise UV: ${data.daily.uv_index_max.at(-1)}</span>
      </div>
    </div>

    <div class="row" id="Prediciones">
      ${forecastCardsHTML}
    </div>
  `;
}
function iniciarVanta(colores) {
  if (vantaEffect) {
    vantaEffect.destroy();
  }

  vantaEffect = VANTA.CLOUDS({
    el: "#vanta-bg",
    mouseControls: true,
    touchControls: true,
    gyroControls: false,
    speed: 1,
    ...colores
  });
}
