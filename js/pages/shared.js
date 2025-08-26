import {getSocials} from "../utils/socials.js";
import {baseUrl} from "../utils/utils.js";

window.addEventListener('load', () => {
    showSocialAccounts()

});

const showSocialAccounts = async () => {
    const SocialResponse = await getSocials();
    console.log(SocialResponse)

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