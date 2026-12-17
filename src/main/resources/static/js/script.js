document.addEventListener("DOMContentLoaded", function () {
    const state = {
        user: null,
        facilities: [],
        csrfToken: null,
        csrfHeader: "X-XSRF-TOKEN",
        pendingReservation: false
    };
    let calMonthOffset = 0;
    let userCalMonthOffset = 0;

    const byId = function (id) {
        return document.getElementById(id);
    };

    const navLoginLink = byId("navLoginLink");
    const navSignUpButton = byId("navSignUpButton");
    const navToggle = byId("navToggle");
    const siteNavbar = byId("siteNavbar");
    const heroReserveButton = byId("heroReserveButton");
    const accountModal = byId("account");
    const accountCloseButton = byId("accountCloseButton");
    const navUserBox = byId("navUserBox");
    const navUserName = byId("navUserName");
    const navLogoutButton = byId("navLogoutButton");
    const themeToggle = byId("themeToggle");

    const accountTitle = byId("accountTitle");
    const accountDescription = byId("accountDescription");
    const authPanels = byId("authPanels");
    const signedInCard = byId("signedInCard");
    const signedInName = byId("signedInName");
    const signedInRole = byId("signedInRole");
    const signedInEmail = byId("signedInEmail");

    const loginForm = byId("loginForm");
    const loginEmail = byId("loginEmail");
    const loginPassword = byId("loginPassword");
    const loginRememberMe = byId("loginRememberMe");
    const loginButton = byId("loginButton");
    const loginMessage = byId("loginMessage");

    const registerForm = byId("registerForm");
    const registerName = byId("registerName");
    const registerEmail = byId("registerEmail");
    const registerPassword = byId("registerPassword");
    const registerButton = byId("registerButton");
    const registerMessage = byId("registerMessage");

    const reservationForm = byId("reservationForm");
    const formMessage = byId("formMessage");
    const reservationDate = byId("reservationDate");
    const facilityContainer = byId("facilityContainer");
    const landingStats = byId("landingStats");
    const filterType = byId("filterType");
    const filterLocation = byId("filterLocation");
    const filterBuilding = byId("filterBuilding");
    const filterRoomNumber = byId("filterRoomNumber");
    const filterMinCapacity = byId("filterMinCapacity");
    const filterAvailable = byId("filterAvailable");
    const applyFilters = byId("applyFilters");
    const facilitySelect = byId("facility");
    const bookingNote = byId("bookingNote");
    const submitButton = reservationForm.querySelector("button[type='submit']");

    const facilitiesSection = byId("facilities");
    const facilitiesLink = byId("facilitiesLink");

    const myReservationsSection = byId("my-reservations");
    const myCalendarSection = byId("my-calendar");
    const myCalendarLink = byId("myCalendarLink");
    const userCalendar = byId("userCalendar");
    const userCalMonthLabel = byId("userCalMonthLabel");
    const userCalPrev = byId("userCalPrev");
    const userCalNext = byId("userCalNext");
    const notificationsSection = byId("notifications");
    const profileSection = byId("profile");
    const profileLink = byId("profileLink");
    const profileForm = byId("profileForm");
    const profileName = byId("profileName");
    const profileEmail = byId("profileEmail");
    const profileCurrentPassword = byId("profileCurrentPassword");
    const profileNewPassword = byId("profileNewPassword");
    const profileButton = byId("profileButton");
    const profileMessage = byId("profileMessage");
    const profilePhotoPreview = byId("profilePhotoPreview");
    const profilePhotoPlaceholder = byId("profilePhotoPlaceholder");
    const profilePhotoInput = byId("profilePhotoInput");
    const profilePhotoChoose = byId("profilePhotoChoose");
    const profilePhotoRemove = byId("profilePhotoRemove");
    const profilePhotoMessage = byId("profilePhotoMessage");
    const myReservationsLink = byId("myReservationsLink");
    const myReservationsList = byId("myReservationsList");
    const myReservationsMessage = byId("myReservationsMessage");

    const adminSection = byId("admin");
    const adminLink = byId("adminLink");
    const adminStats = byId("adminStats");
    const adminTabs = byId("adminTabs");
    const adminPanelOverview = byId("adminPanelOverview");
    const adminPanelReservations = byId("adminPanelReservations");
    const adminPanelFacilities = byId("adminPanelFacilities");
    const adminPanelUsers = byId("adminPanelUsers");
    const userMessage = byId("userMessage");
    const adminUsers = byId("adminUsers");
    const facultyForm = byId("facultyForm");
    const facultyName = byId("facultyName");
    const facultyEmail = byId("facultyEmail");
    const facultyPassword = byId("facultyPassword");
    const facultyButton = byId("facultyButton");
    const toggleLoginPassword = byId("toggleLoginPassword");
    const adminReservations = byId("adminReservations");
    const adminMessage = byId("adminMessage");
    const adminFacilities = byId("adminFacilities");
    const adminAnalytics = byId("adminAnalytics");
    const notificationBell = byId("notificationBell");
    const notifFab = byId("notifFab");
    const notifFabBell = byId("notifFabBell");
    const notifFabCount = byId("notifFabCount");
    const notifWedge = byId("notifWedge");
    const notifWedgeList = byId("notifWedgeList");
    const notificationCount = byId("notificationCount");
    const notificationsList = byId("notificationsList");

    const adminBreadcrumb = byId("adminBreadcrumb");
    const adminSearch = byId("adminSearch");
    const adminNotificationBell = byId("adminNotificationBell");
    const adminNotifCount = byId("adminNotifCount");
    const adminDateFilter = byId("adminDateFilter");
    const adminPanelDashboard = byId("adminPanelDashboard");
    const adminPanelCampusMap = byId("adminPanelCampusMap");
    const adminPanelReports = byId("adminPanelReports");
    const adminPanelSettings = byId("adminPanelSettings");
    const adminRecentReservations = byId("adminRecentReservations");
    const adminFacilityAvailability = byId("adminFacilityAvailability");
    const viewFullMap = byId("viewFullMap");
    const resSearch = byId("resSearch");
    const resStatusFilter = byId("resStatusFilter");
    const resDateFilter = byId("resDateFilter");
    const resApplyFilters = byId("resApplyFilters");
    const userSearch = byId("userSearch");
    const userRoleFilter = byId("userRoleFilter");
    const exportCsv = byId("exportCsv");
    const settingsForm = byId("settingsForm");
    const settingsMessage = byId("settingsMessage");
    const reportStats = byId("reportStats");
    const reportTable = byId("reportTable");

    const adminPanelCalendar = byId("adminPanelCalendar");
    const adminPanelMaintenance = byId("adminPanelMaintenance");
    const adminPanelAudit = byId("adminPanelAudit");
    const calPrev = byId("calPrev");
    const calNext = byId("calNext");
    const calMonthLabel = byId("calMonthLabel");
    const calStatusFilter = byId("calStatusFilter");
    const adminCalendar = byId("adminCalendar");
    const maintenanceForm = byId("maintenanceForm");
    const maintenanceFacility = byId("maintenanceFacility");
    const maintenancePriority = byId("maintenancePriority");
    const maintenanceDescription = byId("maintenanceDescription");
    const maintenanceStart = byId("maintenanceStart");
    const maintenanceEnd = byId("maintenanceEnd");
    const maintenanceStatus = byId("maintenanceStatus");
    const maintenanceButton = byId("maintenanceButton");
    const maintenanceMessage = byId("maintenanceMessage");
    const adminMaintenance = byId("adminMaintenance");
    const adminAudit = byId("adminAudit");

    const facilityForm = byId("facilityForm");
    const facilityName = byId("facilityName");
    const facilityType = byId("facilityType");
    const facilityDescription = byId("facilityDescription");
    const facilityLocation = byId("facilityLocation");
    const facilityCapacity = byId("facilityCapacity");
    const facilityBuilding = byId("facilityBuilding");
    const facilityRoomNumber = byId("facilityRoomNumber");
    const amenityTv = byId("amenityTv");
    const amenityComputer = byId("amenityComputer");
    const amenityAircon = byId("amenityAircon");
    const facilityButton = byId("facilityButton");
    const facilityMessage = byId("facilityMessage");

    const today = new Date();
    const localToday = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    reservationDate.min = localToday;

    // Shared helpers for the admin dashboard module (js/admin.js).
    window.CampusAdmin = {
        state: state,
        apiJson: apiJson,
        ensureCsrfToken: ensureCsrfToken,
        byId: byId,
        showMessage: showMessage,
        setBusy: setBusy,
        formatDateTime: formatDateTime,
        formatTime: formatTime,
        cell: cell,
        loadFacilities: loadFacilities,
        loadNotifications: loadNotifications,
        renderNotifWedge: renderNotifWedge,
        loadMaintenance: loadMaintenance,
        loadCalendar: loadCalendar,
        loadAuditLog: loadAuditLog,
        loadSettings: loadSettings,
        loadSettingsFromDb: loadSettingsFromDb,
        exportReservationsCsv: exportReservationsCsv,
        initAdminMap: initAdminMap,
        toggleTheme: toggleTheme
    };

    start();

    async function start() {
        bindEvents();
        await ensureCsrfToken();
        await loadSession();
        await loadFacilities();
        initFacilityPlan();
        applySettings();
        setActiveNav(window.location.hash || "#home");
        if (!window.location.hash) window.scrollTo(0, 0);
    }

    function bindEvents() {
        loginForm.addEventListener("submit", handleLogin);
        registerForm.addEventListener("submit", handleRegister);
        navLogoutButton.addEventListener("click", handleLogout);

        // Log Out buttons inside the dashboards (account card, admin sidebar).
        // The header already has its own Log Out button, so the page sections
        // do not get a second one.
        document.querySelectorAll("[data-logout]").forEach(function (button) {
            button.addEventListener("click", handleLogout);
        });

        if (navSignUpButton) {
            navSignUpButton.addEventListener("click", function () {
                openAuthModal("register");
            });
        }

        if (navLoginLink) {
            navLoginLink.addEventListener("click", function (event) {
                event.preventDefault();
                openAuthModal("login");
            });
        }

        if (heroReserveButton) {
            heroReserveButton.addEventListener("click", function (event) {
                if (!state.user) {
                    event.preventDefault();
                    state.pendingReservation = true;
                    openAuthModal("login");
                }
            });
        }

        if (accountCloseButton) {
            accountCloseButton.addEventListener("click", closeAuthModal);
        }

        if (accountModal) {
            accountModal.addEventListener("click", function (event) {
                if (event.target === accountModal) closeAuthModal();
            });
        }

        if (navToggle) {
            navToggle.addEventListener("click", function () {
                const open = siteNavbar.classList.toggle("nav-open");
                navToggle.setAttribute("aria-expanded", open ? "true" : "false");
            });
        }

        document.querySelectorAll(".navbar nav a").forEach(function (link) {
            link.addEventListener("click", function () {
                if (siteNavbar) siteNavbar.classList.remove("nav-open");
                if (navToggle) navToggle.setAttribute("aria-expanded", "false");
            });
        });

        document.addEventListener("click", function (event) {
            const link = event.target.closest && event.target.closest('a[href="#account"]');
            if (!link) return;
            event.preventDefault();
            openAuthModal("login");
        });

        window.addEventListener("hashchange", function () {
            setActiveNav(window.location.hash);
            if (siteNavbar) siteNavbar.classList.remove("nav-open");
            if (navToggle) navToggle.setAttribute("aria-expanded", "false");
            if (window.location.hash === "#account") {
                openAuthModal("login");
            }
            if (window.location.hash === "#my-calendar" && state.user) {
                loadUserCalendar();
            }
        });

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") closeAuthModal();
        });
        reservationForm.addEventListener("submit", handleReservation);
        if (facilityForm) {
            facilityForm.addEventListener("submit", handleFacilityCreate);
        }
        applyFilters.addEventListener("click", async function () {
            applyFilters.disabled = true;
            try { await loadFacilities(true); }
            finally { applyFilters.disabled = false; }
        });

        if (toggleLoginPassword) {
            toggleLoginPassword.addEventListener("click", function () {
                const input = byId("loginPassword");
                const isPassword = input.type === "password";
                input.type = isPassword ? "text" : "password";
                toggleLoginPassword.setAttribute(
                    "aria-label",
                    isPassword ? "Hide password" : "Show password"
                );
            });
        }

        // Generic password show/hide toggles for all other password fields
        [
            ["toggleRegisterPassword", "registerPassword"],
            ["toggleProfileCurrentPassword", "profileCurrentPassword"],
            ["toggleProfileNewPassword", "profileNewPassword"],
            ["toggleAdminProfileCurrentPassword", "adminProfileCurrentPassword"],
            ["toggleAdminProfileNewPassword", "adminProfileNewPassword"],
            ["toggleUserPassword", "userPassword"],
            ["toggleUserConfirmPassword", "userConfirmPassword"]
        ].forEach(function (pair) {
            const btn = byId(pair[0]);
            const input = byId(pair[1]);
            if (!btn || !input) return;
            btn.addEventListener("click", function () {
                const isPassword = input.type === "password";
                input.type = isPassword ? "text" : "password";
                btn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
            });
        });
        filterBuilding.addEventListener("change", function () {
            populateRoomDropdown(filterBuilding.value);
        });

        if (maintenanceForm) {
            maintenanceForm.addEventListener("submit", handleCreateMaintenance);
        }
        if (calPrev) calPrev.addEventListener("click", function () { calMonthOffset--; loadCalendar(); });
        if (calNext) calNext.addEventListener("click", function () { calMonthOffset++; loadCalendar(); });
        if (userCalPrev) userCalPrev.addEventListener("click", function () { userCalMonthOffset--; loadUserCalendar(); });
        if (userCalNext) userCalNext.addEventListener("click", function () { userCalMonthOffset++; loadUserCalendar(); });
        if (calStatusFilter) calStatusFilter.addEventListener("change", loadCalendar);
        if (exportCsv) {
            exportCsv.addEventListener("click", async function () {
                exportCsv.disabled = true;
                try { await exportReservationsCsv(); }
                finally { exportCsv.disabled = false; }
            });
        }
        if (settingsForm) {
            settingsForm.addEventListener("submit", handleSaveSettings);
        }
        notificationBell.addEventListener("click", function () {
            if (state.user && state.user.role === "ADMIN"
                    && window.CampusAdmin
                    && typeof window.CampusAdmin.toggleHeaderNotifications === "function") {
                window.CampusAdmin.toggleHeaderNotifications();
                return;
            }
            const target = byId("notifications") || byId("my-reservations");
            if (target) target.scrollIntoView({ behavior: "smooth" });
        });

        if (themeToggle) {
            themeToggle.addEventListener("click", toggleTheme);
        }
        if (notifFabBell) {
            notifFabBell.addEventListener("click", function (event) {
                event.stopPropagation();
                if (!notifWedge) return;
                const willShow = notifWedge.hidden;
                notifWedge.hidden = !willShow;
                if (willShow) {
                    loadNotifications();
                }
            });
        }
        document.addEventListener("click", function (event) {
            if (!notifWedge || notifWedge.hidden) return;
            if (notifFab && notifFab.contains(event.target)) return;
            notifWedge.hidden = true;
        });
        if (profileForm) {
            profileForm.addEventListener("submit", handleUpdateProfile);
        }
        if (profilePhotoChoose && profilePhotoInput) {
            profilePhotoChoose.addEventListener("click", function () { profilePhotoInput.click(); });
            profilePhotoInput.addEventListener("change", function () {
                handleProfilePhotoFile(profilePhotoInput, profilePhotoPreview, profilePhotoPlaceholder, profilePhotoMessage);
            });
        }
        if (profilePhotoRemove) {
            profilePhotoRemove.addEventListener("click", function () {
                removeProfilePhoto(profilePhotoPreview, profilePhotoPlaceholder, profilePhotoMessage);
            });
        }
        applyTheme(getSavedTheme());
    }

    /* ===== CSRF ===== */

    // Spring Security mirrors its CSRF token into a readable XSRF-TOKEN
    // cookie. Fetching it once keeps every later write request valid.
    async function ensureCsrfToken() {
        try {
            const response = await fetch("/api/auth/csrf", {
                credentials: "same-origin"
            });

            if (!response.ok) {
                return;
            }

            const payload = await response.json();
            state.csrfToken = payload.token;
            state.csrfHeader = payload.headerName || "X-XSRF-TOKEN";
        } catch (error) {
            console.error("CSRF token error:", error);
        }
    }

    /* ===== API HELPERS ===== */

    async function apiJson(path, options) {
        const settings = options || {};
        const headers = Object.assign({}, settings.headers);

        const method = (settings.method || "GET").toUpperCase();

        if (settings.body !== undefined) {
            headers["Content-Type"] = "application/json";
        }

        // Every mutating request needs the token, including body-less ones
        // such as cancel, approve and facility delete.
        if (method !== "GET" && method !== "HEAD" && state.csrfToken) {
            headers[state.csrfHeader] = state.csrfToken;
        }

        const response = await fetch(path, {
            method: method,
            credentials: "same-origin",
            headers: headers,
            body: settings.body,
            signal: settings.signal
        });

        const payload = await readJson(response);

        if (response.status === 401 && !settings.authenticationRequest && state.user) {
            await handleSessionExpired();
            throw new ApiError("Your session has ended. Please log in again.", 401);
        }

        if (!response.ok) {
            throw new ApiError(
                errorMessageFrom(payload, "The request could not be completed."),
                response.status
            );
        }

        return payload;
    }

    function ApiError(message, status) {
        this.message = message;
        this.status = status;
    }

    async function readJson(response) {
        try {
            return await response.json();
        } catch (error) {
            return {};
        }
    }

    // Turns {"field": "message"} or {"error": "message"} into one line.
    function errorMessageFrom(payload, fallback) {
        if (payload && typeof payload.error === "string") {
            return payload.error;
        }

        if (payload && typeof payload === "object") {
            const messages = Object.values(payload);

            if (messages.length > 0) {
                return messages.join(" ");
            }
        }

        return fallback;
    }

    /* ===== SESSION ===== */

    async function loadSession() {
        try {
            const user = await apiJson("/api/auth/me", {
                authenticationRequest: true
            });

            state.user = user;
        } catch (error) {
            state.user = null;
        }

        renderSession();
    }

    // A 401 can happen when the server session ends (for example after a
    // restart). Try to restore the session with the remember-me cookie before
    // logging the user out.
    async function handleSessionExpired() {
        try {
            const user = await apiJson("/api/auth/me", {
                authenticationRequest: true
            });
            if (user) {
                state.user = user;
                renderSession();
                return;
            }
        } catch (error) {
            // The session could not be restored; fall through to log out.
        }

        state.user = null;
        renderSession();
        showMessage(
            loginMessage,
            "Your session has expired. Please log in again.",
            false
        );
        openAuthModal("login");
    }

    function renderSession() {
        const user = state.user;
        const isAdmin = Boolean(user && user.role === "ADMIN");

        navLoginLink.hidden = Boolean(user);
        if (navSignUpButton) navSignUpButton.hidden = Boolean(user);
        if (user) closeAuthModal();
        navUserBox.hidden = !user;
        navUserName.textContent = user ? user.fullName : "";
        const navUserRole = byId("navUserRole");
        const navUserAvatar = byId("navUserAvatar");
        const roleLabels = {
            STUDENT: "Student",
            FACULTY: "Faculty",
            STAFF: "Staff",
            DEPARTMENT_COORDINATOR: "Department Coordinator",
            ADMIN: "Administrator"
        };
        if (navUserRole) {
            navUserRole.textContent = user ? (roleLabels[user.role] || user.role) : "";
        }
        if (navUserAvatar) {
            navUserAvatar.textContent = user && user.fullName
                ? user.fullName.trim().charAt(0).toUpperCase()
                : "U";
        }

        authPanels.hidden = Boolean(user);
        signedInCard.hidden = !user;

        if (user) {
            accountTitle.textContent = "Welcome back, " + user.fullName;
            accountDescription.textContent =
                "Your reservations are linked to this account.";
            signedInName.textContent = user.fullName;
            signedInEmail.textContent = user.email;
            signedInRole.textContent = user.role;

            if (profileName) profileName.value = user.fullName;
            if (profileEmail) profileEmail.value = user.email;
            if (profileCurrentPassword) profileCurrentPassword.value = "";
            if (profileNewPassword) profileNewPassword.value = "";
            loadProfilePhoto();
        } else {
            resetProfilePhotoPreview();
            accountTitle.textContent = "Log in to reserve a space";
            accountDescription.textContent =
                "Reservations are tied to your account, so sign in first.";
            signedInName.textContent = "";
            signedInEmail.textContent = "";
            signedInRole.textContent = "";
        }

        reservationForm.hidden = !user;
        bookingNote.hidden = Boolean(user);

        myReservationsSection.hidden = !user;
        myReservationsLink.hidden = !user;

        if (myCalendarSection) {
            myCalendarSection.hidden = !user || isAdmin;
        }
        if (myCalendarLink) {
            myCalendarLink.hidden = !user || isAdmin;
        }

        if (profileSection) {
            profileSection.hidden = !user;
        }

        // The facility list (the rooms) belongs to the signed-in dashboard,
        // so guests do not see it on the landing page.
        if (facilitiesSection) {
            facilitiesSection.hidden = !user;
        }
        if (facilitiesLink) {
            facilitiesLink.hidden = !user;
        }
        if (user && !isAdmin && myCalendarSection && !myCalendarSection.hidden) {
            loadUserCalendar();
        }
        if (profileLink) {
            profileLink.hidden = !user;
        }

        if (notificationsSection) {
            notificationsSection.hidden = !user;
        }

        notificationBell.hidden = !user;
        if (notifFab) notifFab.hidden = !user;

        adminSection.hidden = !isAdmin;
        adminLink.hidden = !isAdmin;

        document.body.classList.toggle("admin-mode", isAdmin);
        // Students, faculty and staff get their own dashboard view. The public
        // landing page (hero, overview, about, guide, contact, map) is hidden.
        const dashboardUser = Boolean(user && !isAdmin);
        document.body.classList.toggle("user-mode", dashboardUser);
        const logoLink = document.querySelector(".navbar .logo");
        if (logoLink) {
            logoLink.setAttribute("href", dashboardUser ? "#facilities" : "#home");
        }

        if (user && user.role !== "ADMIN") {
            loadMyReservations();
        }
        if (user) {
            loadNotifications();
        } else {
            myReservationsList.replaceChildren();
            if (adminReservations) adminReservations.replaceChildren();
            if (adminFacilities) adminFacilities.replaceChildren();
            if (adminStats) adminStats.replaceChildren();
            if (adminUsers) adminUsers.replaceChildren();
        }

        if (window.CampusAdmin && typeof window.CampusAdmin.onSessionChange === "function") {
            window.CampusAdmin.onSessionChange(isAdmin);
        }
    }

    function openAuthModal(mode) {
        if (!accountModal || state.user) return;
        const selected = mode === "register" ? "register" : "login";
        accountModal.dataset.mode = selected;
        accountModal.classList.add("open");
        accountModal.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");

        if (selected === "login") {
            showMessage(loginMessage, "", true);
            accountTitle.textContent = "Sign in to CampusReserve";
            accountDescription.textContent = "Sign in to reserve a campus space.";
            window.setTimeout(function () { if (loginEmail) loginEmail.focus(); }, 40);
        } else {
            showMessage(registerMessage, "", true);
            accountTitle.textContent = "Create your account";
            accountDescription.textContent = "Sign up with your school email to start reserving.";
            window.setTimeout(function () { if (registerName) registerName.focus(); }, 40);
        }
    }

    function closeAuthModal() {
        if (!accountModal) return;
        accountModal.classList.remove("open");
        accountModal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-open");
    }

    function setActiveNav(hash) {
        const target = (hash || "").replace("#", "");
        const map = {
            "": "home",
            "home": "home",
            "facilities": "facilities",
            "reservation-guide": "reservation-guide",
            "reservation": "reservation-guide",
            "about": "about",
            "contact": "contact"
        };
        const active = map[target] || "home";
        document.querySelectorAll(".navbar nav a[data-nav]").forEach(function (link) {
            link.classList.toggle("active-link", link.getAttribute("data-nav") === active);
        });
    }

    function continueToReservation() {
        if (!state.pendingReservation) return;
        state.pendingReservation = false;
        const target = byId("reservation");
        if (target) {
            window.location.hash = "#reservation";
            target.scrollIntoView({ behavior: "smooth" });
        }
    }

    async function handleLogin(event) {
        event.preventDefault();

        if (loginButton.disabled) {
            return;
        }

        const email = loginEmail.value.trim();
        const password = loginPassword.value;

        if (!email || !password) {
            showMessage(loginMessage, "Enter your email and password.", false);
            return;
        }

        setBusy(loginButton, true, "Logging in...", "Log in");
        showMessage(loginMessage, "", true);

        try {
            const user = await apiJson("/api/auth/login", {
                method: "POST",
                authenticationRequest: true,
                body: JSON.stringify({
                    email: email,
                    password: password,
                    rememberMe: Boolean(loginRememberMe && loginRememberMe.checked)
                })
            });

            state.user = user;
            loginForm.reset();
            await ensureCsrfToken();
            renderSession();
            closeAuthModal();
            showMessage(loginMessage, "", true);
            showMessage(
                formMessage,
                "Signed in as " + user.fullName + ". You can book a facility now.",
                true
            );
            continueToReservation();
        } catch (error) {
            state.user = null;
            renderSession();
            showMessage(loginMessage, error.message, false);
        } finally {
            setBusy(loginButton, false, "Logging in...", "Log in");
        }
    }

    async function handleRegister(event) {
        event.preventDefault();

        const fullName = registerName.value.trim();
        const email = registerEmail.value.trim();
        const password = registerPassword.value;

        if (!fullName || !email || !password) {
            showMessage(registerMessage, "Please complete all fields.", false);
            return;
        }

        if (password.length < 8) {
            showMessage(
                registerMessage,
                "Password must be at least 8 characters.",
                false
            );
            return;
        }

        setBusy(registerButton, true, "Creating...", "Create account");
        showMessage(registerMessage, "", true);

        try {
            await apiJson("/api/auth/register", {
                method: "POST",
                authenticationRequest: true,
                body: JSON.stringify({
                    fullName: fullName,
                    email: email,
                    password: password
                })
            });

            const user = await apiJson("/api/auth/login", {
                method: "POST",
                authenticationRequest: true,
                body: JSON.stringify({ email: email, password: password })
            });

            state.user = user;
            registerForm.reset();
            await ensureCsrfToken();
            renderSession();
            closeAuthModal();
            showMessage(registerMessage, "", true);
            showMessage(
                formMessage,
                "Welcome, " + user.fullName + "! Your account is ready.",
                true
            );
            continueToReservation();
        } catch (error) {
            showMessage(registerMessage, error.message, false);
        } finally {
            setBusy(registerButton, false, "Creating...", "Create account");
        }
    }

    async function handleLogout() {
        if (state.loggingOut) {
            return;
        }
        state.loggingOut = true;

        const buttons = Array.prototype.slice.call(
            document.querySelectorAll("[data-logout], #navLogoutButton")
        );
        buttons.forEach(function (button) {
            setBusy(button, true, "Logging out...", "Log Out");
        });

        // Never wait more than a few seconds for the server, so the button
        // cannot stay on "Logging out..." when the request hangs.
        const controller = typeof AbortController === "function" ? new AbortController() : null;
        const timer = window.setTimeout(function () {
            if (controller) controller.abort();
        }, 4000);

        try {
            await apiJson("/api/auth/logout", {
                method: "POST",
                signal: controller ? controller.signal : undefined
            });
        } catch (error) {
            // Even if the request failed the local state is cleared below.
            console.error("Logout error:", error);
        } finally {
            window.clearTimeout(timer);
            buttons.forEach(function (button) {
                setBusy(button, false, "Logging out...", "Log Out");
            });
        }

        state.user = null;
        state.loggingOut = false;
        try {
            await ensureCsrfToken();
        } catch (error) {
            console.error("CSRF token error after logout:", error);
        }
        renderSession();
        if (window.location.hash && window.location.hash !== "#home") {
            window.location.hash = "#home";
        }
        window.scrollTo(0, 0);
        openAuthModal("login");
        showMessage(loginMessage, "You have been logged out.", true);
    }

    async function handleUpdateProfile(event) {
        event.preventDefault();

        if (profileButton.disabled) {
            return;
        }

        setBusy(profileButton, true, "Saving...", "Save Profile");
        showMessage(profileMessage, "", true);

        try {
            const updated = await apiJson("/api/auth/profile", {
                method: "PUT",
                body: JSON.stringify({
                    fullName: profileName.value.trim(),
                    email: profileEmail.value.trim(),
                    currentPassword: profileCurrentPassword.value,
                    newPassword: profileNewPassword.value
                })
            });

            state.user = updated;
            renderSession();
            showMessage(profileMessage, "Profile updated.", true);
            profileCurrentPassword.value = "";
            profileNewPassword.value = "";
        } catch (error) {
            showMessage(profileMessage, error.message, false);
        } finally {
            // Always give the button back, also after a successful save.
            setBusy(profileButton, false, "Saving...", "Save Profile");
        }
    }

    async function loadProfilePhoto() {
        try {
            const res = await apiJson("/api/auth/profile/photo");
            const data = res && res.photoData ? res.photoData : "";
            if (data) {
                showProfilePhoto(data, profilePhotoPreview, profilePhotoPlaceholder);
            } else {
                resetProfilePhotoPreview(profilePhotoPreview, profilePhotoPlaceholder);
            }
        } catch (e) {
            resetProfilePhotoPreview(profilePhotoPreview, profilePhotoPlaceholder);
        }
    }

    function showProfilePhoto(dataUrl, preview, placeholder) {
        if (!preview) return;
        preview.src = dataUrl;
        preview.hidden = false;
        if (placeholder) placeholder.hidden = true;
    }

    function resetProfilePhotoPreview(preview, placeholder) {
        const pv = preview || profilePhotoPreview;
        const ph = placeholder || profilePhotoPlaceholder;
        if (pv) { pv.src = ""; pv.hidden = true; }
        if (ph) { ph.hidden = false; }
    }

    async function handleProfilePhotoFile(input, preview, placeholder, messageEl) {
        const file = input && input.files && input.files[0];
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            if (messageEl) showMessage(messageEl, "Photo must be 2 MB or smaller.", false);
            input.value = "";
            return;
        }
        const reader = new FileReader();
        reader.onload = async function () {
            const dataUrl = reader.result;
            showProfilePhoto(dataUrl, preview, placeholder);
            try {
                await apiJson("/api/auth/profile/photo", {
                    method: "PUT",
                    body: JSON.stringify({ photoData: dataUrl })
                });
                if (messageEl) showMessage(messageEl, "Photo updated.", true);
            } catch (error) {
                if (messageEl) showMessage(messageEl, error.message, false);
            }
        };
        reader.readAsDataURL(file);
    }

    async function removeProfilePhoto(preview, placeholder, messageEl) {
        try {
            await apiJson("/api/auth/profile/photo", {
                method: "DELETE"
            });
            resetProfilePhotoPreview(preview, placeholder);
            if (messageEl) showMessage(messageEl, "Photo removed.", true);
        } catch (error) {
            if (messageEl) showMessage(messageEl, error.message, false);
        }
    }

    /* ===== FACILITIES ===== */

    function renderLandingStats(facilities) {
        if (!landingStats) return;
        landingStats.replaceChildren();
        const available = facilities.filter(function (f) { return f.available; }).length;
        const cards = [
            { label: "Total Facilities", value: facilities.length },
            { label: "Available Facilities", value: available },
            { label: "Buildings", value: new Set(facilities.map(function (f) { return f.building; })).size },
            { label: "Total Capacity", value: facilities.reduce(function (sum, f) { return sum + (f.capacity || 0); }, 0) }
        ];
        cards.forEach(function (c) {
            const card = document.createElement("div");
            card.className = "stat-card";
            const value = document.createElement("div");
            value.className = "stat-value";
            value.textContent = c.value;
            const label = document.createElement("div");
            label.className = "stat-label";
            label.textContent = c.label;
            card.append(value, label);
            landingStats.appendChild(card);
        });
    }

    async function loadFacilities(filtered) {
        try {
            let path = "/api/facilities";
            if (filtered) {
                const params = new URLSearchParams();
                if (filterType.value.trim()) params.set("type", filterType.value.trim());
                if (filterLocation.value.trim()) params.set("location", filterLocation.value.trim());
                if (filterBuilding.value) params.set("building", filterBuilding.value);
                if (filterRoomNumber.value) params.set("roomNumber", filterRoomNumber.value);
                if (filterMinCapacity.value) params.set("minCapacity", filterMinCapacity.value);
                if (filterAvailable.checked) params.set("available", "true");
                const qs = params.toString();
                if (qs) path += "?" + qs;
            }
            const facilities = await apiJson(path);

            state.facilities = facilities;
            if (!filtered && landingStats) renderLandingStats(facilities);
            displayFacilities(facilities);
            populateFacilityDropdown(facilities);
            if (!filtered) populateBuildingAndRoomDropdowns();

            if (state.user && state.user.role === "ADMIN"
                    && window.CampusAdmin
                    && typeof window.CampusAdmin.refreshFacilityTable === "function") {
                window.CampusAdmin.refreshFacilityTable();
            }
        } catch (error) {
            console.error("Facility loading error:", error);

            facilityContainer.textContent =
                "Unable to load facilities. Please try again later.";

            facilitySelect.replaceChildren(
                new Option("Unable to load facilities", "")
            );
        }
    }

    function displayFacilities(items) {
        facilityContainer.replaceChildren();

        if (items.length === 0) {
            facilityContainer.textContent =
                "No facilities have been added yet.";
            return;
        }

        items.forEach(function (facility) {
            const card = document.createElement("article");
            card.className = "facility-card";

            const icon = document.createElement("div");
            icon.className = "facility-icon";
            icon.textContent = getFacilityIcon(facility.name);

            const title = document.createElement("h3");
            title.textContent = facility.name;

            const description = document.createElement("p");
            description.textContent =
                facility.description || "No description available.";

            const location = document.createElement("p");
            location.textContent =
                "Location: " + (facility.location || "Not specified");

            const capacity = document.createElement("p");
            capacity.textContent =
                "Capacity: " + facility.capacity + " people";

            const availability = document.createElement("p");
            availability.textContent = facility.available
                ? "Available for requests"
                : "Currently unavailable";

            const availButton = document.createElement("button");
            availButton.type = "button";
            availButton.className = "btn btn-small btn-ghost";
            availButton.textContent = "View availability";
            availButton.addEventListener("click", async function () {
                availButton.disabled = true;
                try {
                    const data = await apiJson(
                        "/api/facilities/" + facility.id + "/availability"
                    );
                    const count = (data.bookedSlots || []).length;
                    alert(facility.name + " on " + data.date +
                        ": " + count + " booked slot(s).");
                } catch (error) {
                    alert(error.message);
                } finally {
                    availButton.disabled = false;
                }
            });

            const reserveLink = document.createElement("a");
            reserveLink.href = state.user ? "#reservation" : "#account";
            reserveLink.textContent = state.user
                ? "Reserve this facility →"
                : "Log in to reserve →";

            reserveLink.addEventListener("click", function (event) {
                facilitySelect.value = String(facility.id);
                if (!state.user) {
                    event.preventDefault();
                    event.stopPropagation();
                    state.pendingReservation = true;
                    openAuthModal("login");
                }
            });

            card.append(
                icon,
                title,
                description,
                location,
                capacity,
                availability,
                availButton,
                reserveLink
            );

            facilityContainer.appendChild(card);
        });
    }
    function populateFacilityDropdown(items) {
        facilitySelect.replaceChildren(
            new Option("Choose a facility", "")
        );

        items.forEach(function (facility) {
            const option = new Option(
                facility.name,
                String(facility.id)
            );

            if (!facility.available) {
                option.disabled = true;
                option.textContent += " (Unavailable)";
            }

            facilitySelect.appendChild(option);
        });
    }
    const buildingRooms = {
        "MCGAA": [],
        "ABC": ["108","109","110","111","112"],
        "ABb": ["104","105","106","107"],
        "ABa": ["101","102","103"],
        "ABd": ["113","114","115","116","117","118","119","120","121","122"],
        "CB": ["101","102","103","104","105","201","202","203","204","205","301","302","303","304","305","401","402","403","404","405"],
        "MRI": ["101","102","103","104","105","106","107","201","202","203","204","205","206","207","208","209","210","211","212","301","302","303","304","305","306","307","308","309","310","311","312","313","314","315","316","317"]
    };
    const buildingList = ["MCGAA","ABC","ABb","ABa","ABd","CB","MRI"];

    if (facilityBuilding) {
        populateBuildingDropdownForFacility();
        facilityBuilding.addEventListener("change", function () {
            populateRoomDropdownForFacility(facilityBuilding.value);
        });
    }

    function populateBuildingDropdown() {
        filterBuilding.replaceChildren(new Option("All buildings", ""));
        buildingList.forEach(function (b) {
            filterBuilding.appendChild(new Option(b, b));
        });
    }

    function populateRoomDropdown(building) {
        const rooms = building && buildingRooms[building]
            ? buildingRooms[building]
            : [...new Set(Object.values(buildingRooms).flat())].sort(function (a, b) { return a.localeCompare(b, undefined, {numeric: true}); });
        filterRoomNumber.replaceChildren(new Option("All rooms", ""));
        rooms.forEach(function (r) {
            filterRoomNumber.appendChild(new Option(r, r));
        });
    }

    function populateBuildingAndRoomDropdowns() {
        populateBuildingDropdown();
        populateRoomDropdown("");
    }

    function populateBuildingDropdownForFacility() {
        if (!facilityBuilding) return;
        facilityBuilding.replaceChildren(new Option("Select building", ""));
        buildingList.forEach(function (b) {
            facilityBuilding.appendChild(new Option(b, b));
        });
    }

    function populateRoomDropdownForFacility(building) {
        if (!facilityRoomNumber) return;
        const rooms = building && buildingRooms[building]
            ? buildingRooms[building]
            : [];
        facilityRoomNumber.replaceChildren(new Option("Select room", ""));
        rooms.forEach(function (r) {
            facilityRoomNumber.appendChild(new Option(r, r));
        });
    }
    function initFacilityPlan() {
        const plan = document.querySelector(".facility-plan");
        if (!plan) return;
        plan.querySelectorAll(".building").forEach(function (g) {
            g.style.cursor = "pointer";
            g.addEventListener("click", function () {
                const building = g.getAttribute("data-building");
                if (filterBuilding) {
                    filterBuilding.value = building;
                    populateRoomDropdown(building);
                }
                loadFacilities(true);
                const facilitiesSection = byId("facilities");
                if (facilitiesSection) facilitiesSection.scrollIntoView({ behavior: "smooth" });
            });
        });
    }

    function getFacilityIcon(name) {
        const facilityName = (name || "").toLowerCase();

        if (facilityName.includes("computer") ||
            facilityName.includes("laboratory")) {
            return "💻";
        }

        if (facilityName.includes("gym") ||
            facilityName.includes("sport")) {
            return "🏀";
        }

        if (facilityName.includes("conference") ||
            facilityName.includes("meeting")) {
            return "🤝";
        }

        if (facilityName.includes("audio") ||
            facilityName.includes("visual")) {
            return "🎥";
        }

        if (facilityName.includes("classroom")) {
            return "🏫";
        }

        return "🏢";
    }

    /* ===== BOOKING ===== */

    async function handleReservation(event) {
        event.preventDefault();

        if (!state.user) {
            showMessage(
                formMessage,
                "Please log in before making a reservation.",
                false
            );
            return;
        }

        const selectedFacility = state.facilities.find(function (item) {
            return String(item.id) === facilitySelect.value;
        });

        const selectedDate = reservationDate.value;
        const startValue = byId("startTime").value;
        const endValue = byId("endTime").value;
        const purpose = byId("purpose").value.trim();
        const attendees = Number(byId("attendees").value || 1);

        if (!selectedFacility || !selectedDate || !startValue || !endValue ||
            !purpose) {
            showMessage(formMessage, "Please complete all fields.", false);
            return;
        }

        if (!Number.isFinite(attendees) || attendees < 1 || attendees > 60) {
            showMessage(
                formMessage,
                "Attendees must be between 1 and 60.",
                false
            );
            return;
        }

        if (!selectedFacility.available) {
            showMessage(
                formMessage,
                "This facility is currently unavailable.",
                false
            );
            return;
        }

        if (selectedDate < localToday) {
            showMessage(
                formMessage,
                "Please select today or a future date.",
                false
            );
            return;
        }

        if (endValue <= startValue) {
            showMessage(
                formMessage,
                "The end time must be after the start time.",
                false
            );
            return;
        }

        const startTime = selectedDate + "T" + startValue + ":00";
        const endTime = selectedDate + "T" + endValue + ":00";

        setBusy(submitButton, true, "Sending...", "Submit Reservation");
        showMessage(formMessage, "Sending your request...", true);

        try {
            const reservation = await apiJson("/api/reservations", {
                method: "POST",
                body: JSON.stringify({
                    facilityId: selectedFacility.id,
                    startTime: startTime,
                    endTime: endTime,
                    purpose: purpose,
                    attendees: attendees
                })
            });

            reservationForm.reset();
            reservationDate.min = localToday;

            showMessage(
                formMessage,
                "Request #" + reservation.id + " for " +
                reservation.facilityName + " is " + reservation.status +
                " and waiting for an administrator to review it.",
                true
            );

            loadMyReservations();
            loadNotifications();

            if (state.user.role === "ADMIN") {
                loadAdminReservations();
            }
        } catch (error) {
            showMessage(formMessage, error.message, false);
        } finally {
            setBusy(submitButton, false, "Sending...", "Submit Reservation");
        }
    }

    /* ===== MY RESERVATIONS ===== */

    async function loadUserCalendar() {
        if (!userCalendar || !state.user) {
            return;
        }
        userCalendar.replaceChildren();
        const now = new Date();
        const view = new Date(now.getFullYear(), now.getMonth() + userCalMonthOffset, 1);
        if (userCalMonthLabel) userCalMonthLabel.textContent = view.toLocaleDateString(undefined, { month: "long", year: "numeric" });
        const startOfMonth = new Date(view.getFullYear(), view.getMonth(), 1);
        const endOfMonth = new Date(view.getFullYear(), view.getMonth() + 1, 0);
        let reservations = [];
        try {
            reservations = await apiJson("/api/reservations/mine");
        } catch (e) {
            userCalendar.textContent = "Unable to load reservations.";
            return;
        }
        const table = document.createElement("table");
        table.className = "admin-table";
        const head = document.createElement("thead");
        head.innerHTML = "<tr><th>Sun</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th></tr>";
        table.appendChild(head);
        const body = document.createElement("tbody");
        let row = document.createElement("tr");
        const firstDay = startOfMonth.getDay();
        for (let i = 0; i < firstDay; i++) {
            row.appendChild(document.createElement("td"));
        }
        for (let day = 1; day <= endOfMonth.getDate(); day++) {
            if (row.children.length === 7) {
                body.appendChild(row);
                row = document.createElement("tr");
            }
            const cellTd = document.createElement("td");
            const dateStr = view.getFullYear() + "-" + String(view.getMonth() + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
            const dayRes = reservations.filter(function (r) { return (r.startTime || "").startsWith(dateStr); });
            const label = document.createElement("div");
            label.textContent = day;
            label.style.fontWeight = "bold";
            cellTd.appendChild(label);
            dayRes.forEach(function (r) {
                const badge = document.createElement("div");
                badge.className = "status-badge status-" + String(r.status).toLowerCase();
                badge.textContent = (r.facilityName || "") + " " + formatTime(r.startTime);
                badge.style.fontSize = "0.7rem";
                badge.style.marginTop = "2px";
                badge.style.cursor = "pointer";
                badge.addEventListener("click", function () {
                    alert("Reservation #" + r.id + "\n" + (r.facilityName || "") + "\n" + formatDateTime(r.startTime) + " - " + formatTime(r.endTime) + "\nStatus: " + r.status);
                });
                cellTd.appendChild(badge);
            });
            row.appendChild(cellTd);
        }
        while (row.children.length < 7) row.appendChild(document.createElement("td"));
        body.appendChild(row);
        table.appendChild(body);
        userCalendar.appendChild(table);
    }

    async function loadMyReservations() {
        if (!state.user) {
            return;
        }

        try {
            const reservations = await apiJson("/api/reservations/mine");
            renderMyReservations(reservations);
            showMessage(myReservationsMessage, "", true);
        } catch (error) {
            myReservationsList.replaceChildren();
            showMessage(myReservationsMessage, error.message, false);
        }
    }


    function renderMyReservations(reservations) {
        myReservationsList.replaceChildren();

    if (reservations.length === 0) {
        const empty = document.createElement("p");
        empty.className = "muted";
        empty.textContent = "You have no reservations yet.";
        myReservationsList.appendChild(empty);
        return;
    }

    reservations.forEach(function (reservation) {
        const item = document.createElement("article");
        item.className = "reservation-item";

        const heading = document.createElement("h3");
        heading.textContent = reservation.facilityName;

        const when = document.createElement("p");
        when.textContent =
            formatDateTime(reservation.startTime) + " – " +
            formatTime(reservation.endTime);

        const purpose = document.createElement("p");
        purpose.className = "muted";
        purpose.textContent = reservation.purpose;

        const status = document.createElement("span");
        status.className = "status-badge status-" +
            reservation.status.toLowerCase();
        status.textContent = reservation.status;

        item.append(heading, when, purpose, status);

        // Display the admin's rejection reason.
        if (reservation.status === "REJECTED") {
            const rejectionReason = document.createElement("p");
            rejectionReason.className = "muted";
            rejectionReason.textContent = reservation.decisionReason
                ? "Rejection reason: " + reservation.decisionReason
                : "Rejection reason: Not provided.";

            item.appendChild(rejectionReason);
        }

        if (reservation.status === "APPROVED") {
            const checkinButton = document.createElement("button");
            checkinButton.type = "button";
            checkinButton.className = "btn btn-small";
            checkinButton.textContent = "Check in";
            checkinButton.addEventListener("click", async function () {
                setBusy(checkinButton, true, "Checking in...", "Check in");
                try {
                    await apiJson("/api/reservations/" + reservation.id + "/checkin", {
                        method: "POST"
                    });
                    showMessage(myReservationsMessage, "Checked in.", true);
                    loadNotifications();
                    await loadMyReservations();
                } catch (error) {
                    showMessage(myReservationsMessage, error.message, false);
                    setBusy(checkinButton, false, "Checking in...", "Check in");
                }
            });
            item.appendChild(checkinButton);
        }

        const cancellable = (reservation.status === "PENDING" ||
            reservation.status === "APPROVED");

        if (cancellable) {
            const cancelButton = document.createElement("button");
            cancelButton.type = "button";
            cancelButton.className = "btn btn-small btn-danger";
            cancelButton.textContent = "Cancel";
            cancelButton.addEventListener("click", function () {
                cancelReservation(reservation.id, cancelButton);
            });

            item.appendChild(cancelButton);
        }

        myReservationsList.appendChild(item);
    });
}

    async function cancelReservation(id, button) {
        if (!window.confirm("Cancel this reservation?")) {
            return;
        }

        setBusy(button, true, "Cancelling...", "Cancel");

        try {
            await apiJson("/api/reservations/" + id + "/cancel", {
                method: "POST"
            });

            showMessage(
                myReservationsMessage,
                "Reservation #" + id + " was cancelled.",
                true
            );
            await loadMyReservations();
            await loadFacilities();
            loadNotifications();

            if (state.user && state.user.role === "ADMIN") {
                loadAdminReservations();
            }
        } catch (error) {
            showMessage(myReservationsMessage, error.message, false);
            setBusy(button, false, "Cancelling...", "Cancel");
        }
    }

    /* ===== NOTIFICATIONS ===== */

    async function loadNotifications() {
        if (!state.user) {
            return;
        }

        try {
            const list = await apiJson("/api/notifications");
            const count = await apiJson("/api/notifications/unread-count");
            notificationCount.textContent = count.count || 0;
            if (notifFabCount) notifFabCount.textContent = count.count || 0;
            renderNotifications(list);
            renderNotifWedge(list);
        } catch (error) {
            notificationsList.replaceChildren();
        }
    }

    function renderNotifications(list) {
        notificationsList.replaceChildren();

        if (!list || list.length === 0) {
            const empty = document.createElement("p");
            empty.className = "muted";
            empty.textContent = "No notifications yet.";
            notificationsList.appendChild(empty);
            return;
        }

        list.forEach(function (n) {
            const item = document.createElement("article");
            item.className = "reservation-item";

            const msg = document.createElement("p");
            msg.textContent = n.message;
            const meta = document.createElement("p");
            meta.className = "muted";
            meta.textContent = n.type + " · " + formatDateTime(n.createdAt);

            item.append(msg, meta);

            if (!n.read) {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "btn btn-small";
                btn.textContent = "Mark read";
                btn.addEventListener("click", async function () {
                    setBusy(btn, true, "Marking...", "Mark read");
                    try {
                        await apiJson("/api/notifications/" + n.id + "/read", {
                            method: "POST"
                        });
                        await loadNotifications();
                    } catch (error) {
                        showMessage(myReservationsMessage, error.message, false);
                        setBusy(btn, false, "Marking...", "Mark read");
                    }
                });
                item.appendChild(btn);
            }

            notificationsList.appendChild(item);
        });
    }

    function renderNotifWedge(list) {
        const containers = [notifWedgeList, byId("headerNotifList")].filter(Boolean);
        containers.forEach(function (container) {
            container.replaceChildren();
            if (!list || list.length === 0) {
                const empty = document.createElement("p");
                empty.className = "muted";
                empty.textContent = "No notifications yet.";
                container.appendChild(empty);
                return;
            }
            list.forEach(function (n) {
                const item = document.createElement("article");
                item.className = "reservation-item";
                const msg = document.createElement("p");
                msg.textContent = n.message;
                const meta = document.createElement("p");
                meta.className = "muted";
                meta.textContent = n.type + " · " + formatDateTime(n.createdAt);
                item.append(msg, meta);
                if (!n.read) {
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "btn btn-small";
                    btn.textContent = "Mark read";
                    btn.addEventListener("click", async function () {
                        setBusy(btn, true, "Marking...", "Mark read");
                        try {
                            await apiJson("/api/notifications/" + n.id + "/read", { method: "POST" });
                            await loadNotifications();
                        } catch (error) {
                            setBusy(btn, false, "Marking...", "Mark read");
                        }
                    });
                    item.appendChild(btn);
                }
                container.appendChild(item);
            });
        });
    }

    /* ===== ADMIN ===== */

    async function loadAnalytics() {
        try {
            const data = await apiJson("/api/admin/analytics");
            adminAnalytics.replaceChildren();
            const pre = document.createElement("pre");
            pre.textContent = JSON.stringify(data, null, 2);
            adminAnalytics.appendChild(pre);
        } catch (error) {
            adminAnalytics.replaceChildren();
        }
    }

    async function loadAdminStats() {
        adminStats.replaceChildren();
        try {
            const facilities = await apiJson("/api/facilities");
            const reservations = await apiJson("/api/reservations");
            const users = await apiJson("/api/users");
            const pending = reservations.filter(function (r) { return r.status === "PENDING"; }).length;
            const approved = reservations.filter(function (r) { return r.status === "APPROVED" || r.status === "CHECKED_IN" || r.status === "COMPLETED"; }).length;
            const rejected = reservations.filter(function (r) { return r.status === "REJECTED"; }).length;
            const cancelled = reservations.filter(function (r) { return r.status === "CANCELLED"; }).length;
            const availableRooms = facilities.filter(function (f) { return f.available; }).length;
            const occupiedRooms = facilities.filter(function (f) { return !f.available; }).length;
            const cards = [
                { label: "Total Reservations", value: reservations.length },
                { label: "Pending", value: pending },
                { label: "Approved", value: approved },
                { label: "Rejected", value: rejected },
                { label: "Cancelled", value: cancelled },
                { label: "Total Users", value: users.length },
                { label: "Total Rooms", value: facilities.length },
                { label: "Available Rooms", value: availableRooms },
                { label: "Occupied/Unavailable", value: occupiedRooms }
            ];
            cards.forEach(function (c) {
                const card = document.createElement("div");
                card.className = "stat-card";
                const value = document.createElement("div");
                value.className = "stat-value";
                value.textContent = c.value;
                const label = document.createElement("div");
                label.className = "stat-label";
                label.textContent = c.label;
                card.append(value, label);
                adminStats.appendChild(card);
            });
        } catch (error) {
            // ignore
        }
    }

    async function loadAdminUsers() {
        adminUsers.replaceChildren();
        try {
            let users = await apiJson("/api/users");
            if (userSearch && userSearch.value.trim()) {
                const q = userSearch.value.trim().toLowerCase();
                users = users.filter(function (u) {
                    return (u.fullName || "").toLowerCase().includes(q) ||
                        (u.email || "").toLowerCase().includes(q);
                });
            }
            if (userRoleFilter && userRoleFilter.value) {
                users = users.filter(function (u) { return u.role === userRoleFilter.value; });
            }
            if (users.length === 0) {
                const empty = document.createElement("p");
                empty.className = "muted";
                empty.textContent = "No users.";
                adminUsers.appendChild(empty);
                return;
            }
            const table = document.createElement("table");
            table.className = "admin-table";
            const head = document.createElement("thead");
            const headRow = document.createElement("tr");
            ["Name", "Email", "Role", "Active", "Actions"].forEach(function (label) {
                const th = document.createElement("th");
                th.textContent = label;
                headRow.appendChild(th);
            });
            head.appendChild(headRow);
            table.appendChild(head);
            const body = document.createElement("tbody");
            users.forEach(function (u) {
                const row = document.createElement("tr");
                row.appendChild(cell(u.fullName));
                row.appendChild(cell(u.email));
                const roleCell = document.createElement("td");
                const select = document.createElement("select");
                ["STUDENT", "FACULTY", "STAFF", "DEPARTMENT_COORDINATOR", "ADMIN"].forEach(function (r) {
                    const opt = document.createElement("option");
                    opt.value = r;
                    opt.textContent = r;
                    if (u.role === r) opt.selected = true;
                    select.appendChild(opt);
                });
                select.addEventListener("change", async function () {
                    select.disabled = true;
                    try {
                        await apiJson("/api/users/" + u.id + "/role", {
                            method: "PUT",
                            body: JSON.stringify({ role: select.value })
                        });
                        showMessage(userMessage, "Role updated.", true);
                    } catch (error) {
                        showMessage(userMessage, error.message, false);
                    } finally {
                        select.disabled = false;
                    }
                });
                roleCell.appendChild(select);
                row.appendChild(roleCell);

                const activeCell = document.createElement("td");
                const activeToggle = document.createElement("button");
                activeToggle.type = "button";
                activeToggle.className = "btn btn-small btn-ghost";
                activeToggle.textContent = u.active === false ? "Activate" : "Deactivate";
                activeToggle.addEventListener("click", async function () {
                    // Remember the real label; it is replaced while saving.
                    const idleLabel = activeToggle.textContent;
                    setBusy(activeToggle, true, "Saving...", idleLabel);
                    try {
                        await apiJson("/api/users/" + u.id + "/active", {
                            method: "PUT",
                            body: JSON.stringify({ active: u.active === false })
                        });
                        showMessage(userMessage, "User status updated.", true);
                        await loadAdminUsers();
                    } catch (error) {
                        showMessage(userMessage, error.message, false);
                        setBusy(activeToggle, false, "Saving...", idleLabel);
                    }
                });
                activeCell.appendChild(activeToggle);
                row.appendChild(activeCell);

                const actions = document.createElement("td");
                const historyBtn = document.createElement("button");
                historyBtn.type = "button";
                historyBtn.className = "btn btn-small btn-ghost";
                historyBtn.textContent = "History";
                historyBtn.addEventListener("click", async function () {
                    try {
                        const list = await apiJson("/api/reservations/user/" + u.id);
                        alert((u.fullName || u.email) + " has " + list.length + " reservation(s).");
                    } catch (error) {
                        showMessage(userMessage, error.message, false);
                    }
                });
                actions.appendChild(historyBtn);
                const del = document.createElement("button");
                del.type = "button";
                del.className = "btn btn-small btn-danger";
                del.textContent = "Delete";
                del.addEventListener("click", async function () {
                    if (!confirm("Delete " + u.email + "?")) return;
                    setBusy(del, true, "Deleting...", "Delete");
                    try {
                        await apiJson("/api/users/" + u.id, { method: "DELETE" });
                        showMessage(userMessage, "User deleted.", true);
                        await loadAdminUsers();
                        await loadAdminStats();
                    } catch (error) {
                        showMessage(userMessage, error.message, false);
                        setBusy(del, false, "Deleting...", "Delete");
                    }
                });
                actions.appendChild(del);
                row.appendChild(actions);
                body.appendChild(row);
            });
            table.appendChild(body);
            adminUsers.appendChild(table);
        } catch (error) {
            showMessage(userMessage, error.message, false);
        }
    }

    async function handleCreateFaculty(event) {
        event.preventDefault();
        setBusy(facultyButton, true, "Creating...", "Create Faculty Account");
        try {
            await apiJson("/api/users/faculty", {
                method: "POST",
                body: JSON.stringify({
                    fullName: facultyName.value.trim(),
                    email: facultyEmail.value.trim(),
                    password: facultyPassword.value
                })
            });
            showMessage(userMessage, "Faculty account created.", true);
            facultyForm.reset();
            await loadAdminUsers();
            await loadAdminStats();
        } catch (error) {
            showMessage(userMessage, error.message, false);
        } finally {
            setBusy(facultyButton, false, "Creating...", "Create Faculty Account");
        }
    }

    async function loadMaintenance() {
        if (!adminMaintenance) return;
        if (maintenanceFacility) {
            try {
                const facilities = await apiJson("/api/facilities");
                maintenanceFacility.replaceChildren(new Option("Select facility", ""));
                facilities.forEach(function (f) {
                    maintenanceFacility.appendChild(new Option(f.name, f.id));
                });
            } catch (e) { /* ignore */ }
        }
        adminMaintenance.replaceChildren();
        try {
            const list = await apiJson("/api/admin/maintenance");
            if (!list || list.length === 0) {
                adminMaintenance.textContent = "No maintenance records.";
                return;
            }
            const table = document.createElement("table");
            table.className = "admin-table";
            const head = document.createElement("thead");
            head.innerHTML = "<tr><th>Facility</th><th>Description</th><th>Priority</th><th>Status</th><th>Start</th><th>End</th><th>Actions</th></tr>";
            table.appendChild(head);
            const body = document.createElement("tbody");
            list.forEach(function (m) {
                const row = document.createElement("tr");
                row.appendChild(cell(m.facility ? m.facility.name : ""));
                row.appendChild(cell(m.description));
                row.appendChild(cell(m.priority));
                row.appendChild(cell(m.status));
                row.appendChild(cell(formatDateTime(m.startDate)));
                row.appendChild(cell(formatDateTime(m.endDate)));
                const actions = document.createElement("td");
                const statusSelect = document.createElement("select");
                ["REPORTED", "SCHEDULED", "IN_PROGRESS", "COMPLETED"].forEach(function (s) {
                    const opt = document.createElement("option");
                    opt.value = s;
                    opt.textContent = s;
                    if (m.status === s) opt.selected = true;
                    statusSelect.appendChild(opt);
                });
                statusSelect.addEventListener("change", async function () {
                    statusSelect.disabled = true;
                    try {
                        await apiJson("/api/admin/maintenance/" + m.id + "/status", {
                            method: "PUT",
                            body: JSON.stringify({ status: statusSelect.value })
                        });
                        showMessage(maintenanceMessage, "Status updated.", true);
                        await loadMaintenance();
                    } catch (error) {
                        showMessage(maintenanceMessage, error.message, false);
                        statusSelect.disabled = false;
                    }
                });
                const del = document.createElement("button");
                del.type = "button";
                del.className = "btn btn-small btn-danger";
                del.textContent = "Delete";
                del.addEventListener("click", async function () {
                    if (!confirm("Delete maintenance record?")) return;
                    setBusy(del, true, "Deleting...", "Delete");
                    try {
                        await apiJson("/api/admin/maintenance/" + m.id, { method: "DELETE" });
                        await loadMaintenance();
                    } catch (error) {
                        showMessage(maintenanceMessage, error.message, false);
                        setBusy(del, false, "Deleting...", "Delete");
                    }
                });
                actions.append(statusSelect, del);
                row.appendChild(actions);
                body.appendChild(row);
            });
            table.appendChild(body);
            adminMaintenance.appendChild(table);
        } catch (error) {
            adminMaintenance.textContent = "Unable to load maintenance.";
        }
    }

    async function handleCreateMaintenance(event) {
        event.preventDefault();
        setBusy(maintenanceButton, true, "Creating...", "Create Maintenance");
        showMessage(maintenanceMessage, "", true);
        try {
            await apiJson("/api/admin/maintenance", {
                method: "POST",
                body: JSON.stringify({
                    facilityId: Number(maintenanceFacility.value),
                    description: maintenanceDescription.value.trim(),
                    priority: maintenancePriority.value,
                    startDate: maintenanceStart.value,
                    endDate: maintenanceEnd.value,
                    status: maintenanceStatus.value
                })
            });
            maintenanceForm.reset();
            showMessage(maintenanceMessage, "Maintenance record created.", true);
            await loadMaintenance();
            await loadFacilities();
        } catch (error) {
            showMessage(maintenanceMessage, error.message, false);
        } finally {
            setBusy(maintenanceButton, false, "Creating...", "Create Maintenance");
        }
    }

    async function loadAuditLog() {
        if (!adminAudit) return;
        adminAudit.replaceChildren();
        try {
            const list = await apiJson("/api/admin/audit");
            if (!list || list.length === 0) {
                adminAudit.textContent = "No audit entries.";
                return;
            }
            const table = document.createElement("table");
            table.className = "admin-table";
            const head = document.createElement("thead");
            head.innerHTML = "<tr><th>Time</th><th>Admin</th><th>Action</th><th>Entity</th><th>Details</th></tr>";
            table.appendChild(head);
            const body = document.createElement("tbody");
            list.forEach(function (a) {
                const row = document.createElement("tr");
                row.appendChild(cell(formatDateTime(a.createdAt)));
                row.appendChild(cell(a.admin ? a.admin.fullName : ""));
                row.appendChild(cell(a.action));
                row.appendChild(cell(a.entityType + (a.entityId ? " #" + a.entityId : "")));
                row.appendChild(cell(a.details || ""));
                body.appendChild(row);
            });
            table.appendChild(body);
            adminAudit.appendChild(table);
        } catch (error) {
            adminAudit.textContent = "Unable to load audit log.";
        }
    }

    async function loadCalendar() {
        if (!adminCalendar) return;
        adminCalendar.replaceChildren();
        const now = new Date();
        const view = new Date(now.getFullYear(), now.getMonth() + calMonthOffset, 1);
        if (calMonthLabel) calMonthLabel.textContent = view.toLocaleDateString(undefined, { month: "long", year: "numeric" });
        const startOfMonth = new Date(view.getFullYear(), view.getMonth(), 1);
        const endOfMonth = new Date(view.getFullYear(), view.getMonth() + 1, 0);
        let reservations = [];
        try {
            reservations = await apiJson("/api/reservations");
        } catch (e) {
            adminCalendar.textContent = "Unable to load reservations.";
            return;
        }
        if (calStatusFilter && calStatusFilter.value) {
            reservations = reservations.filter(function (r) { return r.status === calStatusFilter.value; });
        }
        const table = document.createElement("table");
        table.className = "admin-table";
        const head = document.createElement("thead");
        head.innerHTML = "<tr><th>Sun</th><th>Mon</th><th>Tue</th><th>Wed</th><th>Thu</th><th>Fri</th><th>Sat</th></tr>";
        table.appendChild(head);
        const body = document.createElement("tbody");
        let row = document.createElement("tr");
        const firstDay = startOfMonth.getDay();
        for (let i = 0; i < firstDay; i++) {
            row.appendChild(document.createElement("td"));
        }
        for (let day = 1; day <= endOfMonth.getDate(); day++) {
            if (row.children.length === 7) {
                body.appendChild(row);
                row = document.createElement("tr");
            }
            const cellTd = document.createElement("td");
            const dateStr = view.getFullYear() + "-" + String(view.getMonth() + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
            const dayRes = reservations.filter(function (r) { return (r.startTime || "").startsWith(dateStr); });
            const label = document.createElement("div");
            label.textContent = day;
            label.style.fontWeight = "bold";
            cellTd.appendChild(label);
            dayRes.forEach(function (r) {
                const badge = document.createElement("div");
                badge.className = "status-badge status-" + String(r.status).toLowerCase();
                badge.textContent = (r.facilityName || "") + " " + formatTime(r.startTime);
                badge.style.fontSize = "0.7rem";
                badge.style.marginTop = "2px";
                badge.style.cursor = "pointer";
                badge.addEventListener("click", function () {
                    alert("Reservation #" + r.id + "\n" + r.userName + "\n" + r.facilityName + "\n" + formatDateTime(r.startTime) + " - " + formatTime(r.endTime) + "\nStatus: " + r.status);
                });
                cellTd.appendChild(badge);
            });
            row.appendChild(cellTd);
        }
        while (row.children.length < 7) row.appendChild(document.createElement("td"));
        body.appendChild(row);
        table.appendChild(body);
        adminCalendar.appendChild(table);
    }

    async function loadAdminReservations() {
        try {
            const reservations = await apiJson("/api/reservations");
            renderAdminReservations(reservations);
        } catch (error) {
            adminReservations.replaceChildren();
            showMessage(adminMessage, error.message, false);
        }
    }

    function renderAdminReservations(reservations) {
        adminReservations.replaceChildren();

        if (!reservations || reservations.length === 0) {
            const empty = document.createElement("p");
            empty.className = "muted";
            empty.textContent = "There are no reservation requests yet.";
            adminReservations.appendChild(empty);
            return;
        }

        const table = document.createElement("table");
        table.className = "admin-table";

        const head = document.createElement("thead");
        const headRow = document.createElement("tr");

        ["ID", "Requester", "Email", "Facility", "When", "Attendees", "Submitted", "Status", "Actions"]
            .forEach(function (label) {
                const th = document.createElement("th");
                th.textContent = label;
                headRow.appendChild(th);
            });

        head.appendChild(headRow);
        table.appendChild(head);

        const body = document.createElement("tbody");

        reservations.forEach(function (reservation) {
            const row = document.createElement("tr");

            row.appendChild(cell(reservation.id));
            row.appendChild(cell(reservation.userName));
            row.appendChild(cell(reservation.userEmail || ""));
            row.appendChild(cell(reservation.facilityName));
            row.appendChild(cell(
                formatDateTime(reservation.startTime) + " – " +
                formatTime(reservation.endTime)
            ));
            row.appendChild(cell(reservation.attendees || 1));
            row.appendChild(cell(formatDateTime(reservation.createdAt)));

            const statusCell = document.createElement("td");
            const status = document.createElement("span");
            status.className = "status-badge status-" +
                String(reservation.status).toLowerCase();
            status.textContent = reservation.status;
            statusCell.appendChild(status);
            row.appendChild(statusCell);

            const actions = document.createElement("td");
            actions.className = "actions-cell";

            if (reservation.status === "PENDING") {
                const approveButton = document.createElement("button");
                approveButton.type = "button";
                approveButton.className = "btn btn-small";
                approveButton.textContent = "Approve";
                approveButton.addEventListener("click", function () {
                    approveReservation(reservation.id, approveButton);
                });

                const reasonInput = document.createElement("input");
                reasonInput.type = "text";
                reasonInput.className = "reject-input";
                reasonInput.placeholder = "Rejection reason";

                const rejectButton = document.createElement("button");
                rejectButton.type = "button";
                rejectButton.className = "btn btn-small btn-danger";
                rejectButton.textContent = "Reject";
                rejectButton.addEventListener("click", function () {
                    rejectReservation(
                        reservation.id,
                        reasonInput.value.trim(),
                        rejectButton
                    );
                });

                const changesButton = document.createElement("button");
                changesButton.type = "button";
                changesButton.className = "btn btn-small btn-ghost";
                changesButton.textContent = "Request changes";
                changesButton.addEventListener("click", function () {
                    const instructions = prompt("Instructions for requester:");
                    if (!instructions) return;
                    requestChangesReservation(reservation.id, instructions, changesButton);
                });

                actions.append(approveButton, reasonInput, rejectButton, changesButton);
            } else if (reservation.status === "APPROVED") {
                const checkinButton = document.createElement("button");
                checkinButton.type = "button";
                checkinButton.className = "btn btn-small";
                checkinButton.textContent = "Check in";
                checkinButton.addEventListener("click", function () {
                    checkInReservation(reservation.id, checkinButton);
                });
                const completeButton = document.createElement("button");
                completeButton.type = "button";
                completeButton.className = "btn btn-small btn-ghost";
                completeButton.textContent = "Complete";
                completeButton.addEventListener("click", function () {
                    completeReservation(reservation.id, completeButton);
                });
                const cancelButton = document.createElement("button");
                cancelButton.type = "button";
                cancelButton.className = "btn btn-small btn-danger";
                cancelButton.textContent = "Cancel";
                cancelButton.addEventListener("click", function () {
                    adminCancelReservation(reservation.id, cancelButton);
                });
                actions.append(checkinButton, completeButton, cancelButton);
            } else if (reservation.status === "CHANGES_REQUESTED") {
                const approveButton = document.createElement("button");
                approveButton.type = "button";
                approveButton.className = "btn btn-small";
                approveButton.textContent = "Approve";
                approveButton.addEventListener("click", function () {
                    approveReservation(reservation.id, approveButton);
                });
                actions.append(approveButton);
            } else {
                actions.textContent = "—";
            }

            row.appendChild(actions);
            body.appendChild(row);
        });

        table.appendChild(body);
        adminReservations.appendChild(table);
    }

    async function approveReservation(id, button) {
        setBusy(button, true, "Approving...", "Approve");

        try {
            await apiJson("/api/reservations/" + id + "/approve", {
                method: "POST"
            });

            showMessage(adminMessage, "Reservation #" + id + " approved.", true);
            await loadAdminReservations();
            await loadMyReservations();
            loadNotifications();
        } catch (error) {
            showMessage(adminMessage, error.message, false);
            setBusy(button, false, "Approving...", "Approve");
        }
    }

    async function rejectReservation(id, reason, button) {
        if (!reason) {
            showMessage(
                adminMessage,
                "Enter a rejection reason first.",
                false
            );
            return;
        }

        setBusy(button, true, "Rejecting...", "Reject");

        try {
            await apiJson("/api/reservations/" + id + "/reject", {
                method: "POST",
                body: JSON.stringify({ reason: reason })
            });

            showMessage(adminMessage, "Reservation #" + id + " rejected.", true);
            await loadAdminReservations();
            await loadMyReservations();
            loadNotifications();
        } catch (error) {
            showMessage(adminMessage, error.message, false);
            setBusy(button, false, "Rejecting...", "Reject");
        }
    }

    async function requestChangesReservation(id, instructions, button) {
        setBusy(button, true, "Sending...", "Request changes");
        try {
            await apiJson("/api/reservations/" + id + "/request-changes", {
                method: "POST",
                body: JSON.stringify({ instructions: instructions })
            });
            showMessage(adminMessage, "Changes requested for #" + id + ".", true);
            await loadAdminReservations();
            loadNotifications();
        } catch (error) {
            showMessage(adminMessage, error.message, false);
            setBusy(button, false, "Sending...", "Request changes");
        }
    }

    async function checkInReservation(id, button) {
        setBusy(button, true, "Checking in...", "Check in");
        try {
            await apiJson("/api/reservations/" + id + "/checkin", { method: "POST" });
            showMessage(adminMessage, "Checked in #" + id + ".", true);
            await loadAdminReservations();
            loadNotifications();
        } catch (error) {
            showMessage(adminMessage, error.message, false);
            setBusy(button, false, "Checking in...", "Check in");
        }
    }

    async function completeReservation(id, button) {
        setBusy(button, true, "Completing...", "Complete");
        try {
            await apiJson("/api/reservations/" + id + "/checkout", { method: "POST" });
            showMessage(adminMessage, "Completed #" + id + ".", true);
            await loadAdminReservations();
        } catch (error) {
            showMessage(adminMessage, error.message, false);
            setBusy(button, false, "Completing...", "Complete");
        }
    }

    async function adminCancelReservation(id, button) {
        if (!confirm("Cancel reservation #" + id + "?")) return;
        setBusy(button, true, "Cancelling...", "Cancel");
        try {
            await apiJson("/api/reservations/" + id + "/admin-cancel", {
                method: "POST",
                body: JSON.stringify({ reason: "Cancelled by administrator." })
            });
            showMessage(adminMessage, "Cancelled #" + id + ".", true);
            await loadAdminReservations();
            loadNotifications();
        } catch (error) {
            showMessage(adminMessage, error.message, false);
            setBusy(button, false, "Cancelling...", "Cancel");
        }
    }

    function renderAdminFacilities() {
        adminFacilities.replaceChildren();

        if (state.facilities.length === 0) {
            const empty = document.createElement("p");
            empty.className = "muted";
            empty.textContent = "No facilities yet.";
            adminFacilities.appendChild(empty);
            return;
        }

        state.facilities.forEach(function (facility) {
            const item = document.createElement("article");
            item.className = "facility-admin-item";

            const title = document.createElement("h3");
            title.textContent = facility.name;

            const details = document.createElement("p");
            details.className = "muted";
            details.textContent = facility.type + " · " + facility.location +
                " · " + facility.capacity + " people · " +
                (facility.building ? facility.building + " " : "") +
                (facility.roomNumber ? facility.roomNumber + " · " : "") +
                (facility.available ? "available" : "unavailable");

            const toggleButton = document.createElement("button");
            toggleButton.type = "button";
            toggleButton.className = "btn btn-small";
            toggleButton.textContent = facility.available
                ? "Mark unavailable"
                : "Mark available";
            toggleButton.addEventListener("click", function () {
                toggleFacility(facility, toggleButton);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "btn btn-small btn-danger";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", function () {
                deleteFacility(facility, deleteButton);
            });

            item.append(title, details, toggleButton, deleteButton);
            adminFacilities.appendChild(item);
        });
    }

    async function toggleFacility(facility, button) {
        setBusy(button, true, "Saving...", "Save");

        try {
            await apiJson("/api/facilities/" + facility.id, {
                method: "PUT",
                body: JSON.stringify({
                    name: facility.name,
                    description: facility.description,
                    type: facility.type,
                    location: facility.location,
                    capacity: facility.capacity,
                    available: !facility.available,
                    building: facility.building,
                    roomNumber: facility.roomNumber
                })
            });

            await loadFacilities();
        } catch (error) {
            showMessage(facilityMessage, error.message, false);
            setBusy(button, false, "Saving...", "Save");
        }
    }

    async function deleteFacility(facility, button) {
        if (!window.confirm("Delete " + facility.name + "?")) {
            return;
        }

        setBusy(button, true, "Deleting...", "Delete");

        try {
            await apiJson("/api/facilities/" + facility.id, {
                method: "DELETE"
            });

            showMessage(
                facilityMessage,
                facility.name + " was deleted.",
                true
            );
            await loadFacilities();
        } catch (error) {
            showMessage(facilityMessage, error.message, false);
            setBusy(button, false, "Deleting...", "Delete");
        }
    }

    async function handleFacilityCreate(event) {
        event.preventDefault();

        const amenities = [];
        if (amenityTv && amenityTv.checked) amenities.push(amenityTv.value);
        if (amenityComputer && amenityComputer.checked) amenities.push(amenityComputer.value);
        if (amenityAircon && amenityAircon.checked) amenities.push(amenityAircon.value);

        let description = facilityDescription.value.trim();
        if (amenities.length > 0) {
            description = description + " wedge " + amenities.join(", ");
        }

        const payload = {
            name: facilityName.value.trim(),
            type: facilityType.value.trim(),
            description: description,
            location: facilityLocation.value.trim(),
            capacity: Number(facilityCapacity.value),
            building: facilityBuilding ? facilityBuilding.value : null,
            roomNumber: facilityRoomNumber ? facilityRoomNumber.value : null
        };

        if (!payload.name || !payload.type || !payload.description ||
            !payload.location || !payload.capacity) {
            showMessage(facilityMessage, "Please complete all fields.", false);
            return;
        }

        setBusy(facilityButton, true, "Adding...", "Add Facility");
        showMessage(facilityMessage, "", true);

        try {
            const facility = await apiJson("/api/facilities", {
                method: "POST",
                body: JSON.stringify(payload)
            });

            facilityForm.reset();
            showMessage(
                facilityMessage,
                facility.name + " was added.",
                true
            );
            await loadFacilities();
            loadAdminReservations();
        } catch (error) {
            showMessage(facilityMessage, error.message, false);
        } finally {
            setBusy(facilityButton, false, "Adding...", "Add Facility");
        }
    }

    /* ===== ADMIN DASHBOARD ===== */

    async function loadDashboard() {
        await loadAdminStats();
        await loadRecentReservations();
        await loadFacilityAvailability();
        renderTrendsChart();
        renderUtilizationChart();
    }

    async function loadRecentReservations() {
        if (!adminRecentReservations) return;
        adminRecentReservations.replaceChildren();
        try {
            const reservations = await apiJson("/api/reservations");
            const recent = reservations.slice().sort(function (a, b) {
                return new Date(b.startTime) - new Date(a.startTime);
            }).slice(0, 8);
            renderReservationTable(adminRecentReservations, recent, false);
        } catch (error) {
            adminRecentReservations.textContent = "Unable to load reservations.";
        }
    }

    async function loadFacilityAvailability() {
        if (!adminFacilityAvailability) return;
        adminFacilityAvailability.replaceChildren();
        try {
            const facilities = await apiJson("/api/facilities");
            facilities.forEach(function (f) {
                const item = document.createElement("div");
                item.className = "facility-avail-item";
                const name = document.createElement("span");
                name.textContent = f.name + " (" + (f.capacity || 0) + ")";
                const badge = document.createElement("span");
                badge.className = "status-badge " + (f.available ? "status-approved" : "status-rejected");
                badge.textContent = f.available ? "Available" : "Unavailable";
                item.append(name, badge);
                adminFacilityAvailability.appendChild(item);
            });
            if (facilities.length === 0) {
                adminFacilityAvailability.textContent = "No facilities.";
            }
        } catch (error) {
            adminFacilityAvailability.textContent = "Unable to load facilities.";
        }
    }

    async function renderTrendsChart() {
        const canvas = byId("trendsChart");
        if (!canvas || typeof Chart === "undefined") return;
        try {
            const reservations = await apiJson("/api/reservations");
            const days = [];
            const labels = [];
            for (let i = 6; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                const key = d.toISOString().split("T")[0];
                days.push(key);
                labels.push(d.toLocaleDateString(undefined, { weekday: "short" }));
            }
            const totals = days.map(function (day) {
                return reservations.filter(function (r) {
                    return (r.startTime || "").startsWith(day);
                }).length;
            });
            const pendings = days.map(function (day) {
                return reservations.filter(function (r) {
                    return (r.startTime || "").startsWith(day) && r.status === "PENDING";
                }).length;
            });
            if (window._trendsChart) window._trendsChart.destroy();
            window._trendsChart = new Chart(canvas, {
                type: "bar",
                data: {
                    labels: labels,
                    datasets: [
                        { label: "Total", data: totals, backgroundColor: "#267653" },
                        { label: "Pending", data: pendings, backgroundColor: "#d4a017" }
                    ]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        } catch (error) {
            // ignore
        }
    }

    async function renderUtilizationChart() {
        const canvas = byId("utilizationChart");
        if (!canvas || typeof Chart === "undefined") return;
        try {
            const facilities = await apiJson("/api/facilities");
            const cats = { Laboratory: 0, Classroom: 0, "Meeting Room": 0, Other: 0 };
            facilities.forEach(function (f) {
                const t = (f.type || "").toUpperCase();
                if (t.includes("LAB")) cats.Laboratory++;
                else if (t.includes("CLASS")) cats.Classroom++;
                else if (t.includes("MEETING") || t.includes("CONFERENCE")) cats["Meeting Room"]++;
                else cats.Other++;
            });
            const available = facilities.filter(function (f) { return f.available; }).length;
            const rate = facilities.length ? Math.round((available / facilities.length) * 100) : 0;
            const rateEl = byId("utilizationRate");
            if (rateEl) rateEl.textContent = "Overall availability: " + rate + "%";
            if (window._utilChart) window._utilChart.destroy();
            window._utilChart = new Chart(canvas, {
                type: "doughnut",
                data: {
                    labels: Object.keys(cats),
                    datasets: [{ data: Object.values(cats), backgroundColor: ["#267653", "#174c38", "#7c3aed", "#d4a017"] }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        } catch (error) {
            // ignore
        }
    }

    function renderReservationTable(container, reservations, showActions) {
        container.replaceChildren();
        if (!reservations || reservations.length === 0) {
            const empty = document.createElement("p");
            empty.className = "muted";
            empty.textContent = "No reservations.";
            container.appendChild(empty);
            return;
        }
        const table = document.createElement("table");
        table.className = "admin-table";
        const head = document.createElement("thead");
        const headRow = document.createElement("tr");
        ["Requester", "Facility", "When", "Status", "Actions"].forEach(function (label) {
            const th = document.createElement("th");
            th.textContent = label;
            headRow.appendChild(th);
        });
        head.appendChild(headRow);
        table.appendChild(head);
        const body = document.createElement("tbody");
        reservations.forEach(function (reservation) {
            const row = document.createElement("tr");
            row.appendChild(cell(reservation.userName));
            row.appendChild(cell(reservation.facilityName));
            row.appendChild(cell(formatDateTime(reservation.startTime) + " – " + formatTime(reservation.endTime)));
            const statusCell = document.createElement("td");
            const status = document.createElement("span");
            status.className = "status-badge status-" + reservation.status.toLowerCase();
            status.textContent = reservation.status;
            statusCell.appendChild(status);
            row.appendChild(statusCell);
            const actions = document.createElement("td");
            actions.className = "actions-cell";
            if (showActions && reservation.status === "PENDING") {
                const approveButton = document.createElement("button");
                approveButton.type = "button";
                approveButton.className = "btn btn-small";
                approveButton.textContent = "Approve";
                approveButton.addEventListener("click", function () {
                    approveReservation(reservation.id, approveButton);
                });
                const reasonInput = document.createElement("input");
                reasonInput.type = "text";
                reasonInput.className = "reject-input";
                reasonInput.placeholder = "Rejection reason";
                const rejectButton = document.createElement("button");
                rejectButton.type = "button";
                rejectButton.className = "btn btn-small btn-danger";
                rejectButton.textContent = "Reject";
                rejectButton.addEventListener("click", function () {
                    rejectReservation(reservation.id, reasonInput.value.trim(), rejectButton);
                });
                actions.append(approveButton, reasonInput, rejectButton);
            } else {
                actions.textContent = "—";
            }
            row.appendChild(actions);
            body.appendChild(row);
        });
        table.appendChild(body);
        container.appendChild(table);
    }

    async function loadAdminReservationsFiltered() {
        await loadAdminReservations();
    }

    // Override loadAdminReservations to apply filters
    const _origLoadAdminReservations = loadAdminReservations;
    loadAdminReservations = async function () {
        try {
            let reservations = await apiJson("/api/reservations");
            if (resSearch && resSearch.value.trim()) {
                const q = resSearch.value.trim().toLowerCase();
                reservations = reservations.filter(function (r) {
                    return (r.userName || "").toLowerCase().includes(q) ||
                        (r.facilityName || "").toLowerCase().includes(q);
                });
            }
            if (resStatusFilter && resStatusFilter.value) {
                reservations = reservations.filter(function (r) { return r.status === resStatusFilter.value; });
            }
            if (resDateFilter && resDateFilter.value) {
                reservations = reservations.filter(function (r) {
                    return (r.startTime || "").startsWith(resDateFilter.value);
                });
            }
            renderAdminReservations(reservations);
        } catch (error) {
            adminReservations.replaceChildren();
            showMessage(adminMessage, error.message, false);
        }
    };

    async function initAdminMap() {
        // reuse facility plan click handling
        const plan = document.querySelector("#adminCampusMap .facility-plan");
        if (!plan) return;
        plan.querySelectorAll(".building").forEach(function (g) {
            g.style.cursor = "pointer";
            g.onclick = function () {
                const building = g.getAttribute("data-building");
                if (filterBuilding) filterBuilding.value = building;
                const details = byId("adminMapDetails");
                if (details) details.textContent = "Selected building: " + building;
            };
        });
    }

    async function loadReports() {
        await loadAdminStats();
        // report stats reuse adminStats? put summary in reportStats
        if (reportStats) {
            reportStats.replaceChildren();
            try {
                const facilities = await apiJson("/api/facilities");
                const reservations = await apiJson("/api/reservations");
                const users = await apiJson("/api/users");
                const statuses = ["PENDING", "APPROVED", "REJECTED", "CANCELLED"];
                const cards = [
                    { label: "Total", value: reservations.length },
                    { label: "Approved", value: reservations.filter(function (r) { return r.status === "APPROVED"; }).length },
                    { label: "Pending", value: reservations.filter(function (r) { return r.status === "PENDING"; }).length },
                    { label: "Rejected", value: reservations.filter(function (r) { return r.status === "REJECTED"; }).length },
                    { label: "Cancelled", value: reservations.filter(function (r) { return r.status === "CANCELLED"; }).length },
                    { label: "Facilities", value: facilities.length },
                    { label: "Users", value: users.length }
                ];
                cards.forEach(function (c) {
                    const card = document.createElement("div");
                    card.className = "stat-card";
                    const value = document.createElement("div");
                    value.className = "stat-value";
                    value.textContent = c.value;
                    const label = document.createElement("div");
                    label.className = "stat-label";
                    label.textContent = c.label;
                    card.append(value, label);
                    reportStats.appendChild(card);
                });
            } catch (e) { /* ignore */ }
        }
        renderStatusChart();
        renderFacilityChart();
        if (reportTable) {
            reportTable.replaceChildren();
            try {
                const reservations = await apiJson("/api/reservations");
                const byDay = {};
                reservations.forEach(function (r) {
                    const day = (r.startTime || "").split("T")[0];
                    if (!byDay[day]) byDay[day] = 0;
                    byDay[day]++;
                });
                const table = document.createElement("table");
                table.className = "admin-table";
                const head = document.createElement("thead");
                head.innerHTML = "<tr><th>Date</th><th>Reservations</th></tr>";
                table.appendChild(head);
                const body = document.createElement("tbody");
                Object.keys(byDay).sort().forEach(function (day) {
                    const row = document.createElement("tr");
                    row.appendChild(cell(day));
                    row.appendChild(cell(byDay[day]));
                    body.appendChild(row);
                });
                table.appendChild(body);
                reportTable.appendChild(table);
            } catch (e) { /* ignore */ }
        }
    }

    async function renderStatusChart() {
        const canvas = byId("statusChart");
        if (!canvas || typeof Chart === "undefined") return;
        try {
            const reservations = await apiJson("/api/reservations");
            const counts = { PENDING: 0, APPROVED: 0, REJECTED: 0, CANCELLED: 0, COMPLETED: 0 };
            reservations.forEach(function (r) { if (counts[r.status] !== undefined) counts[r.status]++; });
            if (window._statusChart) window._statusChart.destroy();
            window._statusChart = new Chart(canvas, {
                type: "pie",
                data: {
                    labels: Object.keys(counts),
                    datasets: [{ data: Object.values(counts), backgroundColor: ["#d4a017", "#267653", "#b42318", "#888", "#7c3aed"] }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        } catch (e) { /* ignore */ }
    }

    async function renderFacilityChart() {
        const canvas = byId("facilityChart");
        if (!canvas || typeof Chart === "undefined") return;
        try {
            const reservations = await apiJson("/api/reservations");
            const counts = {};
            reservations.forEach(function (r) {
                const name = r.facilityName || "Unknown";
                counts[name] = (counts[name] || 0) + 1;
            });
            const labels = Object.keys(counts);
            const data = Object.values(counts);
            if (window._facilityChart) window._facilityChart.destroy();
            window._facilityChart = new Chart(canvas, {
                type: "bar",
                data: { labels: labels, datasets: [{ label: "Reservations", data: data, backgroundColor: "#174c38" }] },
                options: { responsive: true, maintainAspectRatio: false, indexAxis: "y" }
            });
        } catch (e) { /* ignore */ }
    }

    async function loadSettingsFromDb() {
        if (!state.user || state.user.role !== "ADMIN") return;
        try {
            const s = await apiJson("/api/admin/settings");
            if (s.systemName) byId("systemName").value = s.systemName;
            byId("approvalRequired").value = String(s.approvalRequired);
            byId("maxActive").value = s.maxActiveReservations;
            byId("advanceDays").value = s.advanceBookingDays;
            byId("maxHours").value = s.maxReservationHours;
            byId("maintenanceMode").value = String(s.maintenanceMode);
            byId("defaultTheme").value = s.defaultTheme;
            byId("enableNotifications").value = String(s.enableNotifications);
            const settings = {
                systemName: s.systemName,
                approvalRequired: String(s.approvalRequired),
                maxActive: s.maxActiveReservations,
                advanceDays: s.advanceBookingDays,
                maxHours: s.maxReservationHours,
                maintenanceMode: String(s.maintenanceMode),
                defaultTheme: s.defaultTheme,
                enableNotifications: String(s.enableNotifications)
            };
            localStorage.setItem("campusSettings", JSON.stringify(settings));
            applySettings();
        } catch (e) { /* ignore */ }
    }

    function loadSettings() {
        loadSettingsFromDb();
        try {
            const saved = JSON.parse(localStorage.getItem("campusSettings") || "{}");
            if (saved.systemName) byId("systemName").value = saved.systemName;
            if (saved.approvalRequired) byId("approvalRequired").value = saved.approvalRequired;
            if (saved.maxActive) byId("maxActive").value = saved.maxActive;
            if (saved.advanceDays) byId("advanceDays").value = saved.advanceDays;
            if (saved.maxHours) byId("maxHours").value = saved.maxHours;
            if (saved.maintenanceMode) byId("maintenanceMode").value = saved.maintenanceMode;
            if (saved.defaultTheme) byId("defaultTheme").value = saved.defaultTheme;
            if (saved.enableNotifications) byId("enableNotifications").value = saved.enableNotifications;
        } catch (e) { /* ignore */ }
    }

    function applySettings() {
        try {
            const saved = JSON.parse(localStorage.getItem("campusSettings") || "{}");
            const banner = byId("maintenanceBanner");
            if (banner) banner.hidden = saved.maintenanceMode !== "true";
            if (saved.defaultTheme && !localStorage.getItem("campusTheme")) {
                document.documentElement.setAttribute("data-theme", saved.defaultTheme);
                if (themeToggle) themeToggle.innerHTML = (saved.defaultTheme === "dark" ? "☀" : "🌙") + '<span class="theme-label">' + (saved.defaultTheme === "dark" ? "Light" : "Dark") + "</span>";
            }
            const enableNotif = saved.enableNotifications !== "false";
            if (notificationBell) notificationBell.hidden = !enableNotif || !state.user;
            if (notifFab) notifFab.hidden = !enableNotif || !state.user;
        } catch (e) { /* ignore */ }
    }

    async function handleSaveSettings(event) {
        event.preventDefault();
        const settings = {
            systemName: byId("systemName").value,
            approvalRequired: byId("approvalRequired").value === "true",
            maxActiveReservations: Number(byId("maxActive").value),
            advanceBookingDays: Number(byId("advanceDays").value),
            maxReservationHours: Number(byId("maxHours").value),
            maintenanceMode: byId("maintenanceMode").value === "true",
            defaultTheme: byId("defaultTheme").value,
            enableNotifications: byId("enableNotifications").value === "true"
        };
        try {
            await apiJson("/api/admin/settings", {
                method: "PUT",
                body: JSON.stringify(settings)
            });
            const local = {
                systemName: settings.systemName,
                approvalRequired: String(settings.approvalRequired),
                maxActive: settings.maxActiveReservations,
                advanceDays: settings.advanceBookingDays,
                maxHours: settings.maxReservationHours,
                maintenanceMode: String(settings.maintenanceMode),
                defaultTheme: settings.defaultTheme,
                enableNotifications: String(settings.enableNotifications)
            };
            localStorage.setItem("campusSettings", JSON.stringify(local));
            applySettings();
            showMessage(settingsMessage, "Settings saved.", true);
        } catch (error) {
            showMessage(settingsMessage, error.message, false);
        }
    }

    async function exportReservationsCsv() {
        const reservations = await apiJson("/api/reservations");
        const rows = [["Requester", "Facility", "Start", "End", "Status", "Purpose"]];
        reservations.forEach(function (r) {
            rows.push([r.userName, r.facilityName, r.startTime, r.endTime, r.status, r.purpose]);
        });
        const csv = rows.map(function (row) {
            return row.map(function (v) { return '"' + String(v || "").replace(/"/g, '""') + '"'; }).join(",");
        }).join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "reservations.csv";
        a.click();
        URL.revokeObjectURL(url);
        return;
    }
    /* exported csv done */

    /* ===== THEME ===== */

    function getSavedTheme() {
        try {
            var saved = localStorage.getItem("campusTheme");
            if (!saved && window.matchMedia &&
                window.matchMedia("(prefers-color-scheme: dark)").matches) {
                return "dark";
            }
            return saved || "light";
        } catch (e) {
            return "light";
        }
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute("data-theme", theme);
        if (themeToggle) {
            themeToggle.innerHTML = (theme === "dark" ? "☀️" : "🌙") + '<span class="theme-label">' + (theme === "dark" ? "Light" : "Dark") + "</span>";
            themeToggle.setAttribute("aria-label",
                theme === "dark" ? "Switch to light mode" : "Switch to dark mode");
        }
        if (typeof Chart !== "undefined") {
            Chart.defaults.color = theme === "dark" ? "#e5eee8" : "#24352c";
            Chart.defaults.borderColor = theme === "dark" ? "#2f4438" : "#e2e9df";
        }
    }

    function toggleTheme() {
        const current = document.documentElement.getAttribute("data-theme") || "light";
        const next = current === "dark" ? "light" : "dark";
        try { localStorage.setItem("campusTheme", next); } catch (e) {}
        applyTheme(next);
        // Re-render charts if admin dashboard is visible
        if (state.user && state.user.role === "ADMIN" && window.CampusAdmin) {
            if (byId("adminPanelDashboard") && !byId("adminPanelDashboard").hidden
                && typeof window.CampusAdmin.refreshDashboard === "function") {
                window.CampusAdmin.refreshDashboard();
            }
            if (byId("adminPanelReports") && !byId("adminPanelReports").hidden
                && typeof window.CampusAdmin.refreshReports === "function") {
                window.CampusAdmin.refreshReports();
            }
        }
    }

    /* ===== SMALL HELPERS ===== */

    function cell(text) {
        const td = document.createElement("td");
        td.textContent = text === undefined || text === null ? "" : text;
        return td;
    }

    function formatDateTime(value) {
        if (!value) {
            return "";
        }

        return new Date(value).toLocaleString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function formatTime(value) {
        if (!value) {
            return "";
        }

        return new Date(value).toLocaleTimeString(undefined, {
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    function setBusy(button, busy, busyLabel, idleLabel) {
        if (!button) {
            return;
        }

        button.disabled = busy;
        button.textContent = busy ? busyLabel : idleLabel;
    }

    function showMessage(element, message, success) {
        if (!element) {
            return;
        }

        element.textContent = message;
        element.classList.toggle("message-success", Boolean(success));
        element.classList.toggle("message-error", !success);
    }
});
