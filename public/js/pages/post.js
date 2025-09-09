import {calculateRelativeTime, getUrlSearchParam} from "../utils/utils.js";
import {getPostById} from "../utils/posts.js";

window.addEventListener('load', async () => {
    const loader = document.querySelector('#loader');
    const breadcrumbContainer = document.querySelector('#breadcrumb-container');
    const title = document.querySelector('#title');
    const time = document.querySelector('#time');
    const location = document.querySelector('#post-location');
    const detailsContainer = document.querySelector('#details-container');
    const description = document.querySelector('#description');
    const share = document.querySelector('#share-post');

    const id = getUrlSearchParam('id');
    let post = await getPostById(id);
    post = post.data.post;

    loader.classList.add('hidden');

    console.log(post)

    // show bread crumb
    breadcrumbContainer.insertAdjacentHTML("beforeend",
        `
            <li class="group flex items-center gap-x-2 *:transition-all *:duration-300">
                <a href="main.html?category=${post.breadcrumbs.category._id}" class="text-xs group-hover:text-primary">${post.breadcrumbs.category.title}</a>
                <svg class="size-4 rotate-90 group-hover:rotate-270 group-hover:text-primary">
                    <use href="#chevron-down"></use>
                </svg>
            </li>
            <li class="group flex items-center gap-x-2 *:transition-all *:duration-300">
                <a href="main.html?category=${post.breadcrumbs.subCategory._id}" class="text-xs group-hover:text-primary">${post.breadcrumbs.subCategory.title}</a>
                <svg class="size-4 rotate-90 group-hover:rotate-270 group-hover:text-primary">
                    <use href="#chevron-down"></use>
                </svg>
            </li>
            <li class="group flex items-center gap-x-2 *:transition-all *:duration-300">
                <a href="main.html?category=${post.breadcrumbs.subSubCategory._id}" class="text-xs group-hover:text-primary">${post.breadcrumbs.subSubCategory.title}</a>
                <svg class="size-4 rotate-90 group-hover:rotate-270 group-hover:text-primary">
                    <use href="#chevron-down"></use>
                </svg>
            </li>
            <li>
                <span class="text-xs text-secondary/50">${post.title}</span>
            </li>
        `
    );

    // show title time location description
    title.innerHTML = post.title;
    time.innerHTML = calculateRelativeTime(post.createdAt);
    location.innerHTML = ` در ${post.city.name}  , ${post.neighborhood ? post.neighborhood?.name : ''}`;
    description.innerHTML = post.description;

    // show details
    post.dynamicFields.forEach((field) => {
        detailsContainer.insertAdjacentHTML("beforeend",
            `
                <div class="flex items-center justify-between py-3">
                    <h3 class="text-sm text-secondary font-bold">${field.name}</h3>
                    <p class="text-sm text-primary">${field.data}</p>
                </div>
            `
        );
    });
    detailsContainer.insertAdjacentHTML("beforeend",
        `
            <div class="flex items-center justify-between py-3">
                <h3 class="text-sm text-secondary font-bold">قیمت</h3>
                <p class="text-sm text-primary">${post.price === 0 ? 'توافقی' : post.price.toLocaleString() + ' تومان'}</p>
            </div>
            <div class="flex items-center justify-between py-3">
                <h3 class="text-sm text-secondary font-bold">مایل به معاوضه</h3>
                <p class="text-sm text-primary">${post.exchange ? 'هستم' : 'نیستم'}</p>
            </div>
        `
    );

    // share
    share.addEventListener('click', async () => {
        window.location
        if (document.body.with < 1024){
            try{
                await navigator.share(window.location.href)
            }catch (err){}
        }else{
            await navigator.clipboard.writeText(window.location.href);
            alert('لینک اشتراک گذاری کپی شد.');
        }
    });
});
