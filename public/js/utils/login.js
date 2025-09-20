import {sendCode, verifyOtp} from "./auth.js";
import {
    hideModal,
    saveToLocalStorage,
    showToast, showModal
} from "./utils.js";
import {showDivarMenu} from "../pages/shared.js";

window.addEventListener('load', () => {

    // add login modal to html
    (() => {
        const isLoginModalExists = document.querySelector('#login-modal');
        const loginModalTemplate = `
            <!--login modal-->
            <section id="login-modal" class="fixed bottom-0 left-0 right-0 sm:inset-0 flex justify-center items-center z-100 hidden">
                <div class="w-full sm:w-125 max-h-150 bg-bgGray rounded-md shadow-box">
                    <header class="flex flex-col gap-y-5 py-6 px-6 shadow-one">
                        <div class="flex items-center justify-between">
                            <h3 class="text-primary font-bold cursor-pointer">ورود به حساب کاریری</h3>
                            <div id="loginModalXBtn"
                                 class="text-white/60 p-1.5 rounded-full text-xs hover:bg-white/5 hover:text-white">
                                <svg class="size-5">
                                    <use href="#x-mark"></use>
                                </svg>
                            </div>
                        </div>
                    </header>
                    <main class="py-11 px-6">
                        <div id="login-content-step1">
                            <h4 class="text-white font-bold">شمارهٔ موبایل خود را وارد کنید</h4>
                            <p class="text-secondary text-sm pt-8 pb-6">
                                برای استفاده از امکانات دیوار، لطفاً شمارهٔ موبایل خود را وارد کنید. کد تأیید به این شماره پیامک خواهد
                                شد.
                            </p>
                            <div class="relative">
                                <input id="mobile-number" type="number" autocomplete="tel" placeholder="شماره موبایل"
                                       class="w-full py-2 pr-2 pl-13 text-sm text-primary border border-secondary rounded-md direction-ltr placeholder:text-secondary placeholder:direction-rtl placeholder:text-right hover:border-primary ">
                                <span class="absolute top-2 left-2 inline-flex items-center justify-center px-2 py-1 rounded-full text-primary bg-secondary/10 text-xs">۹۸+</span>
                                <span id="mobile-number-error" class="pt-1 text-red text-xs"></span>
                            </div>
                            <span class="block text-xs font-bold text-secondary pt-6">
                            <a href="#" class="text-red">شرایط استفاده خدمات</a>
                             و
                            <a href="#" class="text-red">حریم خصوصی</a>
                            دیوار را میپذیرم.
                        </span>
                        </div>
                        <div id="login-content-step2" class="hidden">
                            <h4 class="text-white font-bold">کد تایید را وارد کنید</h4>
                            <p class="text-secondary text-sm pt-8 pb-6">
                                کد تایید به شماره <span id="users-phone-number"></span> را وارد کنید.
                            </p>
                            <div class="relative">
                                <input id="otp-code" type="number" placeholder="کد تایید 4 رقمی"
                                       class="w-full py-2 px-2 text-sm text-primary border border-secondary rounded-md direction-ltr placeholder:text-secondary placeholder:direction-rtl placeholder:text-right hover:border-primary">
                            </div>
                            <div class="flex justify-between items-center mt-4">
                                <span id="otp-code-error" class="pt-1 text-red text-xs"></span>
                                <button id="back-to-step1" class="bg-[#333] text-secondary py-1 px-2 rounded-full text-xs cursor-pointer hover:bg-[#333]/70">تغییر شماره موبایل</button>
                            </div>
                        </div>
                    </main>
                    <footer class="flex justify-end shadow-one bg-bgGray border-t border-secondary/20 p-4">
                        <div id="login-footer-step1" class="">
                            <button id="submit-number-btn" class="h-10 w-25 flex justify-center items-center font-bold black bg-red py-1.5 px-6 hover:bg-[#c35767] transition-colors rounded-sm border-0 cursor-pointer">
                                تایید
                            </button>
                        </div>
                        <div id="login-footer-step2" class="flex items-center hidden">
                            <div id="request-timer" class="flex gap-x-6 items-center pl-10 text-secondary/50 text-sm font-bold">
                                <span>درخواست مجدد</span>
                                <span id="timer"></span>
                            </div>
                            <button id="resend-code-btn" class="h-10 w-35 flex justify-center items-center font-bold black py-1 px-6 ml-4 text-red hover:bg-red/5 transition-colors rounded-sm border border-red cursor-pointer hidden">
                                درخواست کد
                            </button>
                            <button id="verify-otp" class="h-10 w-25 flex justify-center items-center font-bold black bg-red py-1.5 px-8 hover:bg-[#c35767] transition-colors rounded-sm border-0 cursor-pointer">
                                ورود
                            </button>
                        </div>
                    </footer>
                </div>
            </section>
        `

        if (!isLoginModalExists) {
            document.body.insertAdjacentHTML("beforeend", loginModalTemplate);
        }

    })();

    const loginModalBtn = document.querySelector('#login-btn');
    const loginModalXBtn = document.querySelector('#loginModalXBtn');
    const mobileNumber = document.querySelector('#mobile-number');
    const mobileNumberError = document.querySelector('#mobile-number-error');
    const usersPhoneNumber = document.querySelector('#users-phone-number');
    const submitNumberBtn = document.querySelector('#submit-number-btn');
    const backToStep1 = document.querySelector('#back-to-step1');
    const requestTimer = document.querySelector('#request-timer');
    const timerElm = document.querySelector('#timer');
    const resendCodeBtn = document.querySelector('#resend-code-btn');
    const otpCode = document.querySelector('#otp-code');
    const verifyOtpBtn = document.querySelector('#verify-otp');
    const otpCodeError = document.querySelector('#otp-code-error');
    const logoutBtn = document.querySelector('#logoutBtn');
    const loginBtnMobile = document.querySelector('#loginBtnMobile');
    const logoutBtnMobile = document.querySelector('#logoutBtnMobile');

    let loginTimer;

    loginModalBtn?.addEventListener('click', (e) => {
        openLoginModal();
        otpCode.value = '';
    });

    loginBtnMobile?.addEventListener('click', (e) => {
        openLoginModal();
        otpCode.value = '';
    });

    loginModalXBtn?.addEventListener('click', (e) => {
        hideModal('login-modal');
    });

    submitNumberBtn?.addEventListener('click', async () => {
        const enteredNumber = mobileNumber.value;
        const isNumberValid = /^09\d{9}$/.test(enteredNumber);

        submitNumberBtn.innerHTML = '<div class="size-4 border-4 border-t-red border-gray-300 rounded-full animate-spin"></div>';
        submitNumberBtn.setAttribute('disabled', 'true');

        if (isNumberValid) {
            mobileNumberError.textContent = '';
            mobileNumber.classList.replace('border-red', 'border-secondary');

            const isCodeSend = await sendCode(enteredNumber);
            if (isCodeSend) {
                goToLoginStep(2);
                usersPhoneNumber.textContent = enteredNumber;

                setLoginCodeTimer(30);
            } else {
                mobileNumberError.textContent = 'شماره تماس معتبر نیست.';
                mobileNumber.classList.replace('border-secondary', 'border-red');
            }
        } else {
            mobileNumberError.textContent = 'شماره تماس معتبر نیست.';
            mobileNumber.classList.replace('border-secondary', 'border-red');
        }

        submitNumberBtn.innerHTML = 'تایید';
        submitNumberBtn.removeAttribute('disabled');

    });

    backToStep1?.addEventListener('click', () => {
        goToLoginStep(1);
        mobileNumber.focus();
        clearInterval(loginTimer);
    });

    resendCodeBtn?.addEventListener('click', async () => {
        resendCodeBtn.innerHTML = '<div class="size-4 border-4 border-t-red border-gray-300 rounded-full animate-spin"></div>';
        resendCodeBtn.setAttribute('disabled', 'true');


        const isCodeSend = await sendCode(mobileNumber.value);
        if (isCodeSend) {
            resendCodeBtn.classList.add('hidden');
            requestTimer.classList.remove('hidden');

            setLoginCodeTimer(30);
            showToast('کد تایید ارسال شد.', 'success', 2000)
        }

        resendCodeBtn.innerHTML = 'درخواست کد';
        resendCodeBtn.removeAttribute('disabled');

    });

    verifyOtpBtn?.addEventListener('click', async () => {
        const enteredOtp = otpCode.value;
        const isOtpValid = /^\d{4}$/.test(enteredOtp);

        verifyOtpBtn.innerHTML = '<div class="size-4 border-4 border-t-red border-gray-300 rounded-full animate-spin"></div>';
        verifyOtpBtn.setAttribute('disabled', 'true');

        if (isOtpValid) {
            otpCodeError.textContent = '';
            otpCode.classList.replace('border-red', 'border-secondary');


            const token = await verifyOtp(mobileNumber.value, enteredOtp);

            if (token) {
                saveToLocalStorage('token', token);
                verifyOtpBtn.innerHTML = 'ورود';
                hideModal('login-modal');
                otpCode.value = '';

                await showDivarMenu();
                showToast('با موفقیت وارد شدید.', 'success', 3000)
            } else {
                otpCodeError.textContent = 'کد تایید معتبر نیست.';
                otpCode.classList.replace('border-secondary', 'border-red');
            }

        } else {
            otpCodeError.textContent = 'کد تایید معتبر نیست.';
            otpCode.classList.replace('border-secondary', 'border-red');
        }

        verifyOtpBtn.innerHTML = 'ورود';
        verifyOtpBtn.removeAttribute('disabled');

    });

    logoutBtn?.addEventListener('click', async () => {
        logout('./main.html');
    });

    logoutBtnMobile?.addEventListener('click', async () => {
        logout('./main.html');
    });

    const setLoginCodeTimer = (timerCount) => {

        resendCodeBtn.classList.add('hidden');
        requestTimer.classList.remove('hidden');

        timerElm.textContent = timerCount;
        loginTimer = setInterval(() => {
            if (timerCount === 0) {
                clearInterval(loginTimer);
                requestTimer.classList.add('hidden');
                resendCodeBtn.classList.remove('hidden');
            }

            timerCount--;
            timerElm.textContent = timerCount;
        }, 1000);
    }

});

const goToLoginStep = (step) => {

    const loginContentStep1 = document.querySelector('#login-content-step1');
    const loginContentStep2 = document.querySelector('#login-content-step2');
    const loginFooterStep1 = document.querySelector('#login-footer-step1');
    const loginFooterStep2 = document.querySelector('#login-footer-step2');

    if (step === 1){
        loginContentStep1.classList.remove('hidden');
        loginFooterStep1.classList.remove('hidden');
        loginContentStep2.classList.add('hidden');
        loginFooterStep2.classList.add('hidden');
    }else if (step === 2){
        loginContentStep1.classList.add('hidden');
        loginFooterStep1.classList.add('hidden');
        loginContentStep2.classList.remove('hidden');
        loginFooterStep2.classList.remove('hidden');
    }
}

const openLoginModal = () => {
    goToLoginStep(1);
    document.querySelector('#mobile-number').value = '';
    document.querySelector('#mobile-number').focus();
    document.querySelector('#otp-code').value = '';
    showModal('login-modal');
}

const logout = (destination) => {
    Swal.fire({
        title: 'از حساب خود خارج میشوید؟',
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
            localStorage.removeItem('token');
            location.href = destination;
        }
    });
}

export {
    openLoginModal,
    logout
}

