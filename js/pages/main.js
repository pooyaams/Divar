import {getPosts, showPosts} from "../utils/posts.js";
import {getFromLocalStorage} from "../utils/utils.js";
import {getCategories, showCategories} from "../utils/categories.js";

window.addEventListener('load', async () => {
    const cities = getFromLocalStorage('cities')?.length;
    if (!cities) {
        location.href = 'index.html';
    }

    const loader = document.querySelector('#loader');
    const postsContainer = document.querySelector('#postsContainer');
    const categoryContainer = document.querySelector('#categoryContainer');

    const cityId = getFromLocalStorage('cities')[0].id;

    const res = await Promise.allSettled([getPosts(cityId), getCategories()]);

    const posts = res[0].value;
    const categories = res[1].value;

    loader.classList.add('hidden');

    showPosts(posts.data.posts, postsContainer);

    showCategories(categories, categoryContainer);
});

