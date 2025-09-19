import {getBookmarkedPosts, handleBookmark} from "../../utils/posts.js";
import {calculateRelativeTime, baseUrl} from "../../utils/utils.js";

window.addEventListener('load', async () => {
    const loader = document.querySelector('#loader');
    const myBookmarksContainer = document.querySelector('#myBookmarksContainer');

    let bookmarkedPosts = (await getBookmarkedPosts()).data.posts;

    loader.classList.add('hidden');

    // showPosts
    showBookmarkedPosts(bookmarkedPosts, myBookmarksContainer);

    myBookmarksContainer.addEventListener('click', (event) => {
        const deleteBtn = event.target.closest('.deleteBookmark');
        if (!deleteBtn) return;

        Swal.fire({
            title: 'نشان حذف شود؟',
            icon: 'question',
            showCancelButton: true,
            cancelButtonText: 'خیر',
            showConfirmButton: true,
            confirmButtonText: 'بله',
            reverseButtons: true,
            customClass: {
                popup: '!bg-bgGray',
                title: '!text-xl !text-white',
                confirmButton: '!bg-red !text-white !px-8 !py-2.5',
                cancelButton: '!bg-transparent !border !border-secondary !text-secondary !px-8 !py-2'
            }
        }).then((result) => {
            if (result.isConfirmed) {
                handleBookmark(deleteBtn.dataset.id, 'remove');
                bookmarkedPosts = bookmarkedPosts.filter(post => post._id !== deleteBtn.dataset.id);
                showBookmarkedPosts(bookmarkedPosts, myBookmarksContainer);
            }
        });
    });
});

const showBookmarkedPosts = (posts, parent) => {
    const noBookmark = document.querySelector('#noBookmark');

    if (posts.length) {
        noBookmark.classList.add('hidden');
        parent.classList.remove('hidden');

        parent.innerHTML = '';

        posts.forEach((post) => {
            parent.insertAdjacentHTML("beforeend",
                `
                <div class="ad-card">
                    <article>
                        <a href="../post.html?id=${post._id}" class="content">
                            <div class="info">
                                <h3 class="title">${post.title}</h3>
                                <div class="card-footer">
                                    <div class="details">
                                        <p>${post.dynamicFields[0].data}</p>
                                        <p>${post.price === 0 ? 'توافقی' : post.price.toLocaleString() + ' تومان '}</p>
                                    </div>
                                    <div class="time-location">
                                        <span class="red-text">${calculateRelativeTime(post.createdAt)}</span>
                                        <span> در ${post.neighborhood.name}</span>
                                    </div>
                                </div>
                            </div>
                            <div class="image">
                                ${
                    post.pics.length ?
                        `
                                            <img src="${baseUrl}/${post.pics[0].path}" alt="">
                                        `
                        :
                        `
                                        <div class="w-full flex items-center justify-center bg-stone-900/40">
                                            <img src="../images/no-camera.png" alt="">
                                        </div>
                                        `
                }
                            </div>
                        </a>
                        <div class="w-full p-4">
                            <button data-id="${post._id}" class="deleteBookmark w-full flex items-center justify-center gap-x-2 border border-secondary/50 text-secondary py-2 cursor-pointer hover:bg-secondary/5">
                                <svg class="size-5">
                                    <use href="#trash"></use>
                                </svg>
                                <span class="text-sm">حذف نشان</span>
                            </button>
                        </div>
                    </article>
                </div>
            `
            );
        });

    } else {
        noBookmark.classList.remove('hidden');
        parent.classList.add('hidden');
    }

}