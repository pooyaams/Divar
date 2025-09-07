import {getPosts, showPosts} from "../utils/posts.js";
import {getFromLocalStorage} from "../utils/utils.js";
import {getCategories, showCategories} from "../utils/categories.js";

const loader = document.querySelector('#loader');
const postsContainer = document.querySelector('#postsContainer');
const categoryContainer = document.querySelector('#categoryContainer');
const hasPic = document.querySelector('#has-picture');
const hasExchange = document.querySelector('#has-exchange');
const minPrice = document.querySelector('#min-price');
const maxPrice = document.querySelector('#max-price');
const priceInputX = document.querySelectorAll('.price-input-x');

let dynamicFilters = {};

window.addEventListener('load', async () => {
    const cities = getFromLocalStorage('cities');
    if (!cities?.length) {
        location.href = 'index.html';
    }

    document.title = `دیوار ${cities[0].name} و ${cities.length > 1 ? cities.length - 1 + ' شهر دیگر - ' : ''} آگهی های رایگان خرید، فروش و استخدام | دیوار`


    const res = await Promise.allSettled([getPosts(cities[0].id), getCategories()]);

    const posts = res[0].value.data.posts;
    const categories = res[1].value;

    loader.classList.add('hidden');

    showPosts(posts, postsContainer);

    showCategories(categories, categoryContainer);

    // static filters
    hasPic.addEventListener('change', () => {
        filterPosts(posts);
    });
    hasExchange.addEventListener('change', () => {
        filterPosts(posts);
    });
    minPrice.addEventListener('blur', () => {
        filterPosts(posts);
    });
    maxPrice.addEventListener('blur', () => {
        filterPosts(posts);
    });
    minPrice.addEventListener('keyup', (e) => {
        if (e.keyCode === 13){
            filterPosts(posts);
        }
    });
    maxPrice.addEventListener('keyup', (e) => {
        if (e.keyCode === 13){
            filterPosts(posts);
        }
    });
    priceInputX.forEach((x) => {
        x.addEventListener('click', (event) => {
            x.parentElement.querySelector('input').value = '';
            filterPosts(posts);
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

const filterPosts = (posts) => {
    let filteredPosts = [...posts];
    const minPriceValue = +minPrice.value.replace(/,/g, "");
    const maxPriceValue = +maxPrice.value.replace(/,/g, "");

    if (hasPic.checked) {
        filteredPosts = filteredPosts.filter(post => post.pics.length);
    }
    if (hasExchange.checked) {
        filteredPosts = filteredPosts.filter(post => post.exchenge === 'true');
    }
    if (minPriceValue) {

        filteredPosts = filteredPosts.filter(post => post.price >= minPriceValue);
    }
    if (maxPriceValue) {
        filteredPosts = filteredPosts.filter(post => post.price <= maxPriceValue);
    }

    for (const slug in dynamicFilters){
        filteredPosts = filteredPosts.filter((post) =>
            post.dynamicFields.some(field => field.slug === slug && field.data === dynamicFilters[slug])
        );
    }

    showPosts(filteredPosts, postsContainer);
}

