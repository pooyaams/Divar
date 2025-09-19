const baseUrl = "https://divarapi.liara.run";

const saveToLocalStorage = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
}

const getFromLocalStorage = (key) => {
    return JSON.parse(localStorage.getItem(key));
}

const calculateRelativeTime = (date) => {
    const now = new Date();
    const createdDate = new Date(date);

    const timeDifference = now - createdDate;
    const min = Math.floor(timeDifference / 1000 / 60);
    const hour = Math.floor(min / 60);
    const day = Math.floor(hour / 24);
    const month = Math.floor(day / 30);
    const year = Math.floor(month / 12);

    if (min < 1){
        return "لحظاتی قبل";
    } else if (min < 15) {
        return `دقایقی قبل`;
    }else if (min < 30) {
        return `یک ربع قبل`;
    } else if (min < 45) {
        return `نیم ساعت قبل`;
    }else if (hour < 1) {
        return `45 دقیقه قبل`;
    } else if (day < 1){
        return `${hour} ساعت قبل`;
    } else if (month < 1){
        return `${day} روز قبل`;
    } else if (year < 1){
        return `${month} ماه قبل`;
    } else {
        return `${year} سال قبل`;
    }
}

const setUrlSearchParam = (param, value, reload = true) => {
    const url = new URL(location.href);
    const searchParam = url.searchParams;

    searchParam.set(param, value);

    if (reload) {
        location.href = url.href;
    }else {
        window.history.replaceState({}, "", url);
    }
}

const getUrlSearchParam = (param) => {
    const url = new URL(location.href);

    return url.searchParams.get(param);
}

const deleteUrlSearchParam = (param, reload = true) => {
    const url = new URL(location.href);
    const searchParam = url.searchParams;

    searchParam.delete(param);

    if (reload) {
        location.href = url.href;
    }else{
        window.history.replaceState({}, "", url);
    }
}

const showModal = (id) => {
    document.querySelector(`#${id}`)?.classList.remove('hidden');
    document.querySelector('#modal-overlay').classList.remove('hidden');
}

const hideModal = (id) => {
    document.querySelector(`#${id}`)?.classList.add('hidden');
    document.querySelector('#modal-overlay')?.classList.add('hidden');
}

const showToast = (title, icon, timer) => {
    Swal.fire({
        toast: true,
        position: 'top-start',
        icon: icon,
        title: title,
        showConfirmButton: false,
        timer: timer,
        theme: 'dark',
        // background: `${icon === 'success' ? '#22c55e' : '#ef4444'}`,
        customClass: {
            popup: 'mt-15',
        }
    });

}

const getToken = () => {
    return getFromLocalStorage('token') || null;
}

const showQuestionModal = (title, callback) => {
    Swal.fire({
        title: title,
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
            callback();
        }
    });
}

export {
    baseUrl,
    saveToLocalStorage,
    getFromLocalStorage,
    calculateRelativeTime,
    setUrlSearchParam,
    getUrlSearchParam,
    deleteUrlSearchParam,
    hideModal,
    showModal,
    showToast,
    getToken,
    showQuestionModal
}