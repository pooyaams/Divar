import {calculateRelativeTime, getUrlSearchParam} from "../utils/utils.js";
import {createNote, editNote, getPostById, handleBookmark} from "../utils/posts.js";
import {isLogin} from "../utils/auth.js";
import {openLoginModal} from "../utils/login.js";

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

    const id = getUrlSearchParam('id');
    let post = await getPostById(id);
    post = post.data.post;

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
    })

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

        if (noteId) {
            await editNote(noteId, noteText);
        } else {
            await createNote(post._id, noteText);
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
        await editNote(noteId, "");
        postNote.value = '';
        noteDeleteBtn.classList.add('hidden');
    });

    mobileNoteBtn.addEventListener('click', async () => {
        if (!await isLogin()) {
            openLoginModal();
            return;
        }

        noteContainer.classList.remove('max-lg:hidden');
        noteContainer.scrollIntoView({ behavior: "smooth" });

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


    // backToAllPosts
    backToAllPosts.addEventListener('click', () => {history.back()});

});
