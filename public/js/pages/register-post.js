import {getSubCategoryById} from "../utils/categories.js";
import {getUrlSearchParam, showToast} from "../utils/utils.js";
import {getAllLocations} from "../utils/cities.js";
import {createPost} from "../utils/posts.js";

window.addEventListener('load', async () => {

    const loader = document.querySelector('#loader');
    const subCategoryTitle = document.querySelector('#subCategoryTitle');
    const dynamicFieldsContainer = document.querySelector('#dynamicFieldsContainer');
    const newPostCity = document.querySelector('#newPostCity');
    const newPostNeighborhood = document.querySelector('#newPostNeighborhood');
    const selectedImagesContainer = document.querySelector('#selectedImagesContainer');
    const postSubmitBtn = document.querySelector('#postSubmitBtn');
    const postCancelBtn = document.querySelector('#postCancelBtn');
    const title = document.querySelector('#title');
    const price = document.querySelector('#price');
    const description = document.querySelector('#description');
    const exchange = document.querySelector('#exchange');
    const pageBack = document.querySelector('#pageBack');

    let dynamicFields = {};
    let selectedCityId = null;
    let selectedNeighborhoodId = "-1";
    let selectedImages = [];
    let mapView = {x: 35.6892, y: 51.3890}

    const categoryId = getUrlSearchParam('category');
    const subCategory = await getSubCategoryById(categoryId);


    loader.classList.add('hidden');

    // show selected subCategory
    subCategoryTitle.innerHTML = subCategory.title;

    // show dynamic fields and set default value
    subCategory.productFields.forEach((dynamicField) => {
        if (dynamicField.type === 'selectbox') {
            dynamicFields[dynamicField.slug] = null;
        } else if (dynamicField.type === 'checkbox') {
            dynamicFields[dynamicField.slug] = false;
        }

        // show
        dynamicFieldsContainer.insertAdjacentHTML("beforeend",
            `
                ${dynamicField.type === 'selectbox' ?
                `
                        <div class="text-secondary">
                            <h3 class="font-bold text-sm pb-3">${dynamicField.description}</h3>
                            <select data-slug="${dynamicField.slug}" 
                                    class="selectbox w-full p-2 text-sm bg-bgGray rounded shadow-one text-secondary border border-secondary/20 outline-0 cursor-pointer">
                                <option value="" class="hidden">${dynamicField.name}</option>
                                ${dynamicField.options.map(option => `<option value="${option}">${option}</option>`).join("")}
                            </select>
                        </div>
                    ` :
                `
                        <div class="flex items-center justify-between text-secondary">
                            <label for="${dynamicField.slug}">
                                <span class="text-sm font-bold text-secondary">${dynamicField.name}</span>
                            </label>
                            <label class="switch">
                                <input id="${dynamicField.slug}" class="checkbox" data-slug="${dynamicField.slug}" type="checkbox">
                                <span class="slider"></span>
                            </label>
                        </div>
                    `
            }       
            `
        );
    });

    // get dynamic fields
    dynamicFieldsContainer.addEventListener('change', (event) => {
        const target = event.target;

        if (target.matches('.selectbox')) {
            dynamicFields[target.dataset.slug] = target.value;
        } else if (target.matches('.checkbox')) {
            dynamicFields[target.dataset.slug] = target.checked;
        }
    });

    // cities and neighborhood
    const locations = await getAllLocations();
    const cities = locations.cities;
    const neighborhoods = locations.neighborhoods;

    const newPostCitySelectBox = new Choices('#newPostCity', {
        searchPlaceholderValue: 'جستجوی شهر...',
        classNames: {
            containerOuter: ['rtl', 'relative', '!z-[99999999]'],
            containerInner: ['!bg-bgGray', '!p-2', '!rounded', '!shadow-one', '!text-secondary', '!border', '!border-secondary/20', '!outline-none'],
            listDropdown: ['!bg-bgGray', '!text-secondary', '!shadow-lg', '!mt-1'],
            input: ['!p-2', '!text-sm', '!text-secondary'],
        }
    });
    const newPostNeighborhoodSelectBox = new Choices('#newPostNeighborhood', {
        searchPlaceholderValue: 'جستجوی محله...',
        classNames: {
            containerOuter: ['rtl', 'relative', '!z-[999999]'],
            containerInner: ['!bg-bgGray', '!p-2', '!rounded', '!shadow-one', '!text-secondary', '!border', '!border-secondary/20', '!outline-none'],
            listDropdown: ['!bg-bgGray', '!text-secondary', '!shadow-lg', '!mt-1'],
            input: ['!p-2', '!text-sm', '!text-secondary'],
        }
    });

    const citiesChoices = cities.map(city => ({value: city.id, label: city.name}));
    newPostCitySelectBox.setChoices(citiesChoices, 'value', 'label', false);

    newPostCity.addEventListener('change', (event) => {
        const cityId = event.target.value;

        selectedCityId = cityId;

        const cityNeighborhood = neighborhoods.filter((neighborhood) => neighborhood.city_id === +cityId);

        newPostNeighborhoodSelectBox.clearChoices(true, true);
        newPostNeighborhoodSelectBox.clearChoices();

        const NeighborhoodsChoices = cityNeighborhood.map(neighborhood => ({
            value: neighborhood.id,
            label: neighborhood.name
        }));
        newPostNeighborhoodSelectBox.setChoices(NeighborhoodsChoices, 'value', 'label', false);
    });

    newPostNeighborhood.addEventListener('change', (event) => {
        selectedNeighborhoodId = event.target.value;
    });

    // images
    document.addEventListener('change', (event) => {
        const input = event.target.matches("#newPostImagesInput");
        if (!input) return;

        const images = event.target.files;

        if (selectedImages.length + images.length <= 10) {
            for (const image of images) {
                if (image.type === 'image/jpeg' || image.type === 'image/png') {
                    selectedImages.push(image);

                } else {
                    showToast('فرمت باید png یا jpg باشد.', 'error', 2000);
                    break;
                }
            }

            showImages(selectedImages, selectedImagesContainer)
        } else {
            showToast('فقط 10 عکس انتخاب کنید.', 'error', 2000);
        }
    });

    document.addEventListener('click', (event) => {
        const btn = event.target.closest('#selectedImageDeleteBtn');
        if (!btn) return;

        const imageName = btn.dataset.name;

        selectedImages = selectedImages.filter((image) => image.name !== imageName);

        showImages(selectedImages, selectedImagesContainer);

    });

    // map
    const map = L.map('map').setView([35.6892, 51.3890], 13);

    let icon = L.icon({
        iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
        iconSize: [20, 25],
        iconAnchor: [17, 35]
    });

    let mapMarker = L.marker(map.getCenter(), {icon: icon}).addTo(map);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom: 19}).addTo(map);

    map.on("move", () => {
        const targetLatLng = map.getCenter(); // مرکز نقشه

        mapMarker.setLatLng(targetLatLng); // جابجا کردن مارکر

        mapView = {
            x: targetLatLng.lat,
            y: targetLatLng.lng,
        };
    });

    // validate and submit post
    postSubmitBtn.addEventListener('click', async () => {
        let allFieldsFull = true;
        for (const field in dynamicFields) {
            if (dynamicFields[field] === null) {
                allFieldsFull = false
            }
        }

        if (allFieldsFull && title.value.trim() !== "" && price.value.trim() !== "" && description.value.trim() !== "" && selectedCityId !== null) {
            postSubmitBtn.innerHTML = '<div class="size-4 border-4 border-t-red border-gray-300 rounded-full animate-spin"></div>';
            postSubmitBtn.setAttribute('disabled', 'true');

            await createPost(
                title.value.trim(),
                price.value.trim(),
                description.value.trim(),
                selectedCityId,
                selectedNeighborhoodId,
                categoryId,
                exchange.checked,
                selectedImages,
                JSON.stringify(mapView),
                JSON.stringify(dynamicFields)
            );
        } else {
            showToast('همه فیلد ها را پر کنید.', 'warning', 2000);
        }

        postSubmitBtn.innerHTML = 'تایید';
        postSubmitBtn.removeAttribute('disabled');
    });

    // cancel btn
    postCancelBtn.addEventListener('click', () => {
        location.href = 'main.html';
    });

    // back btn
    pageBack.addEventListener('click', () => {
        history.back();

    })
});

const showImages = (images, parent) => {

    parent.innerHTML = `
        <div class="">
            <input type="file" id="newPostImagesInput" class="hidden" accept="image/*" multiple>
            <label for="newPostImagesInput"
                   class="!size-25 flex flex-col gap-2 items-center justify-center rounded border border-dashed border-red cursor-pointer">
                <svg class="size-5">
                    <use href="#image"></use>
                </svg>
                <span class="text-xs">انتخاب عکس</span>
            </label>
        </div>
    `

    images.forEach((image) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            parent.insertAdjacentHTML("beforeend",
                `
                <div id="selectedImagesContainer" class="group relative !size-25 cursor-pointer">
                    <img src="${reader.result}" class="size-full rounded group-hover:opacity-40" alt="">
                    <div class="absolute inset-0 hidden group-hover:flex items-center justify-center">
                        <svg id="selectedImageDeleteBtn" data-name="${image.name}" class="size-5 text-white">
                            <use href="#trash"></use>
                        </svg>
                    </div>
                </div>    
            `
            );
        }
        reader.readAsDataURL(image)
    })
}