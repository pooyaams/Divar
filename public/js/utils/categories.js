import {baseUrl, deleteUrlSearchParam, getUrlSearchParam, setUrlSearchParam} from "./utils.js";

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
        const categoryInfos = findCategory(categories, categoryId);

        if (categoryInfos) {
            parent.insertAdjacentHTML("beforeend",
                `
                    <li class="hover:text-primary transition-colors duration-300 cursor-pointer">
                        <a class="flex items-center gap-x-3 " href="#" onclick="deleteUrlSearchParam('category')">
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
            const subCategory = findSubCategory(categories, categoryId);
            const parentCategory = findCategory(categories, subCategory.parent);

            parent.insertAdjacentHTML("beforeend",
                `
                    <li class="hover:text-primary transition-colors duration-300 cursor-pointer">
                        <a class="flex items-center gap-x-3 " href="#" onclick="deleteUrlSearchParam('category')">
                            <svg class="size-4">
                                <use href="#arrow-right"></use>
                            </svg>
                            همه آگهی ها
                        </a>
                    </li>
                    <li>
                        <span class="flex items-center gap-x-3 text-primary font-bold cursor-pointer" onclick="categoryClickHandler('${parentCategory._id}')">
                            <svg class="size-4">
                                <use href="#chevron-down"></use>
                            </svg>
                            ${parentCategory.title}
                        </span>
                    </li>
                    <li>
                        <span class="pt-3 pr-10 text-sm text-primary font-bold">${subCategory.title}</span>
                        <ul class="flex flex-col gap-y-2 pr-2 mt-3 mr-16 border-r border-secondary/30 *:text-secondary *:text-sm/7 *:font-bold *:hover:text-primary *:transition-colors *:duration-300 *:cursor-pointer">
                            ${subCategory.subCategories.map(renderSubMenuTemplate).join("")}
                        </ul>
                    </li>
                `
            );
        }
    }else{
        categories.forEach((category) => {
            parent.insertAdjacentHTML("beforeend",
                `
                <li class="hover:text-primary transition-colors duration-300 cursor-pointer">
                    <a href="#" class="flex items-center py-1.5" onclick="categoryClickHandler('${category._id}')">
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

const categoryClickHandler = (id) => {
    setUrlSearchParam('category', id);
}

const renderSubMenuTemplate = (subCategory) => {
    return `
        <li>
            <span class="flex items-center gap-x-3 cursor-pointer" onclick="categoryClickHandler('${subCategory._id}')">
                ${subCategory.title}
            </span>
        </li>
    `;
}

const findCategory = (categories, categoryId) => {
    return categories.find((category) => category._id === categoryId);
}

const findSubCategory = (categories, subCategoryId) => {

    return categories
        .flatMap(category => category.subCategories)
        .find((subCategory) => subCategory._id === subCategoryId);
}

window.categoryClickHandler = categoryClickHandler;
window.deleteUrlSearchParam = deleteUrlSearchParam;

export {
    getCategories,
    showCategories
}