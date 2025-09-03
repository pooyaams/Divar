import {getSocials} from "../utils/socials.js";
import {
    baseUrl,
    deleteUrlSearchParam, getFromLocalStorage,
    getUrlSearchParam,
    hideModal,
    setUrlSearchParam,
    showModal
} from "../utils/utils.js";

window.addEventListener('load', () => {
    showSocialAccounts();
    globalSearchHandler();
    showCityNameInNavbar();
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
            elm.innerHTML = cities.length === 1 ? cities[0].name : `${cities.length}شهر `;
        });
    }

}