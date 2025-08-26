import {getAllLocations} from "../utils/cities.js";

const popularCitiesContainer = document.querySelector('#popular-cities-container');
const loader = document.querySelector('#loader');

const showPopularCities = (cities) => {

    const popularCities = cities.filter((city) => {
        return city.popular === true;
    });

    popularCities.forEach((city) => {
        popularCitiesContainer.insertAdjacentHTML("beforeend",

            `
                <a href="main.html?city=${city}" onclick="getSelectedCity(event, '${city.href}')">${city.name}</a>
            `
        );
    });

}

window.addEventListener('load', async () => {
    const locations = await getAllLocations();
    const { cities } = locations.data;

    loader.classList.add('hidden');

    showPopularCities(cities);
});