const body = document.body;
const filterBtn = document.querySelectorAll('.filter-btn');
const priceFilterInput = document.querySelectorAll('.price-filter-input');
const myDivarBtn = document.querySelector('#my-divar-btn');
const myDivarMenu = document.querySelector('#my-divar-menu');
const loginModalBtn = document.querySelector('#login-btn');
const loginModal = document.querySelector('#login-modal');
const loginModalXBtn = document.querySelector('#loginModalXBtn');
const citiesModalBtn = document.querySelectorAll('.cities-modal-btn');
const citiesModal = document.querySelector('#cities-modal');
const cancelCitiesModal = document.querySelector('#cancel-cities-modal');
const mobileSearch = document.querySelector('#mobile-search');
const mobileSearchModal = document.querySelector('#mobile-search-modal');
const mobileSearchBack = document.querySelector('#mobile-search-back');
const mobileSearchInput = document.querySelector('#mobile-search-input');
const mobileNavbarItem = document.querySelectorAll('.mobile-navbar-item');
const overlay = document.querySelector('#overlay');
const slider = document.querySelector('#selected-cities-container');

document.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn"); // کلاس دکمه‌هات
    if (!btn) return;

    let open = btn.getAttribute('aria-expanded') === "true";
    const panel = btn.nextElementSibling;
    const svg = btn.querySelector('svg');

    if (open) {
        btn.setAttribute('aria-expanded', "false")
        panel.style.maxHeight = "0";
        panel.classList.toggle('overflow-hidden');
        svg.classList.remove('rotate-180');
    } else {
        btn.setAttribute('aria-expanded', "true")
        panel.style.maxHeight = `${panel.scrollHeight}px`;
        panel.classList.toggle('overflow-hidden');
        svg.classList.toggle('rotate-180');
    }
});

priceFilterInput?.forEach((input) => {
    const parent = input.parentElement;
    const p = parent.querySelector('p');
    const svg = parent.querySelector('svg');

    input.addEventListener('input', (e) => {
        const value = input.value.replace(/,/g, "");
        input.value = '';
        if (!isNaN(value) && value) {
            input.value = Number(value).toLocaleString();
        }

        if (input.value !== "") {
            p.classList.add('hidden');
            svg.classList.remove('hidden');
        } else {
            p.classList.remove('hidden');
            svg.classList.add('hidden');
        }
    });

    svg.addEventListener('click', () => {
        input.value = "";
        p.classList.remove('hidden');
        svg.classList.add('hidden');
    })
});

myDivarBtn?.addEventListener('click', (e) => {

    myDivarMenu.classList.remove('hidden');
})

loginModalBtn?.addEventListener('click', (e) => {
    loginModal.classList.remove('hidden');
    overlay.classList.remove('hidden');
    body.style.overflowY = 'hidden';
});

loginModalXBtn?.addEventListener('click', (e) => {
    loginModal.classList.add('hidden');
    overlay.classList.add('hidden');
    body.style.overflowY = '';

});

citiesModalBtn?.forEach((btn) => {
    btn.addEventListener('click', (e) => {
        citiesModal.classList.remove('hidden');
        overlay.classList.remove('hidden');
        body.style.overflowY = 'hidden';
    });
})

cancelCitiesModal?.addEventListener('click', (e) => {
    citiesModal.classList.add('hidden');
    overlay.classList.add('hidden');
    body.style.overflowY = '';

});

document.addEventListener('click', (e) => {
    if (e.target !== myDivarBtn) {
        myDivarMenu.classList.add('hidden');
    }
});

mobileSearch?.addEventListener('click', (e) => {
    mobileSearchModal.classList.remove('hidden');
    mobileSearchInput.focus();
    body.style.overflowY = 'hidden';
});

mobileSearchBack?.addEventListener('click', (e) => {
    mobileSearchModal.classList.add('hidden');
    body.style.overflowY = '';

});

mobileNavbarItem?.forEach((btn) => {
    btn.addEventListener('click', (e) => {
        mobileNavbarItem.forEach((btn) => {
            btn.classList.remove('text-red');
            btn.classList.add('text-secondary');
        });

        e.currentTarget.classList.add('text-red');
        e.currentTarget.classList.remove('text-secondary');
    });
});

let isDown = false;
let startX;
let scrollLeft;
slider?.addEventListener('mousedown', (e) => {
    isDown = true;
    slider.classList.add('cursor-grabbing');
    startX = e.pageX - slider.offsetLeft;
    scrollLeft = slider.scrollLeft;
});
slider?.addEventListener('mouseleave', () => {
    isDown = false;
    slider.classList.remove('cursor-grabbing');
});
slider?.addEventListener('mouseup', () => {
    isDown = false;
    slider.classList.remove('cursor-grabbing');
});
slider?.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - slider.offsetLeft;
    const walk = (x - startX) * 1.5; // سرعت اسکرول
    slider.scrollLeft = scrollLeft - walk;
});