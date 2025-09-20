import {getSocials} from "../utils/socials.js";
import {
    deleteUrlSearchParam,
    getFromLocalStorage,
    getUrlSearchParam,
    setUrlSearchParam,
} from "../utils/utils.js";
import {getCategories, showSubCategoriesInMenu} from "../utils/categories.js";
import {getMe, isLogin} from "../utils/auth.js";
import {openLoginModal} from "../utils/login.js";

// menu categories
const categoriesMenu = document.querySelector('#categories-menu');
const categoriesDropdownMenu = document.querySelector('#categories-dropdown-menu');
const categoryMenuContainer = document.querySelector('#category-menu-container');
const subCategoryMenuContainer = document.querySelector('#subcategory-menu-container');
const categoryMenuBtn = document.querySelector('#category-menu-btn');
const categoriesMenuBackToAllPosts = document.querySelector('#categories-menu-back-to-all-posts');
const categoryMenuOverlay = document.querySelector('#category-menu-overlay');
const mobileNavbarMyDivarBtn = document.querySelector('#mobile-navbar-myDivar');
const mobileMyDivar = document.querySelector('#mobile-myDivar');
const mobileBottomNavbarBookmarks = document.querySelector('#mobileBottomNavbarBookmarks');

window.addEventListener('load', async () => {
    // showSocialAccounts();
    globalSearchHandler();
    showCityNameInNavbar();

    // my Divar Menu
    await showDivarMenu();

    //------------------------------
    // menu categories

    const categories = await getCategories();

    // show category menu modal
    categoryMenuBtn?.addEventListener('click', () => {
        categoriesDropdownMenu?.classList.toggle('hidden');
        categoryMenuOverlay?.classList.toggle('hidden');
    });

    // hide categories menu modal
    categoryMenuOverlay?.addEventListener('click', () => {
        categoriesDropdownMenu?.classList.toggle('hidden');
        categoryMenuOverlay?.classList.toggle('hidden');
    });

    // show main categories
    categories.forEach((category, index) => {
        categoryMenuContainer?.insertAdjacentHTML("beforeend",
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
    if (categoryItems.length) {
        categoryItems?.forEach((categoryItem) => {
            categoryItem.addEventListener('mouseenter', (event) => {
                const target = event.target;
                const id = event.target.dataset.id;

                categoryItems.forEach(item => item.classList.remove('bg-secondary/5', 'text-primary/80'));
                target.classList.add('bg-secondary/5', 'text-primary/80');

                showSubCategoriesInMenu(id, categories, subCategoryMenuContainer);
            });
        });
        showSubCategoriesInMenu(categories[0]._id, categories, subCategoryMenuContainer);
    }

    // go to selected category
    categoriesDropdownMenu?.addEventListener('click', (event) => {
        const subCategoryItem = event.target.closest('.subCategory-item');
        if (!subCategoryItem) return;

        const id = subCategoryItem.dataset.id;

        setUrlSearchParam('category', id);
    });

    // back to all posts
    categoriesMenuBackToAllPosts?.addEventListener('click', () => {
        location.href = 'main.html'
    });

    // new post Btn
    document.addEventListener('click', async (event) => {
        const newPostBtn = event.target.closest('.newPostBtn')
        if (!newPostBtn) return;

        if (!await isLogin()) {
            openLoginModal();
        } else {
            location.href = 'new-post.html';
        }
    });

    // mydivar mobile
    mobileNavbarMyDivarBtn?.addEventListener('click', () => {
        mobileMyDivar.classList.remove('hidden');
    });

    // mobile bottom navbar bookmarks btn
    mobileBottomNavbarBookmarks?.addEventListener('click', async () => {
        if (!await isLogin()) {
            openLoginModal();
            mobileBottomNavbarBookmarks.classList.replace('text-red', 'text-secondary')
            return;
        }

        location.href = 'my-divar/bookmarks.html';
    })
});

// const showSocialAccounts = async () => {
//     const SocialResponse = await getSocials();
//
//     const socialContainer = document.querySelector('#socials-container');
//
//     SocialResponse.data.socials.forEach((social) => {
//         socialContainer?.insertAdjacentHTML("beforeend",
//             `
//                 <a href="${social.link}">
//                     <img src="${baseUrl}/${social.icon.path}" class="size-5" alt="${social.name}">
//                 </a>
//             `
//         )
//     })
// }

const globalSearchHandler = () => {
    const globalSearchLaptopInput = document.querySelector('#global-search-laptop-input');
    const laptopSearchModal = document.querySelector('#laptop-search-modal');
    const globalSearchIcon = document.querySelector('#global-search-icon');
    const globalSearchXIcon = document.querySelector('#global-search-x-icon');
    const mostSearched = document.querySelectorAll('.most-searched');
    const mobileSearchInput = document.querySelector('#mobile-search-input');
    const mobileSearchXIcon = document.querySelector('#mobile-search-input-full');
    const mobilSearchIcon = document.querySelector('#mobile-search-input-empty');
    const mobileSearchTop = document.querySelector('#mobile-search-top');
    const searchOverlay = document.querySelector('#search-modal-overlay');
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

        laptopSearchModal.classList.remove('hidden');
        searchOverlay.classList.remove('hidden');
        globalSearchLaptopInput?.classList.remove('bg-bgGray', 'shadow-one');
    });

    mobileSearchXIcon?.addEventListener('click', () => {
        mobileSearchInput.value = "";
        mobileSearchXIcon.classList.add('hidden');
        mobilSearchIcon.classList.remove('hidden');

        globalSearchValue ? deleteUrlSearchParam('search') : "";

    });

    globalSearchLaptopInput?.addEventListener('click', () => {
        laptopSearchModal.classList.remove('hidden');
        searchOverlay.classList.remove('hidden');
        globalSearchLaptopInput?.classList.add('bg-bgGray', 'shadow-one');
    });

    searchOverlay?.addEventListener('click', (e) => {
        if (!e.target.closest('.search-input')) {
            laptopSearchModal.classList.add('hidden');
            searchOverlay.classList.add('hidden');
            globalSearchLaptopInput?.classList.remove('bg-bgGray', 'shadow-one');
        }
    });

    mostSearched?.forEach((elm) => {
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

const showDivarMenu = async () => {
    const loginBtn = document.querySelector('#login-btn');
    const logoutBtn = document.querySelector('#logoutBtn');
    const userInfo = document.querySelector('#userInfo');
    const phoneNumberNavbar = document.querySelector('#phoneNumberNavbar');
    const verify = document.querySelector('#verify');
    const loginBtnMobile = document.querySelector('#loginBtnMobile');
    const userInfoMobile = document.querySelector('#userInfoMobile');
    const phoneNumberMydivarMobile = document.querySelector('#phoneNumberMydivarMobile');
    const verifyMobile = document.querySelector('#verifyMobile');
    const logoutBtnMobile = document.querySelector('#logoutBtnMobile');

    if (await isLogin()) {
        const user = await getMe();
        console.log(user)
        loginBtn?.classList.add('hidden');
        logoutBtn?.classList.remove('hidden');
        userInfo?.classList.remove('hidden', 'cursor-pointer');
        verify?.classList.remove('hidden');
        phoneNumberNavbar && (phoneNumberNavbar.innerHTML = `تلفن ${user.phone}`);

        // mobile my divar
        loginBtnMobile?.classList.add('hidden');
        logoutBtnMobile?.classList.remove('hidden');
        userInfoMobile?.classList.remove('hidden', 'cursor-pointer');
        verifyMobile?.classList.remove('hidden');
        phoneNumberMydivarMobile && (phoneNumberMydivarMobile.innerHTML = `تلفن ${user.phone}`);
    } else {
        loginBtn?.classList.remove('hidden');
        logoutBtn?.classList.add('hidden');
        userInfo?.classList.add('hidden');
        verify?.classList.add('hidden');

        // my divar mobile
        loginBtnMobile?.classList.remove('hidden');
        logoutBtnMobile?.classList.add('hidden');
        userInfoMobile?.classList.add('hidden');
        verifyMobile?.classList.add('hidden');
    }

    document.addEventListener('click', async (event) => {
        const item = event.target.closest('.my-divar-item');
        if (!item) return;

        if (!await isLogin()) {
            openLoginModal();
            return;
        }

        location.href = `my-divar/${item.dataset.page}.html`;
    });

}

export {
    showCityNameInNavbar,
    showDivarMenu
}
