import {baseUrl, getUrlSearchParam, setUrlSearchParam} from "./utils.js";

const getCategories = async () => {
    try {
        const res = await fetch(`${baseUrl}/v1/category/`);

        return (await res.json()).data.categories;

    } catch (error) {
        console.error(error);
    }
}

const showCategories = (categories, parent) => {
    const categoryId = getUrlSearchParam("category");

    if (categoryId){
        const categoryInfos = categories.find((category) => category._id === categoryId);

        if (categoryInfos) {
            parent.insertAdjacentHTML("beforeend",
                `
                    <li class="hover:text-primary transition-colors duration-300 cursor-pointer">
                        <a class="flex items-center gap-x-3 " href="#">
                            <svg class="size-4">
                                <use href="#arrow-right"></use>
                            </svg>
                            همه آگهی ها
                        </a>
                    </li>
                    <li>
                        <span class="flex items-center gap-x-3 text-primary font-bold">
                            <svg class="size-4">
                                <use href="#chevron-down"></use>
                            </svg>
                            ${categoryInfos.title}
                        </span>
                    </li>
                    <li>
                        <ul class="flex flex-col gap-y-2 pr-10 *:text-secondary *:text-sm/7 *:font-bold *:hover:text-primary *:transition-colors *:duration-300 *:cursor-pointer">
                            ${categoryInfos.subCategories.map(renderSubMenuTemplate).join("")}
                        </ul>
                    </li>
                `
            )
        }else{

        }
    }else{
        categories.forEach((category) => {
            parent.insertAdjacentHTML("beforeend",
                `
                <li class="hover:text-primary transition-colors duration-300 cursor-pointer">
                    <a href="#" class="flex items-center py-1.5" onclick="CategoryClickHandler('${category._id}')">
                        <svg class="size-5 ml-2 rotate-90">
                            <use href="#chevron-down"></use>
                        </svg>
                        ${category.title}
                    </a>
                </li>
            `
            );
        });
    }

}

const CategoryClickHandler = (id) => {
    setUrlSearchParam('category', id);
}

const renderSubMenuTemplate = (subCategory) => {
    return `
        <li>
            <span class="flex items-center gap-x-3" onclick="CategoryClickHandler('${subCategory._id}')">
                ${subCategory.title}
            </span>
        </li>
    `;
}

window.CategoryClickHandler = CategoryClickHandler;

export {
    getCategories,
    showCategories
}