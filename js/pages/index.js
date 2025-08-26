import {getAllLocations} from "../utils/cities.js";

const popularCitiesContainer = document.querySelector('#popular-cities-container');
const loader = document.querySelector('#loader');
const citySearchResult = document.querySelector('#citySearchResult');
const citySearchResultContainer = document.querySelector('#citySearchResultContainer');
const searchNotFound = document.querySelector('#searchNotFound');
const citySearchInput = document.querySelector('#citySearchInput');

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

const citySearch = (event, allCities) => {
    const searchValue = event.target.value;

    if (searchValue.trim()){
        citySearchResultContainer.classList.remove('hidden');

        const searchedCities = allCities.filter((city) => {
            return city.name.startsWith(searchValue);
        });

        if (searchedCities.length > 0){

            searchNotFound.classList.add('hidden');

            citySearchResult.innerHTML = '';

            searchedCities.forEach((city) => {
                citySearchResult.insertAdjacentHTML("beforeend",
                    `
                        <li><a href="#">${city.name}</a></li>
                    `
                );
            });
        }else {
            searchNotFound.classList.remove('hidden');
            citySearchResultContainer.classList.add('hidden');
        }


    }else{
        citySearchResultContainer.classList.add('hidden');
        searchNotFound.classList.add('hidden');
    }

}

window.addEventListener('load', async () => {
    const locations = await getAllLocations();
    const { cities } = locations.data;

    loader.classList.add('hidden');

    showPopularCities(cities);

    citySearchInput.addEventListener('keyup', (event) => {
        citySearch(event, cities);
    });
});