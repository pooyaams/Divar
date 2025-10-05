import {getPosts, showPosts} from "../utils/posts.js";
import {deleteUrlSearchParam, getFromLocalStorage, getUrlSearchParam, setUrlSearchParam} from "../utils/utils.js";
import {getCategories, showCategories} from "../utils/categories.js";

const loader = document.querySelector('#loader');
const postsLoader = document.querySelector('#postsLoader');
const postsContainer = document.querySelector('#postsContainer');
const categoryContainer = document.querySelector('#categoryContainer');
const hasPic = document.querySelector('#has-picture');
const hasExchange = document.querySelector('#has-exchange');
const minPrice = document.querySelector('#minPrice');
const maxPrice = document.querySelector('#maxPrice');
const priceInputX = document.querySelectorAll('.price-input-x');

let page = 1;
let totalPage = null;
let loading = false;

window.addEventListener('load', async () => {
    const cities = getFromLocalStorage('cities');

    if (!cities) {window.location.href = 'index.html'}

    document.title = `دیوار ${cities[0].name} و ${cities.length > 1 ? cities.length - 1 + ' شهر دیگر - ' : ''} آگهی های رایگان خرید، فروش و استخدام | دیوار`

    const res = await Promise.allSettled([getPosts(), getCategories()]);

    const posts = res[0].value.data.posts;
    const categories = res[1].value;

    loader.classList.add('hidden');

    showPosts(posts, postsContainer);
    showCategories(categories, categoryContainer);

    window.addEventListener('scroll', () => {
        const nearBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 100;
        if (nearBottom && !loading && posts.length) {
            loadMorePosts(false);
        }
    });

    window.addEventListener('storage', (event) => {
        if (event.key === 'refreshPosts') {
            page = 1;
            totalPage = null;
            loading = false;

            loadMorePosts(true);
        }
    })

    // static filters
    const maxPriceValue = getUrlSearchParam('maxPrice');
    const minPriceValue = getUrlSearchParam('minPrice');

    if (getUrlSearchParam('exchange')) {
        hasExchange.checked = true;

        page = 1;
        await loadMorePosts(true);
    }
    if (maxPriceValue) {
        maxPrice.value = Number(maxPriceValue).toLocaleString();
        maxPrice.nextElementSibling.classList.add('hidden');
        maxPrice.nextElementSibling.nextElementSibling.classList.remove('hidden');
        page = 1;
        await loadMorePosts(true);
    }
    if (minPriceValue) {
        minPrice.value = Number(minPriceValue).toLocaleString();
        minPrice.nextElementSibling.classList.add('hidden');
        minPrice.nextElementSibling.nextElementSibling.classList.remove('hidden');
        page = 1;
        await loadMorePosts(true);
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

            page = 1;
            await loadMorePosts(true);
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

        page = 1;
        await loadMorePosts(true);
    });
    minPrice.addEventListener('blur', async () => {
        if (minPrice.value.trim() !== ""){
            setUrlSearchParam('minPrice', minPrice.value.replace(/,/g, ''), false)
        }else {
            deleteUrlSearchParam('minPrice', false);
        }

        page = 1;
        await loadMorePosts(true);
    });
    maxPrice.addEventListener('blur', async () => {
        if (maxPrice.value.trim() !== ""){
            setUrlSearchParam('maxPrice', maxPrice.value.replace(/,/g, ''), false)
        }else {
            deleteUrlSearchParam('maxPrice', false);
        }

        page = 1;
        await loadMorePosts(true);
    });
    minPrice.addEventListener('keyup', async (e) => {
        if (e.keyCode === 13){
            if (minPrice.value.trim() !== ""){
                setUrlSearchParam('minPrice', minPrice.value.replace(/,/g, ''), false)
            }else {
                deleteUrlSearchParam('minPrice', false);
            }

            page = 1;
            await loadMorePosts(true);
        }
    });
    maxPrice.addEventListener('keyup', async (e) => {
        if (e.keyCode === 13){
            if (maxPrice.value.trim() !== ""){
                setUrlSearchParam('maxPrice', maxPrice.value.replace(/,/g, ''), false)
            }else {
                deleteUrlSearchParam('maxPrice', false);
            }

            page = 1;
            await loadMorePosts(true);
        }
    });
    priceInputX.forEach((x) => {
        x.addEventListener('click', async (event) => {
            x.parentElement.querySelector('input').value = '';
            page = 1;
            await loadMorePosts(true);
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

const loadMorePosts = async (reset = false) => {
    if (loading) return;
    if (totalPage && page >= totalPage) return;

    postsLoader.classList.remove('hidden');
    loading = true;

    const postsData = await getPosts(page + 1);
    page = +postsData.data.pagination.page;
    totalPage = postsData.data.pagination.totalPages;
    const posts = postsData.data.posts;

    if(posts.length) {
        showPosts(posts, postsContainer, !reset);
    }

    postsLoader.classList.add('hidden');
    loading = false;
}


