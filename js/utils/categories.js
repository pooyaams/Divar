import {baseUrl, setUrlSearchParam} from "./utils.js";

const getCategories = async () => {
    try {
        const res = await fetch(`${baseUrl}/v1/category/`);

        return (await res.json()).data.categories;

    } catch (error) {
        console.error(error);
    }
}

const showCategories = (categories, parent) => {
    categories.forEach((category) => {
        parent.insertAdjacentHTML("beforeend",
            `
                <li class="hover:text-primary transition-colors duration-300 cursor-pointer">
                    <a href="#" class="flex items-center py-1.5" onclick="CategoryClickHandler('${category._id}')">
                        <svg class="size-5 ml-2 rotate-90">
                            <use href="#chevron-down"></use>
                        </svg>
                        املاک
                    </a>
                </li>
            `
        );
    });
}

const CategoryClickHandler = (id) => {
    setUrlSearchParam('category', id);
}

window.CategoryClickHandler = CategoryClickHandler;

export {
    getCategories,
    showCategories
}