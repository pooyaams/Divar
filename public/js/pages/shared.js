import {getSocials} from "../utils/socials.js";
import {baseUrl, deleteUrlSearchParam, getUrlSearchParam, setUrlSearchParam} from "../utils/utils.js";

window.addEventListener('load', () => {
    showSocialAccounts();
    globalSearchHandler();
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

    const globalSearchValue = getUrlSearchParam('search');

    globalSearchLaptopInput?.addEventListener('keyup', (event) => {
        if(event.keyCode === 13 && event.target.value.trim()) {
            setUrlSearchParam("search", event.target.value.trim());
        }

        if (event.target.value.trim() !== ""){
            globalSearchXIcon.classList.remove('hidden');
            globalSearchIcon.classList.add('hidden');
        }else {
            globalSearchXIcon.classList.add('hidden');
            globalSearchIcon.classList.remove('hidden');
        }
    });

    if (globalSearchValue) {
        globalSearchLaptopInput && (globalSearchLaptopInput.value = globalSearchValue)
        globalSearchXIcon.classList.remove('hidden');
        globalSearchIcon.classList.add('hidden');
    }

    globalSearchXIcon?.addEventListener('click', () => {
        globalSearchLaptopInput.value = "";
        globalSearchXIcon.classList.add('hidden');
        globalSearchIcon.classList.remove('hidden');

        globalSearchValue ? deleteUrlSearchParam('search') : "";
    });
}