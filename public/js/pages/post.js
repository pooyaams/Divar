import {
    baseUrl,
    calculateRelativeTime,
    getFromLocalStorage,
    getUrlSearchParam,
    saveToLocalStorage,
    showToast
} from "../utils/utils.js";
import {createNote, deleteNote, editNote, getPostById, handleBookmark} from "../utils/posts.js";
import {isLogin} from "../utils/auth.js";
import {openLoginModal} from "../utils/login.js";
import {swiperMain, swiperThumbs, swiperMobile} from "../swiper.js";

window.addEventListener('load', async () => {
    const loader = document.querySelector('#loader');
    const breadcrumbContainer = document.querySelector('#breadcrumb-container');
    const title = document.querySelector('#title');
    const time = document.querySelector('#time');
    const location = document.querySelector('#post-location');
    const detailsContainer = document.querySelector('#details-container');
    const description = document.querySelector('#description');
    const shareElms = document.querySelectorAll('.share-post');
    const postNote = document.querySelector('#post-note');
    const noteDeleteBtn = document.querySelector('#note-delete-btn');
    const bookmarkContainerLaptop = document.querySelector('#bookmark-container-laptop');
    const bookmarkContainerMobile = document.querySelector('#bookmark-container-mobile');
    const mobileNoteBtn = document.querySelector('#mobile-note');
    const noteContainer = document.querySelector('#note-container');
    const backToAllPosts = document.querySelector('#backToAllPosts');
    const showPhoneLaptop = document.querySelector('#show-phone-laptop');
    const phoneContainerLaptop = document.querySelector('#phoneContainerLaptop');
    const postPhoneNumber = document.querySelector('#postPhoneNumber');
    const postPhoneNumberCopy = document.querySelector('#postPhoneNumberCopy');
    const postNumberMobile = document.querySelector('#postNumberMobile');
    const postPhotosContainerLaptop = document.querySelector('#postPhotosContainerLaptop');
    const postPhotosContainerSwiperMobile = document.querySelector('.postPhotosContainerSwiperMobile');
    const postPhotosContainerMain = document.querySelector('.postPhotosContainerMain');
    const postPhotosContainerThumbs = document.querySelector('.postPhotosContainerThumbs');
    const map = document.querySelector('#map');

    const id = getUrlSearchParam('id');
    let post = (await getPostById(id)).data.post;

    loader.classList.add('hidden');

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
                <svg class="size-4 rotate-90 group-hover:rotate-270 group-hover:text-primary max-lg:hidden">
                    <use href="#chevron-down"></use>
                </svg>
            </li>
            <li>
                <span class="text-xs text-secondary/50 max-lg:hidden">${post.title}</span>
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
                    <p class="text-sm text-primary">${field.data === true || field.data === false ? field.data === true ? 'بله' : 'خیر' : field.data}</p>
                </div>
            `
        );
    });
    detailsContainer.insertAdjacentHTML("beforeend", `
            <div class="flex items-center justify-between py-3">
                <h3 class="text-sm text-secondary font-bold">قیمت</h3>
                <p class="text-sm text-primary">${post.price === 0 ? 'توافقی' : post.price.toLocaleString() + ' تومان'}</p>
            </div>
            <div class="flex items-center justify-between py-3">
                <h3 class="text-sm text-secondary font-bold">مایل به معاوضه</h3>
                <p class="text-sm text-primary">${post.exchange ? 'هستم' : 'نیستم'}</p>
            </div>
        `);

    // share
    shareElms.forEach((share) => {
        share.addEventListener('click', async () => {
            window.location
            if (document.body.with < 1024) {
                try {
                    await navigator.share({
                        title: document.title.innerText,
                        text: "",
                        url: location.href
                    })
                } catch (err) {
                }
            } else {
                await navigator.clipboard.writeText(window.location.href);
                alert('لینک اشتراک گذاری کپی شد.');
            }
        });
    });

    // note
    const postLastNote = post.note?.content;
    if (postLastNote?.trim()) {
        postNote.value = post.note.content.trim();
        noteDeleteBtn.classList.remove('hidden');
    }

    let noteId = post.note?._id;

    postNote.addEventListener('click', async () => {
        if (!await isLogin()) {
            openLoginModal()
        }
    });

    postNote.addEventListener('blur', async (event) => {
        const noteText = event.target.value;

        post = (await getPostById(id)).data.post;
        noteId = post.note?._id

        if (noteId) {
            if (noteText.trim() !== "") {
                await editNote(noteId, noteText);
            }else {
                await deleteNote(noteId);
            }
        } else {
            if (noteText.trim() !== "") {
                await createNote(post._id, noteText);
            }
        }

        noteText !== "" ? noteDeleteBtn.classList.remove('hidden') : '';
    });

    postNote.addEventListener('keyup', () => {
        if (postNote.value.trim() !== '') {
            noteDeleteBtn.classList.remove('hidden');
        } else {
            noteDeleteBtn.classList.add('hidden');
        }
    })

    noteDeleteBtn.addEventListener('click', async () => {
        await deleteNote(noteId)
        postNote.value = '';
        noteDeleteBtn.classList.add('hidden');
    });

    mobileNoteBtn.addEventListener('click', async () => {
        if (!await isLogin()) {
            openLoginModal();
            return;
        }

        noteContainer.classList.remove('max-lg:hidden');
        noteContainer.scrollIntoView({behavior: "smooth"});

    });

    // bookmark
    let isBookmarked = post?.bookmarked;

    if (isBookmarked) {
        bookmarkContainerLaptop.innerHTML = `
            <svg class="size-5">
                <use href="#bookmark-solid"></use>
            </svg>
        `;
        bookmarkContainerMobile.innerHTML = `
            <svg class="size-5">
                <use href="#bookmark-solid"></use>
            </svg>
        `;
    } else {
        bookmarkContainerLaptop.innerHTML = `
            <svg class="size-5">
                <use href="#bookmark"></use>
            </svg>
        `;
        bookmarkContainerMobile.innerHTML = `
            <svg class="size-5">
                <use href="#bookmark"></use>
            </svg>
        `;
    }

    bookmarkContainerLaptop.addEventListener('click', async () => {
        await bookmarkOperation(bookmarkContainerLaptop);
    });
    bookmarkContainerMobile.addEventListener('click', async () => {
        await bookmarkOperation(bookmarkContainerMobile);
    });

    const bookmarkOperation = async (container) => {
        if (!await isLogin()) {
            openLoginModal();
            return;
        }

        if (isBookmarked) {
            await handleBookmark(post._id, 'remove');
            container.innerHTML = `
                        <svg class="size-5">
                            <use href="#bookmark"></use>
                        </svg>
                    `;
            isBookmarked = false;
        } else {
            await handleBookmark(post._id, 'add');
            container.innerHTML = `
                        <svg class="size-5">
                            <use href="#bookmark-solid"></use>
                        </svg>
                    `;
            isBookmarked = true;
        }
    }


    // Map
    map.innerHTML = `
        <iframe
          class="w-full rounded"
          height="350"
          style="border:0"
          loading="lazy"
          allowfullscreen
          referrerpolicy="no-referrer-when-downgrade"
          src="https://www.google.com/maps?q=${post.map.x},${post.map.y}&hl=fa&z=13&output=embed">
        </iframe>
    `;

    // backToAllPosts
    backToAllPosts.addEventListener('click', () => {
        history.back()
    });

    // phone number
    showPhoneLaptop.addEventListener('click', async () => {
        if (!await isLogin()) {
            openLoginModal();
            return;
        }

        postPhoneNumber.innerHTML = post.creator.phone;

        phoneContainerLaptop.classList.replace('max-h-0', 'max-h-34.5');
        showPhoneLaptop.setAttribute('disabled', 'true');
        showPhoneLaptop.classList.replace('cursor-pointer', 'cursor-not-allowed');
        showPhoneLaptop.classList.replace('bg-red', 'bg-[#404040]');
        showPhoneLaptop.classList.add('text-secondary');
        showPhoneLaptop.classList.add('text-secondary');
        showPhoneLaptop.classList.remove('hover:bg-red/90');
    });

    postPhoneNumberCopy.addEventListener('click', () => {
        navigator.clipboard.writeText(`${post.creator.phone}`);
        showToast('شماره تماس کپی شد.', 'success', 2000)
    });

    postNumberMobile.addEventListener('click', async () => {
        if (!await isLogin()) {
            openLoginModal();
            return;
        }

        const showNumberTemplate = `
            <div class="space-y-4 my-4">
                <div class="flex items-center justify-between pt-6">
                    <span class="text-secondary text-sm">شماره موبایل</span>
                    <div class="flex items-center gap-x-3">
                        <p id="" class="text-red pt-px text-sm">${post.creator.phone}</p>
                        <svg id="postPhoneNumberCopyMobile" class="size-6 text-secondary hover:text-primary cursor-pointer">
                            <use href="#copy"></use>
                        </svg>
                    </div>
                </div>
                <div class="bg-[#545454] text-secondary text-xs p-2 rounded">
                    <span>درخواست بیعانه، از نشانه‌های کلاهبرداری</span>
                    <p  class="pt-2">برای هر نوع پرداخت (بیعانه یا کل مبلغ)، از «پرداخت امن» استفاده کنید.</p>
                </div>
            </div>
        `;

        Swal.fire({
            title: '',
            html: showNumberTemplate,
            showConfirmButton: false,
            showCloseButton: true,
            customClass: {
                popup: 'rounded-2xl !bg-[#1e1e1e] !py-2 !max-sm:max-w-80',
                title: '!text-primary',
                closeButton: '!text-secondary hover:!text-red'
            }
        });

        const postPhoneNumberCopyMobile = document.querySelector('#postPhoneNumberCopyMobile');
        postPhoneNumberCopyMobile.addEventListener('click', () => {
            console.log(post.creator.phone)
            navigator.clipboard.writeText(`${post.creator.phone}`);
        });

    });

    // post photo
    if (post.pics.length === 0){
        postPhotosContainerLaptop.classList.add('hidden');
        postPhotosContainerMobile.classList.add('hidden');
    }
    post.pics.forEach((pic, index) => {
        postPhotosContainerMain.insertAdjacentHTML('beforeend',
            `
                <div class="swiper-slide">
                    <img src="${baseUrl}/${pic.path}" class="w-full h-full object-cover" alt="post pic"/>
                </div>
            `
        );
        postPhotosContainerThumbs.insertAdjacentHTML('beforeend',
            `
                <div class="swiper-slide !h-17  cursor-pointer ${index === 0 ? 'swiper-slide-thumb-active' : ''}">
                    <img src="${baseUrl}/${pic.path}" class="w-full h-full object-cover rounded" alt="post pic"/>
                </div>
            `
        );
        postPhotosContainerSwiperMobile.insertAdjacentHTML('beforeend',
            `
                <div class="swiper-slide">
                    <img src="${baseUrl}/${pic.path}" class="w-full h-full object-cover" alt="post pic"/>
                </div>
            `
        );
    });

    swiperMain.update();
    swiperThumbs.update();
    swiperMobile.update();


    // add to recent
    const recentSeen = getFromLocalStorage('recent');

    if (recentSeen) {
        const isSeenBefore = recentSeen.find((recent) => recent === post._id);
        if (!isSeenBefore) {
            recentSeen.length === 10 ? recentSeen.shift() : '';
            saveToLocalStorage('recent', [...recentSeen, post._id]);
        }
    }else {
        saveToLocalStorage('recent', [post._id]);
    }
});
