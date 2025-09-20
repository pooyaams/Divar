import {getMe, isLogin} from "../../utils/auth.js";
import {logout} from "../../utils/login.js";

window.addEventListener('load', async () => {

    const phoneNumberMyDivarSidebar = document.querySelector('#phoneNumberMyDivarSidebar');
    const myDivarLogout = document.querySelector('#myDivarLogout');

    if (!await isLogin()) {
        location.href = '../main.html';
    }

    const user = await getMe();
    phoneNumberMyDivarSidebar.innerHTML = `تلفن ${user.phone}`;

    // logout
    myDivarLogout.addEventListener('click', () => {
        logout('../main.html');
    })
})