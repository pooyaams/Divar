import {getSocials} from "../utils/socials.js";
import {
    baseUrl,
    deleteUrlSearchParam,
    getFromLocalStorage,
    getUrlSearchParam,
    hideModal,
    saveToLocalStorage,
    setUrlSearchParam,
    showModal
} from "../utils/utils.js";
import {getAllLocations, showCitiesByProvinceId, showProvinces, showSelectedCities, generateCitiesTemplate} from "../utils/cities.js";
import {getCategories, showSubCategoriesInMenu} from "../utils/categories.js";


window.addEventListener('load', async () => {
    showSocialAccounts();
    globalSearchHandler();
    showCityNameInNavbar();

    // cities modal
    const citiesModalContainer = document.querySelector('#cities-modal-container');
    const citiesModalSubmit = document.querySelector('#cities-modal-submit');
    const deleteAllCities = document.querySelector('#deleteAllCities');
    const cancelCitiesModal = document.querySelector('#cancel-cities-modal');
    const cityModalSearch = document.querySelector('#city-modal-search');
    const citiesModalSearchXBtn = document.querySelector('#citiesModalSearchXBtn');
    const overlay = document.querySelector('#overlay');

    const locations = await getAllLocations();
    const userCities = getFromLocalStorage('cities');
    let selectedCities = [];

    if (userCities) {
        selectedCities = [...userCities];
    }

    // show selected cities
    showSelectedCities(selectedCities);

    // show all provinces
    showProvinces(locations.provinces, citiesModalContainer, selectedCities);

    // show province cities
    document.addEventListener('click', (event) => {
        const province = event.target.closest('.province');
        if (!province) return;

        const provinceId = province.dataset.id;

        showCitiesByProvinceId(locations, provinceId, citiesModalContainer, selectedCities);
    });

    // back to all provinces
    document.addEventListener('click', (event) => {
        const backToAllProvinces = event.target.closest('#backToProvinces');
        if (!backToAllProvinces) return;

        showProvinces(locations.provinces, citiesModalContainer, selectedCities);
    });

    // add or remove cities
    document.addEventListener('change', (event) => {
        const selectedCity = event.target.closest('.city');

        const selectedCityInfo = locations.cities.find((city) => {
            return +city.id === +selectedCity?.dataset.id;
        });

        if (selectedCity?.checked) {
            selectedCities.push({name: selectedCityInfo.name, id: selectedCityInfo.id, provinceId: selectedCityInfo.province_id});
            showSelectedCities(selectedCities);
        } else {
            selectedCities = selectedCities.filter((city) => {
                return +city.id !== +selectedCity?.dataset.id;
            });
            showSelectedCities(selectedCities);
        }
    });

    // delete city from selected cities
    document.addEventListener('click', (event) => {
        const xBtn = event.target.closest('.selected-cities-xBtn');

        if (!xBtn) return;

        selectedCities = selectedCities.filter((city) => {
            return +city.id !== +xBtn.dataset.id;
        });

        showSelectedCities(selectedCities);

        const cities = document.querySelectorAll('.city');
        cities?.forEach((city) => {
            if (city.dataset.id === xBtn.dataset.id) {
                city.removeAttribute('checked');
                city.checked = false;
            }
        });
        document.querySelector('#whole-iran').checked = false;
    });

    // delete all selected cities
    deleteAllCities.addEventListener('click', () => {
        selectedCities = [];
        showSelectedCities(selectedCities);

        const cities = document.querySelectorAll('.city');
        cities?.forEach((city) => {
            city.removeAttribute('checked');
            city.checked = false;
        });

        document.querySelector('#whole-iran').checked = false;
    });

    // search in cities
    cityModalSearch.addEventListener('keyup', (event) => {
        const searchValue = event.target.value;

        if (searchValue){
            citiesModalSearchXBtn.classList.remove('hidden');

            const searchedCities = locations.cities.filter(city => city.name.startsWith(searchValue));
            citiesModalContainer.innerHTML = '';
            citiesModalContainer.insertAdjacentHTML("beforeend", generateCitiesTemplate(searchedCities, selectedCities))
        }else{
            citiesModalSearchXBtn.classList.add('hidden');
            showProvinces(locations.provinces, citiesModalContainer, selectedCities);
        }
    });
    citiesModalSearchXBtn.addEventListener("click", () => {
        citiesModalSearchXBtn.classList.add('hidden');
        citiesModalContainer.innerHTML = '';
        cityModalSearch.value = '';
        showProvinces(locations.provinces, citiesModalContainer, selectedCities);
    });

    // select whole iran
    citiesModalContainer.addEventListener('change', (event) => {
        const wholeIran = event.target.closest('#whole-iran');
        if (!wholeIran) return;

        if (wholeIran.checked){
            selectedCities = locations.cities.map((city) => {
                return {name: city.name, id:city.id, provinceId: city.province_id}
            });
        }else{
            selectedCities = [];
        }


        showSelectedCities(selectedCities)
    });

    // submit selected cities
    citiesModalSubmit.addEventListener('click', () => {
        saveToLocalStorage('cities', selectedCities);
        location.reload();
    });

    // discard selected cities
    cancelCitiesModal.addEventListener('click', () => {
        showProvinces(locations.provinces, citiesModalContainer, selectedCities);
        selectedCities = userCities;
        showSelectedCities(selectedCities);
    });

    //------------------------------
    // menu categories
    const categoriesDropdownMenu = document.querySelector('#categories-dropdown-menu');
    const categoryMenuContainer = document.querySelector('#category-menu-container');
    const subCategoryMenuContainer = document.querySelector('#subcategory-menu-container');
    const categoryMenuBtn = document.querySelector('#category-menu-btn');
    const categoriesMenuBackToAllPosts = document.querySelector('#categories-menu-back-to-all-posts');

    const categories = await getCategories();

    // show category menu modal
    categoryMenuBtn.addEventListener('click', () => {
        categoriesDropdownMenu.classList.toggle('hidden');
        overlay.classList.toggle('hidden');
    });

    // hide categories menu modal
    overlay.addEventListener('click', () => {
        categoriesDropdownMenu.classList.toggle('hidden');
        overlay.classList.toggle('hidden');
    });

    // show main categories
    categories.forEach((category, index) => {
        categoryMenuContainer.insertAdjacentHTML("beforeend",
            `
                <li class="category-item flex items-center justify-between ${index === 0 ? 'bg-secondary/5 text-primary/80' : ''}" data-id="${category._id}">
                    <span class="text-xs">${category.title}</span>
                    <svg class="size-4 rotate-90">
                        <use href="#chevron-down"></use>
                    </svg>
                </li>
            `
        );
    });

    // show sub categories
    const categoryItems = document.querySelectorAll('.category-item');
    categoryItems.forEach((categoryItem) => {
        categoryItem.addEventListener('mouseenter', (event) => {
            const target = event.target;
            const id = event.target.dataset.id;

            categoryItems.forEach(item => item.classList.remove('bg-secondary/5', 'text-primary/80'));
            target.classList.add('bg-secondary/5', 'text-primary/80');

            showSubCategoriesInMenu(id, categories, subCategoryMenuContainer);
        });
    });
    showSubCategoriesInMenu(categories[0]._id, categories, subCategoryMenuContainer);

    // go to selected category
    categoriesDropdownMenu.addEventListener('click', (event) => {
        const subCategoryItem = event.target.closest('.subCategory-item');
        if (!subCategoryItem) return;

        const id = subCategoryItem.dataset.id;

        setUrlSearchParam('category', id);
    });

    // back to all posts
    categoriesMenuBackToAllPosts.addEventListener('click', () => {

        if (getUrlSearchParam('category')){
            deleteUrlSearchParam('category');
        }else {
            categoriesDropdownMenu.classList.toggle('hidden');
            overlay.classList.toggle('hidden');
        }
    });

});

const showSocialAccounts = async () => {
    const SocialResponse = await getSocials();

    const socialContainer = document.querySelector('#socials-container');

    SocialResponse.data.socials.forEach((social) => {
        socialContainer.insertAdjacentHTML("beforeend",
            `
                <a href="${social.link}">
                    <img src="${baseUrl}/${social.icon.path}" class="size-5" alt="${social.name}">
                </a>
            `
        )
    })
}

const globalSearchHandler = () => {
    const globalSearchLaptopInput = document.querySelector('#global-search-laptop-input');
    const globalSearchIcon = document.querySelector('#global-search-icon');
    const globalSearchXIcon = document.querySelector('#global-search-x-icon');
    const mostSearched = document.querySelectorAll('.most-searched');
    const mobileSearchInput = document.querySelector('#mobile-search-input');
    const mobileSearchXIcon = document.querySelector('#mobile-search-input-full');
    const mobilSearchIcon = document.querySelector('#mobile-search-input-empty');
    const mobileSearchTop = document.querySelector('#mobile-search-top');
    const mostSearchedItems = ["آپارتمان", "ماشین", "گوشی موبایل", "لپتاپ", "طلای دست دوم"];

    const globalSearchValue = getUrlSearchParam('search');

    globalSearchLaptopInput?.addEventListener('keyup', (event) => {
        if (event.keyCode === 13 && event.target.value.trim()) {
            setUrlSearchParam("search", event.target.value.trim());
        }

        if (event.target.value.trim() !== "") {
            globalSearchXIcon.classList.remove('hidden');
            globalSearchIcon.classList.add('hidden');
        } else {
            globalSearchXIcon.classList.add('hidden');
            globalSearchIcon.classList.remove('hidden');
        }
    });

    mobileSearchInput?.addEventListener('keyup', (event) => {
        if (event.keyCode === 13 && event.target.value.trim()) {
            setUrlSearchParam("search", event.target.value.trim());
        }

        if (event.target.value.trim() !== "") {
            mobileSearchXIcon.classList.remove('hidden');
            mobilSearchIcon.classList.add('hidden');
        } else {
            mobileSearchXIcon.classList.add('hidden');
            mobilSearchIcon.classList.remove('hidden');
        }
    });

    if (globalSearchValue) {
        globalSearchLaptopInput.value = globalSearchValue;
        globalSearchXIcon.classList.remove('hidden');
        globalSearchIcon.classList.add('hidden');

        mobileSearchTop.innerHTML = globalSearchValue;
        mobileSearchInput.value = globalSearchValue;
        mobileSearchXIcon.classList.remove('hidden');
        mobilSearchIcon.classList.add('hidden');
    }

    globalSearchXIcon?.addEventListener('click', () => {
        globalSearchLaptopInput.value = "";
        globalSearchXIcon.classList.add('hidden');
        globalSearchIcon.classList.remove('hidden');

        globalSearchValue ? deleteUrlSearchParam('search') : "";

        hideModal('laptop-search-modal');
        globalSearchLaptopInput?.classList.remove('bg-bgGray', 'shadow-one');
    });

    mobileSearchXIcon?.addEventListener('click', () => {
        mobileSearchInput.value = "";
        mobileSearchXIcon.classList.add('hidden');
        mobilSearchIcon.classList.remove('hidden');

        globalSearchValue ? deleteUrlSearchParam('search') : "";

    });

    globalSearchLaptopInput?.addEventListener('click', () => {
        showModal('laptop-search-modal');
        globalSearchLaptopInput?.classList.add('bg-bgGray', 'shadow-one');
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-input')) {
            hideModal('laptop-search-modal');
            globalSearchLaptopInput?.classList.remove('bg-bgGray', 'shadow-one');
        }
    });

    mostSearched.forEach((elm) => {
        mostSearchedItems.forEach((item) => {
            elm.insertAdjacentHTML('beforeend',
                `
                <li class="most-searched-item h-7 flex items-center text-secondary cursor-pointer text-sm border border-secondary/50 px-3 py-1 rounded-full">
                    ${item}
                </li>
            `
            );
        })
    });

    const mostSearchedElms = document.querySelectorAll('.most-searched-item');

    mostSearchedElms?.forEach((elm) => {
        elm.addEventListener('click', (e) => {
            setUrlSearchParam('search', e.currentTarget.innerText);
        });
    })
}

const showCityNameInNavbar = () => {
    const cityNameNavbar = document.querySelectorAll('.cityNameNavbar');
    const cities = getFromLocalStorage('cities');

    if (cityNameNavbar) {
        cityNameNavbar.forEach((elm) => {
            elm.innerHTML = cities.length === 1 ? cities[0].name : `${cities.length} شهر `;
        });
    }

}
