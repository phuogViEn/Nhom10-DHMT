// ===== AUTHENTICATION =====
// Simple localStorage based auth

const Auth = {
    currentUser: null,

    init() {
        const stored = localStorage.getItem('starbet_user');
        if (stored) {
            this.currentUser = JSON.parse(stored);
        }
        this.updateUI();
    },

    updateUI() {
        const btnLogin = document.getElementById('btnLogin');
        const btnSignup = document.getElementById('btnSignup');
        
        // Remove existing user profile if any
        let userProfile = document.getElementById('userProfile');
        if (userProfile) userProfile.remove();

        if (this.currentUser) {
            if(btnLogin) btnLogin.style.display = 'none';
            if(btnSignup) btnSignup.style.display = 'none';
            
            const profile = document.createElement('div');
            profile.id = 'userProfile';
            profile.className = 'user-profile';
            profile.innerHTML = `
                <span class="user-avatar">👤</span>
                <span class="user-name">${this.currentUser.username}</span>
                <button class="btn-logout" onclick="Auth.logout()" data-i18n="logout">Logout</button>
            `;
            // Add after balance
            const navRight = document.querySelector('.nav-right');
            if (navRight) navRight.appendChild(profile);
        } else {
            if(btnLogin) btnLogin.style.display = 'block';
            if(btnSignup) btnSignup.style.display = 'block';
        }
    },

    signup(username, password) {
        if (!username || !password) return { success: false, msg: 'Please fill all fields' };
        
        const users = JSON.parse(localStorage.getItem('starbet_users') || '{}');
        if (users[username]) {
            return { success: false, msg: 'Username already exists' };
        }
        
        users[username] = { password };
        localStorage.setItem('starbet_users', JSON.stringify(users));
        
        this.currentUser = { username };
        localStorage.setItem('starbet_user', JSON.stringify(this.currentUser));
        this.updateUI();
        
        return { success: true };
    },

    login(username, password) {
        if (!username || !password) return { success: false, msg: 'Please fill all fields' };
        
        const users = JSON.parse(localStorage.getItem('starbet_users') || '{}');
        if (users[username] && users[username].password === password) {
            this.currentUser = { username };
            localStorage.setItem('starbet_user', JSON.stringify(this.currentUser));
            this.updateUI();
            return { success: true };
        }
        
        return { success: false, msg: 'Invalid username or password' };
    },

    logout() {
        this.currentUser = null;
        localStorage.removeItem('starbet_user');
        this.updateUI();
    }
};

window.Auth = Auth;

document.addEventListener('DOMContentLoaded', () => {
    Auth.init();
});
