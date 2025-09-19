import {deleteNote, getUserNotes} from "../../utils/posts.js";
import {baseUrl, showQuestionModal} from "../../utils/utils.js";

window.addEventListener('load', async () => {

    const loader = document.querySelector('#loader');
    const myNotesContainer = document.querySelector('#myNotesContainer');

    let postsWithNotes = (await getUserNotes()).data.posts;

    console.log(postsWithNotes)

    loader.classList.add('hidden');

    showPostsWithNotes(postsWithNotes, myNotesContainer);

    myNotesContainer.addEventListener('click', (event) => {
        const deleteBtn = event.target.closest('.postNoteDelete');
        if (!deleteBtn) return;

        console.log(deleteBtn)

        showQuestionModal(
            'یادداشت حذف شود؟',
            () => {
                deleteNote(deleteBtn.dataset.id);
                postsWithNotes = postsWithNotes.filter(post => post.note._id !== deleteBtn.dataset.id)
                showPostsWithNotes(postsWithNotes, myNotesContainer);
            }
        )
    });

})

const showPostsWithNotes = (posts, parent) => {
    const noNote = document.querySelector('#noNote');

    if (posts.length) {
        noNote.classList.add('hidden');
        parent.classList.remove('hidden');

        parent.innerHTML = '';

        posts.forEach((post) => {
            if (post.note.content.trim() !== "") {
                parent.insertAdjacentHTML("beforeend",
                    `
                    <div class="relative">
                        <a href="#" class="flex gap-x-4 border border-secondary/20 p-4">
                            <div class="image">
                                ${
                        post.pics.length ?
                            `
                                            <img src="${baseUrl}/${post.pics[0].path}" class="size-34" alt="">
                                        `
                            :
                            `
                                            <div class="size-34 flex items-center justify-center bg-stone-900/40">
                                                <img src="../images/no-camera.png" alt="">
                                            </div>
                                        `
                    }
                            </div>
                            <div>
                                <h2 class="text-secondary text-xl py-3">${post.title}</h2>
                                <span class="line-clamp-3 leading-[20px] overflow-hidden text-secondary/80 text-xs">
                                    ${post.note.content}
                                </span>
                            </div>
                        </a>
                        <div data-id="${post.note._id}" class="postNoteDelete absolute bottom-4 left-4 cursor-pointer text-secondary hover:text-primary">
                            <svg class="size-5">
                                <use href="#trash"></use>
                            </svg>
                        </div>
                    </div>
                `
                );
            }
        });

    } else {
        noNote.classList.remove('hidden');
        parent.classList.add('hidden');
    }

}