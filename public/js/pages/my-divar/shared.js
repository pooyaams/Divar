import {getMe, isLogin} from "../../utils/auth.js";

window.addEventListener('load', async () => {

    const phoneNumberMyDivarSidebar = document.querySelector('#phoneNumberMyDivarSidebar');

    if (!await isLogin()) {
        location.href = '../main.html';
    }

    const user = await getMe();
    phoneNumberMyDivarSidebar.innerHTML = `تلفن ${user.phone}`;

})