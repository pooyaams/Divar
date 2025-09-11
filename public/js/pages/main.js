import {getAndShowPosts, getPosts, showPosts} from "../utils/posts.js";
import {deleteUrlSearchParam, getFromLocalStorage, getUrlSearchParam, setUrlSearchParam} from "../utils/utils.js";
import {getCategories, showCategories} from "../utils/categories.js";

const loader = document.querySelector('#loader');
const postsContainer = document.querySelector('#postsContainer');
const categoryContainer = document.querySelector('#categoryContainer');
const hasPic = document.querySelector('#has-picture');
const hasExchange = document.querySelector('#has-exchange');
const minPrice = document.querySelector('#minPrice');
const maxPrice = document.querySelector('#maxPrice');
const priceInputX = document.querySelectorAll('.price-input-x');

window.addEventListener('load', async () => {
    const cities = getFromLocalStorage('cities');
    if (!cities?.length) {
        location.href = 'index.html';
    }

    document.title = `دیوار ${cities[0].name} و ${cities.length > 1 ? cities.length - 1 + ' شهر دیگر - ' : ''} آگهی های رایگان خرید، فروش و استخدام | دیوار`

    const res = await Promise.allSettled([getPosts(), getCategories()]);

    const posts = res[0].value.data.posts;
    const categories = res[1].value;

    loader.classList.add('hidden');

    showPosts(posts, postsContainer);

    showCategories(categories, categoryContainer);

    // static filters
    const maxPriceValue = getUrlSearchParam('maxPrice');
    const minPriceValue = getUrlSearchParam('minPrice');

    if (getUrlSearchParam('exchange')) {
        hasExchange.checked = true;
        await getAndShowPosts(postsContainer);
    }
    if (maxPriceValue) {
        maxPrice.value = Number(maxPriceValue).toLocaleString();
        maxPrice.nextElementSibling.classList.add('hidden');
        maxPrice.nextElementSibling.nextElementSibling.classList.remove('hidden');
        await getAndShowPosts(postsContainer);
    }
    if (minPriceValue) {
        minPrice.value = Number(minPriceValue).toLocaleString();
        minPrice.nextElementSibling.classList.add('hidden');
        minPrice.nextElementSibling.nextElementSibling.classList.remove('hidden');
        await getAndShowPosts(postsContainer);
    }

    priceFilterInput?.forEach((input) => {
        const parent = input.parentElement;
        const p = parent.querySelector('p');
        const svg = parent.querySelector('svg');

        input.addEventListener('input', (e) => {
            const value = input.value.replace(/,/g, "");
            input.value = '';
            if (!isNaN(value) && value) {
                input.value = Number(value).toLocaleString();
            }

            if (input.value !== "") {
                p.classList.add('hidden');
                svg.classList.remove('hidden');
            } else {
                p.classList.remove('hidden');
                svg.classList.add('hidden');
            }
        });

        svg.addEventListener('click', async () => {
            input.value = "";
            p.classList.remove('hidden');
            svg.classList.add('hidden');
            deleteUrlSearchParam(`${input.id}`, false);

            await getAndShowPosts(postsContainer);
        })
    });

    hasPic.addEventListener('change', () => {
        let filteredPosts = [...posts];

        if (hasPic.checked) {
            filteredPosts = filteredPosts.filter(post => post.pics.length);
        }

        showPosts(filteredPosts, postsContainer);
    });
    hasExchange.addEventListener('change', async () => {
        if (hasExchange.checked) {
            setUrlSearchParam('exchange', 'true', false);
        }else {
            deleteUrlSearchParam('exchange', false);
        }

        await getAndShowPosts(postsContainer);
    });
    minPrice.addEventListener('blur', async () => {
        if (minPrice.value.trim() !== ""){
            setUrlSearchParam('minPrice', minPrice.value.replace(/,/g, ''), false)
        }else {
            deleteUrlSearchParam('minPrice', false);
        }

        await getAndShowPosts(postsContainer);
    });
    maxPrice.addEventListener('blur', async () => {
        if (maxPrice.value.trim() !== ""){
            setUrlSearchParam('maxPrice', maxPrice.value.replace(/,/g, ''), false)
        }else {
            deleteUrlSearchParam('maxPrice', false);
        }

        await getAndShowPosts(postsContainer);
    });
    minPrice.addEventListener('keyup', async (e) => {
        if (e.keyCode === 13){
            if (minPrice.value.trim() !== ""){
                setUrlSearchParam('minPrice', minPrice.value.replace(/,/g, ''), false)
            }else {
                deleteUrlSearchParam('minPrice', false);
            }

            await getAndShowPosts(postsContainer);
        }
    });
    maxPrice.addEventListener('keyup', async (e) => {
        if (e.keyCode === 13){
            if (maxPrice.value.trim() !== ""){
                setUrlSearchParam('maxPrice', maxPrice.value.replace(/,/g, ''), false)
            }else {
                deleteUrlSearchParam('maxPrice', false);
            }

            await getAndShowPosts(postsContainer);
        }
    });
    priceInputX.forEach((x) => {
        x.addEventListener('click', async (event) => {
            x.parentElement.querySelector('input').value = '';
            await getAndShowPosts(postsContainer);
        });
    });

    // dynamic filters
    const dynamicSelectBoxFilters = document.querySelectorAll('.dynamic-selectbox-filters');
    dynamicSelectBoxFilters.forEach((filter) => {
        filter.addEventListener('change', (event) => {
            dynamicFilters[event.target.id] = event.target.value;
            filterPosts(posts);
        });
    });

});


