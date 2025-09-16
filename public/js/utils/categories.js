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
            );
        }else{
            const subCategory = findSubCategory(categories, categoryId);

            if (subCategory) {

                const parentCategory = findCategory(categories, subCategory?.parent);
                showDynamicFilters(subCategory.filters);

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
                        <ul class="flex flex-col gap-y-2 pr-2 mt-3 mr-14 border-r border-secondary/30 *:text-secondary *:text-sm/7 *:font-bold *:hover:text-primary *:transition-colors *:duration-300 *:cursor-pointer">
                            ${subCategory.subCategories.map(renderSubMenuTemplate).join("")}
                        </ul>
                    </li>
                `
                );
            }else {
                const subSubCategory = findSubSubCategory(categories, categoryId);
                const subSubCategoryParent = findSubCategory(categories, subSubCategory?.parent);
                const subCategoryParent = findCategory(categories, subSubCategoryParent?.parent);

                showDynamicFilters(subSubCategory.filters);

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
                        <span class="flex items-center gap-x-3 text-primary font-bold cursor-pointer" onclick="categoryClickHandler('${subCategoryParent._id}')">
                            <svg class="size-4">
                                <use href="#chevron-down"></use>
                            </svg>
                            ${subCategoryParent.title}
                        </span>
                    </li>
                    <li>
                        <span class="pt-3 pr-10 text-sm text-primary font-bold">${subSubCategoryParent.title}</span>
                        <ul class="flex flex-col gap-y-2 mt-3 mr-14 border-r border-secondary/30 *:text-secondary *:text-sm/7 *:font-bold *:hover:text-primary *:transition-colors *:duration-300 *:cursor-pointer">
                            ${subSubCategoryParent.subCategories.map(renderSubMenuTemplate).join("")}
                        </ul>
                    </li>
                `
                );
            }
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
    const categoryId = getUrlSearchParam('category')

    return `
        <li class="relative left-0.5 ${subCategory._id === categoryId ? '*:text-red border-r-2 border-red' : ''}">
            <span class="flex items-center gap-x-3 cursor-pointer pr-2" onclick="categoryClickHandler('${subCategory._id}')">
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

const findSubSubCategory = (categories, subSubCategoryId) => {

    return categories
        .flatMap(category => category.subCategories)
        .flatMap(subCategory => subCategory.subCategories)
        .find((subSubCategory) => subSubCategory._id === subSubCategoryId);
}

const showDynamicFilters = (filters) => {

    const filtersContainer = document.querySelector('#filters-container');

    filters.forEach((filter) => {
        if (filter.type === "selectbox") {
            filtersContainer.insertAdjacentHTML("afterbegin",
                `
                    <div class="filter py-4 transition-all duration-300">
                        <button id="filter-btn" aria-expanded="false" aria-controls="filter-panel"
                                class="filter-btn w-full flex items-center gap-x-1.5 text-primary text-xs font-bold cursor-pointer">
                            <svg class="main-svg size-5 text-secondary">
                                <use href="#chevron-down"></use>
                            </svg>
                            ${filter.name}
                        </button>
                        <div id="filter-panel" aria-labelledby="filter-btn"
                             class="transition-[max-height] duration-300 max-h-0 overflow-hidden">
                            <div class="pt-3">
                                <select id="${filter.slug}" class="dynamic-selectbox-filters bg-bgGray w-full h-9 pl-13 pr-2 rounded-md text-secondary border border-secondary/60 hover:border-secondary focus:outline-0">
                                    <option class="hidden">انتخاب کنید.</option>
                                    ${filter.options.map((option) => `<option value="${option}">${option}</option>`).join("")}
                                </select>
                            </div>
                        </div>
                    </div>
                `
            );
        }else if(filter.type === "checkbox"){
            filtersContainer.insertAdjacentHTML("beforeend",
                `
                    <div class="flex justify-between items-center py-3 px-1.5">
                        <label for="${filter.slug}">
                            <span class="text-xs text-secondary">${filter.name}</span>
                        </label>
                        <label class="switch">
                            <input id="${filter.slug}" type="checkbox">
                            <span class="slider"></span>
                        </label>
                    </div>
                `
            );
        }
    });
}

const showSubCategoriesInMenu = (id, categories, parent) => {
    const category = categories.find(category => category._id === id);

    parent.innerHTML = '';

    category.subCategories.forEach((subCategory) => {
        parent.insertAdjacentHTML("beforeend",
            `
                <div class="flex flex-col break-inside-avoid py-3">
                    <h3 class="subCategory-item text-primary text-sm hover:text-red" data-id="${subCategory._id}">${subCategory.title}</h3>
                    <ul class="flex flex-col gap-y-1.5 pt-4 text-xs text-secondary/80 *:hover:text-red">
                        ${subCategory.subCategories.map((subSubCategory) => 
                            `
                                <li class="subCategory-item" data-id="${subSubCategory._id}">${subSubCategory.title}</li>
                            `
                        ).join("")}
                    </ul>
                </div>
            `
        )
    })
}

const showCategoriesForNewPost = (categories, parent, backTo, backToId) => {

    const showDescriptionBtn = document.querySelector('#showDescriptionBtn');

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
                <button data-id="${category._id}" type="button" class="category w-full flex flex-col text-secondary cursor-pointer py-4 pr-2 hover:text-primary">
                    <span class="flex items-center justify-between">
                        <span class="text-sm">${category.title}</span>
                        <svg class="size-5 rotate-90">
                            <use href="#chevron-down"></use>
                        </svg>
                    </span>
                    <span class="categoryDescription text-[10px] text-secondary/50 text-start pt-2 ${showDescriptionBtn.checked ? '' : 'hidden'}">${category.description}</span>
                </button>
            `
        );
    });
}

const getAllSubCategories = async () => {
    try {
        const res = await fetch(`${baseUrl}/v1/category/sub`);

        return (await res.json()).data.categories;

    } catch (error) {
        console.error(error);
    }
}

const getSubCategoryById = async (id) => {
    try {
        const res = await fetch(`${baseUrl}/v1/category/sub/${id}`);

        return (await res.json()).data.category;

    } catch (error) {
        console.error(error);
    }
}

window.categoryClickHandler = categoryClickHandler;
window.deleteUrlSearchParam = deleteUrlSearchParam;

export {
    getCategories,
    showCategories,
    showSubCategoriesInMenu,
    showCategoriesForNewPost,
    getAllSubCategories,
    getSubCategoryById
}