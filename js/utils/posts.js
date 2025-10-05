import {baseUrl, calculateRelativeTime, getToken, getUrlSearchParam, showToast} from "./utils.js";
import {prepareCities} from "./cities.js";

const getPosts = async (page = 1, limit = 21) => {
    const cities = prepareCities();

    let api = `${baseUrl}/v1/post/?city=${cities}&page=${page}&limit=${limit}`;
    const categoryId = getUrlSearchParam('category');
    const search = getUrlSearchParam('search');
    const exchange = getUrlSearchParam('exchange');
    const minPrice = getUrlSearchParam('minPrice');
    const maxPrice = getUrlSearchParam('maxPrice');

    if (categoryId) {
        api += `&categoryId=${categoryId}`;
    }
    if (search) {
        api += `&search=${search}`;
    }
    if (exchange) {
        api += `&exchange=${exchange}`;
    }
    if (maxPrice || minPrice) {
        api += `&price=${minPrice}-${maxPrice}`;
    }

    try {
        const res = await fetch(api);

        return await res.json();

    } catch (error) {
        console.error(error);
    }
}

const showPosts = (posts, parent, append = false) => {

    if (!append) {
        parent && (parent.innerHTML = "");
    }

    if (posts.length) {
        parent && (parent.className = 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3');
        posts.forEach((post) => {
            parent?.insertAdjacentHTML("beforeend",
                `
                <div class="ad-card">
                    <article>
                        <a href="post.html?id=${post._id}" class="content">
                            <div class="info">
                                <h3 class="title">${post.title}</h3>
                                <div class="card-footer">
                                    <div class="details">
                                        <p>${post.dynamicFields[0]?.data}</p>
                                        <p>${post.price === 0 ? 'توافقی' : post.price.toLocaleString() + ' تومان '}</p>
                                    </div>
                                    <div class="time-location">
                                        <span class="red-text">${calculateRelativeTime(post.createdAt)}</span>
                                        <span> در ${post.city.name}${post.neighborhood?.name !== 'not found' && post.neighborhood?.name !== 'تمام شهر' ? ', ' + post.neighborhood?.name : ""}</span>
                                    </div>
                                </div>
                            </div>
                            <div class="image">
                                ${
                    post.pics.length ?
                        `
                                            <img class="size-full" src="${baseUrl}/${post.pics[0].path}" alt="">
                                        `
                        :
                        `
                                            <div class="w-full flex items-center justify-center bg-stone-900/40">
                                               <img src="images/no-camera.png" alt="">
                                            </div> 
                                        `
                }
                               
                            </div>
                        </a>
                    </article>
                </div>
            `
            );
        });
    } else {
        parent && (parent.className = 'flex items-center justify-center mt-20');
        parent?.insertAdjacentHTML("beforeend",
            `
                <span class="font-bold text-red text-xl">آگهی یافت نشد.</span>
            `
        )
    }
}

const getPostById = async (id) => {
    try {
        const res = await fetch(`${baseUrl}/v1/post/${id}`, {
            headers: {
                Authorization: getToken() ? `Bearer ${getToken()}` : ''
            }
        });

        return await res.json();
    } catch (error) {
        console.error(error);
    }

}

const getAndShowPosts = async (parent) => {
    const posts = await getPosts();
    showPosts(posts.data.posts, parent);
}

const createNote = async (postId, noteText) => {
    try {
        return await fetch(`${baseUrl}/v1/note/`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${getToken()}`,
                "content-type": "application/json"
            },
            body: JSON.stringify({
                postId: postId,
                content: noteText
            })
        });
    } catch (error) {
        console.error(error);
    }
}

const editNote = async (noteId, noteText) => {
    try {
        return await fetch(`${baseUrl}/v1/note/${noteId}`, {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${getToken()}`,
                "content-type": "application/json"
            },
            body: JSON.stringify({content: noteText})
        });
    } catch (error) {
        console.error(error);
    }
}

const deleteNote = async (noteId) => {
    try {
        await fetch(`${baseUrl}/v1/note/${noteId}`, {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${getToken()}`,
            }
        });
    } catch (error) {
        console.error(error);
    }
}

const handleBookmark = async (postId, mood) => {
    const token = getToken();
    if (!token) return;
    try {
        if (mood === 'add') {
            return await fetch(`${baseUrl}/v1/bookmark/${postId}`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
        } else if (mood === 'remove') {
            return await fetch(`${baseUrl}/v1/bookmark/${postId}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
        }

    } catch (error) {
        console.error(error);
    }
}

const createPost = async (title, price, description, cityId, neighborhoodId, categoryId, exchange, images, map, dynamicFields) => {

    const formData = new FormData();
    formData.append("city", cityId);
    formData.append("neighborhood", neighborhoodId);
    formData.append("title", title);
    formData.append("description", description);
    formData.append("price", price);
    formData.append("exchange", exchange);
    formData.append("map",map);
    formData.append("pics", images);
    formData.append("categoryFields", dynamicFields);

    try{
        const res = await fetch(`${baseUrl}/v1/post/${categoryId}`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${getToken()}`
            },
            body: formData
        });

        if (res.status === 201) {
            showToast('آگهی با موفقیت ثبت شد.', 'success', 3000);
        }else {
            showToast('آگهی ثبت نشد.', 'error', 3000);
        }
    }catch (err){
        console.log(err)
    }
}

const getBookmarkedPosts = async (page = 1, limit = 10) => {
    try {
        const res = await fetch(`${baseUrl}/v1/user/bookmarks?page=${page}&limit=${limit}`, {
            headers: {
                Authorization: `Bearer ${getToken()}`
            }
        });

        const responseData = await res.json();

        return {posts: responseData.data.posts, paginationData: responseData.data.pagination}
    } catch (error) {
        console.error(error);
    }

}

const getUserNotes = async (page = 1, limit = 10) => {
    try {
        const res = await fetch(`${baseUrl}/v1/user/notes?page=${page}&limit=${limit}`, {
            headers: {
                Authorization: `Bearer ${getToken()}`
            }
        });

        const responseData = await res.json();

        return {posts: responseData.data.posts, paginationData: responseData.data.pagination}

    } catch (error) {
        console.error(error);
    }

}

const getUserPosts = async (page = 1, limit = 10) => {
    try {
        const res = await fetch(`${baseUrl}/v1/user/posts?page=${page}&limit=${limit}`, {
            headers: {
                Authorization: `Bearer ${getToken()}`
            }
        });

        const responseData = await res.json();

        return {posts: responseData.data.posts, paginationData: responseData.data.pagination};
    } catch (error) {
        console.error(error);
    }
}

export {
    getPosts,
    showPosts,
    getPostById,
    getAndShowPosts,
    createNote,
    editNote,
    deleteNote,
    handleBookmark,
    createPost,
    getBookmarkedPosts,
    getUserNotes,
    getUserPosts
}

