import {getPosts, showPosts} from "../utils/posts.js";
import {getFromLocalStorage} from "../utils/utils.js";

window.addEventListener('load', async () => {
    const loader = document.querySelector('#loader');
    const postsContainer = document.querySelector('#postsContainer');

    const cityId = getFromLocalStorage('cities')[0].id;

    const posts = await getPosts(cityId);

    console.log(posts.data.posts)

    loader.classList.add('hidden');

    showPosts(posts.data.posts, postsContainer);
});

