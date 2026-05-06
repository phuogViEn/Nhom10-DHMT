// ===== LANGUAGE SWITCHER =====
const translations = {
    en: {
        'games': 'Games',
        'language': 'Language',
        'login': 'Log In',
        'signup': 'Sign Up',
        'logout': 'Logout',
        'explore': 'Explore Games 🎰',
        'our_games': 'Our Games',
        'view_all': 'View All',
        'blackjack': 'BLACKJACK',
        'roulette': 'ROULETTE',
        'baccarat': 'BACCARAT',
        'craps': 'CRAPS',
        'slots': 'SLOT MACHINE',
        'poker': 'POKER',
        'back_lobby': '← Back to Lobby',
        'hero_title': 'Web Programming<br>Casino Project',
        'hero_sub': 'A demonstration of web technologies',
        'username': 'Username',
        'password': 'Password',
        'submit_login': 'Login',
        'submit_signup': 'Create Account',
        'close': 'Close',
        'bet': 'Bet:',
        'settings': 'Settings',
        'sound_volume': 'Sound Volume',
        'theme': 'Theme',
        'theme_dark': 'Dark Mode',
        'theme_light': 'Light Mode',
        'theme_hc': 'High Contrast'
    },
    vi: {
        'games': 'Trò chơi',
        'language': 'Ngôn ngữ',
        'login': 'Đăng Nhập',
        'signup': 'Đăng Ký',
        'logout': 'Đăng Xuất',
        'explore': 'Khám Phá 🎰',
        'our_games': 'Trò Chơi Của Chúng Tôi',
        'view_all': 'Xem Tất Cả',
        'blackjack': 'XÌ DÁCH',
        'roulette': 'CÒ QUAY',
        'baccarat': 'BÀI CÀO',
        'craps': 'ĐỔ XÚC XẮC',
        'slots': 'MÁY ĐÁNH BẠC',
        'poker': 'XÌ TỐ',
        'back_lobby': '← Quay lại Sảnh',
        'hero_title': 'Đồ án Lập Trình Web<br>Casino',
        'hero_sub': 'Minh họa công nghệ web',
        'username': 'Tên đăng nhập',
        'password': 'Mật khẩu',
        'submit_login': 'Đăng Nhập',
        'submit_signup': 'Tạo Tài Khoản',
        'close': 'Đóng',
        'bet': 'Cược:',
        'settings': 'Cài Đặt',
        'sound_volume': 'Âm Lượng',
        'theme': 'Giao Diện',
        'theme_dark': 'Tối',
        'theme_light': 'Sáng',
        'theme_hc': 'Tương Phản Cao'
    }
};

const Lang = {
    currentLang: 'en',

    init() {
        const stored = localStorage.getItem('starbet_lang');
        if (stored && translations[stored]) {
            this.currentLang = stored;
        }
        this.apply();
    },

    setLang(langCode) {
        if (translations[langCode]) {
            this.currentLang = langCode;
            localStorage.setItem('starbet_lang', langCode);
            this.apply();
        }
    },

    apply() {
        const dict = translations[this.currentLang];
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (dict[key]) {
                if (el.tagName === 'INPUT' && el.type === 'text') {
                    el.placeholder = dict[key];
                } else {
                    el.innerHTML = dict[key];
                }
            }
        });
        
        // Trigger custom event so games can update their UI if needed
        window.dispatchEvent(new CustomEvent('languageChanged', { detail: this.currentLang }));
    },
    
    get(key) {
        return translations[this.currentLang][key] || key;
    }
};

window.Lang = Lang;

document.addEventListener('DOMContentLoaded', () => {
    Lang.init();
});
