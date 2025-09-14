import {isLogin} from "../utils/auth.js";
import {getCategories} from "../utils/categories.js";

window.addEventListener('load', async () => {

    const loader = document.querySelector('#loader');
    const newPostCategories = document.querySelector('#newPostCategories');
    const showDescriptionBtn = document.querySelector('#showDescriptionBtn');
    const pageBack = document.querySelector('#pageBack');

    if (!await isLogin()) {
        location.href = 'main.html';
        return;
    }

    const categories = await getCategories();

    loader.classList.add('hidden');

    showCategoriesForNewPost(categories, newPostCategories);

    showDescriptionBtn.addEventListener('change', () => {
        const categoryDescriptions = document.querySelectorAll('.categoryDescription');
        if (showDescriptionBtn.checked) {
            categoryDescriptions.forEach((categoryDescription) => {
                categoryDescription.classList.remove('hidden');
            });
        } else {
            categoryDescriptions.forEach((categoryDescription) => {
                categoryDescription.classList.add('hidden');
            });
        }
    });

    document.addEventListener('click', (event) => {
        const categoryBtn = event.target.closest('.category');
        if (!categoryBtn) return;
        const categoryId = categoryBtn.dataset.id;

        const category = categories.find(category => category._id === categoryId);

        if (category) {
            showCategoriesForNewPost(category.subCategories, newPostCategories, 'همه دسته ها', 'all');
        } else {
            const allSubCategories = categories.flatMap(category => category.subCategories);
            const subCategory = allSubCategories.find(subCategory => subCategory._id === categoryId);

            if (subCategory) {
                showCategoriesForNewPost(subCategory.subCategories, newPostCategories, subCategory.title, subCategory.parent);
            } else {
                location.href = `register-new-post.html?category=${categoryId}`;
            }
        }

    });

    document.addEventListener('click', (event) => {
        const backBtn = event.target.closest('.backBtn');
        if (!backBtn) return;

        const id = backBtn.dataset.id;

        if (id === 'all') {
            showCategoriesForNewPost(categories, newPostCategories);
        } else {
            const category = categories.find(category => category._id === id);

            showCategoriesForNewPost(category.subCategories, newPostCategories, 'همه دسته ها', 'all');
        }

    });

    pageBack.addEventListener('click', () => {
        history.back();
    })
});

const showCategoriesForNewPost = (categories, parent, backTo, backToId) => {

    if (backTo && backToId) {
        parent.innerHTML = `
            <button data-id="${backToId}" type="button" class="backBtn">
                <span class="flex items-center gap-x-3">
                    <svg class="size-4">
                        <use href="#arrow-right"></use>
                    </svg>
                    <span class="text-sm">بازگشت به ${backTo}</span>
                </span>
            </button>
        `
    } else {
        parent.innerHTML = '';
    }

    categories.forEach((category) => {
        parent.insertAdjacentHTML("beforeend",
            `
                <button data-id="${category._id}" type="button" class="category">
                    <span class="flex items-center justify-between">
                        <span class="text-sm">${category.title}</span>
                        <svg class="size-5 rotate-90">
                            <use href="#chevron-down"></use>
                        </svg>
                    </span>
                    <span class="categoryDescription text-[10px] text-secondary/50 text-start pt-2 hidden">${category.description}</span>
                </button>
            `
        );
    });
}