const baseUrl = "https://divarapi.liara.run";

const saveToLocalStorage = (key, value) => {
    localStorage.setItem(key, JSON.stringify(value));
}

const getFromLocalStorage = (key) => {
    return JSON.parse(localStorage.getItem(key));
}

export {
    baseUrl,
    saveToLocalStorage,
    getFromLocalStorage,
}