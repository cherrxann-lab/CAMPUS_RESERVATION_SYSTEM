document.addEventListener("DOMContentLoaded", function () {
    const state = {
        user: null,
        facilities: [],
        csrfToken: null,
        csrfHeader: "X-XSRF-TOKEN"
    };

    const byId = function (id) {
        return document.getElementById(id);
    };

    // Navigation
    const navLoginLink = byId("navLoginLink");
    const navUserBox = byId("navUserBox");
    const navUserName = byId("navUserName");
    const navLogoutButton = byId("navLogoutButton");

    // Account
    const accountTitle = byId("accountTitle");
    const accountDescription = byId("accountDescription");
    const authPanels = byId("authPanels");
    const signedInCard = byId("signedInCard");
    const signedInName = byId("signedInName");
    const signedInRole = byId("signedInRole");
    const signedInEmail = byId("signedInEmail");

    // Login
    const loginForm = byId("loginForm");
    const loginEmail = byId("loginEmail");
    const loginPassword = byId("loginPassword");
    const loginButton = byId("loginButton");
    const loginMessage = byId("loginMessage");

    // Student registration
    const registerForm = byId("registerForm");
    const registerName = byId("registerName");
    const registerEmail = byId("registerEmail");
    const registerPassword = byId("registerPassword");
    const registerButton = byId("registerButton");
    const registerMessage = byId("registerMessage");

    // Reservations
    const reservationForm = byId("reservationForm");
    const formMessage = byId("formMessage");
    const reservationDate = byId("reservationDate");
    const facilityContainer = byId("facilityContainer");
    const facilitySelect = byId("facility");
    const bookingNote = byId("bookingNote");

    const submitButton = reservationForm.querySelector(
        "button[type='submit']"
    );

    // My reservations
    const myReservationsSection = byId("my-reservations");
    const myReservationsLink = byId("myReservationsLink");
    const myReservationsList = byId("myReservationsList");
    const myReservationsMessage = byId("myReservationsMessage");

    // Admin
    const adminSection = byId("admin");
    const adminLink = byId("adminLink");
    const adminReservations = byId("adminReservations");
    const adminMessage = byId("adminMessage");
    const adminFacilities = byId("adminFacilities");

    // Facility management
    const facilityForm = byId("facilityForm");
    const facilityName = byId("facilityName");
    const facilityType = byId("facilityType");
    const facilityDescription = byId("facilityDescription");
    const facilityLocation = byId("facilityLocation");
    const facilityCapacity = byId("facilityCapacity");
    const facilityButton = byId("facilityButton");
    const facilityMessage = byId("facilityMessage");

    // Faculty account management
    const facultyForm = byId("facultyForm");
    const facultyName = byId("facultyName");
    const facultyEmail = byId("facultyEmail");
    const facultyPassword = byId("facultyPassword");
    const facultyButton = byId("facultyButton");
    const facultyMessage = byId("facultyMessage");

    // Reservation date limits
    const today = new Date();

    const localToday = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    const maximumDate = new Date(today);
    maximumDate.setDate(maximumDate.getDate() + 30);

    const localMaximumDate = new Date(
        maximumDate.getTime() -
        maximumDate.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    reservationDate.min = localToday;
    reservationDate.max = localMaximumDate;

    start();

    /* =========================
       STARTUP
    ========================= */

    async function start() {
        bindEvents();
        showPanel("home");

        await ensureCsrfToken();
        await loadSession();
        await loadFacilities();
    }

    /* =========================
       EVENTS
    ========================= */

    function bindEvents() {
        loginForm.addEventListener("submit", handleLogin);
        registerForm.addEventListener("submit", handleRegister);
        navLogoutButton.addEventListener("click", handleLogout);
        reservationForm.addEventListener("submit", handleReservation);
        facilityForm.addEventListener("submit", handleFacilityCreate);
        facultyForm.addEventListener("submit", handleFacultyCreate);

        document.querySelectorAll(".navbar a[href^='#']").forEach(
            function (link) {
                link.addEventListener("click", function (event) {
                    event.preventDefault();

                    const targetId = link.getAttribute("href").substring(1);

                    showPanel(targetId);
                });
            }
        );
    }

    /* =========================
       DASHBOARD NAVIGATION
    ========================= */

    function showPanel(panelId) {
        const user = state.user;
        const role = user ? user.role : null;

        let allowedPanels;

        if (!user) {
            allowedPanels = [
                "home",
                "facilities",
                "map",
                "account"
            ];
        } else if (role === "STUDENT") {
            allowedPanels = [
                "home",
                "facilities",
                "map"
            ];
        } else if (role === "FACULTY") {
            allowedPanels = [
                "home",
                "facilities",
                "map",
                "reservation",
                "my-reservations"
            ];
        } else if (role === "ADMIN") {
            allowedPanels = [
                "home",
                "facilities",
                "map",
                "admin"
            ];
        } else {
            allowedPanels = ["home"];
        }

        if (!allowedPanels.includes(panelId)) {
            panelId = "home";
        }

        document.querySelectorAll("main .hero, main .section").forEach(
            function (panel) {
                panel.classList.toggle(
                    "active-view",
                    panel.id === panelId
                );
            }
        );

        document.querySelectorAll(".navbar a[href^='#']").forEach(
            function (link) {
                const target = link.getAttribute("href").substring(1);

                link.hidden = !allowedPanels.includes(target);

                link.classList.toggle(
                    "active-link",
                    target === panelId
                );
            }
        );
    }

    /* =========================
       CSRF
    ========================= */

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

    /* =========================
       API HELPERS
    ========================= */

    async function apiJson(path, options) {
        const settings = options || {};
        const headers = Object.assign({}, settings.headers);

        const method = (settings.method || "GET").toUpperCase();

        if (settings.body !== undefined) {
            headers["Content-Type"] = "application/json";
        }

        if (
            method !== "GET" &&
            method !== "HEAD" &&
            state.csrfToken
        ) {
            headers[state.csrfHeader] = state.csrfToken;
        }

        const response = await fetch(path, {
            method: method,
            credentials: "same-origin",
            headers: headers,
            body: settings.body
        });

        const payload = await readJson(response);

        if (response.status === 401 && !settings.authenticationRequest) {
            handleSessionExpired();

            throw new ApiError(
                "Your session has ended. Please log in again.",
                401
            );
        }

        if (!response.ok) {
            throw new ApiError(
                errorMessageFrom(
                    payload,
                    "The request could not be completed."
                ),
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

    function errorMessageFrom(payload, fallback) {
        if (payload && typeof payload === "object") {
            if (typeof payload.detail === "string") {
                return payload.detail;
            }

            if (typeof payload.message === "string") {
                return payload.message;
            }

            if (typeof payload.error === "string") {
                return payload.error;
            }

            if (typeof payload.title === "string") {
                return payload.title;
            }
        }

        return fallback;
    }

    /* =========================
       SESSION
    ========================= */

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

    function handleSessionExpired() {
        state.user = null;
        state.facilities = [];

        renderSession();

        showMessage(
            loginMessage,
            "Your session has expired. Please log in again.",
            false
        );

        showPanel("account");
    }

    function renderSession() {
        const user = state.user;

        const isAdmin = Boolean(user && user.role === "ADMIN");
        const isFaculty = Boolean(user && user.role === "FACULTY");

        navLoginLink.hidden = Boolean(user);
        navUserBox.hidden = !user;

        navUserName.textContent = user ? user.fullName : "";

        authPanels.hidden = Boolean(user);
        signedInCard.hidden = !user;

        if (user) {
            accountTitle.textContent =
                "Welcome back, " + user.fullName;

            accountDescription.textContent =
                "Your account role is " + user.role + ".";

            signedInName.textContent = user.fullName;
            signedInEmail.textContent = user.email;
            signedInRole.textContent = user.role;

        } else {
            accountTitle.textContent = "Log in to access your account";

            accountDescription.textContent =
                "Sign in to access the campus reservation system.";

            signedInName.textContent = "";
            signedInEmail.textContent = "";
            signedInRole.textContent = "";
        }

        // Only faculty can create reservations.
        reservationForm.hidden = !isFaculty;

        // Only faculty can view their own reservations.
        myReservationsSection.hidden = !isFaculty;
        myReservationsLink.hidden = !isFaculty;

        // Only admins can access administration.
        adminSection.hidden = !isAdmin;
        adminLink.hidden = !isAdmin;

        if (isFaculty) {
            loadMyReservations();
        } else {
            myReservationsList.replaceChildren();
            showMessage(myReservationsMessage, "", true);
        }

        if (isAdmin) {
            loadAdminReservations();
            renderAdminFacilities();
        } else {
            adminReservations.replaceChildren();
            adminFacilities.replaceChildren();
        }

        showPanel("home");
    }

    async function handleLogin(event) {
        event.preventDefault();

        const email = loginEmail.value.trim();
        const password = loginPassword.value;

        if (!email || !password) {
            showMessage(
                loginMessage,
                "Enter your email and password.",
                false
            );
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
                    password: password
                })
            });

            state.user = user;

            loginForm.reset();

            await ensureCsrfToken();

            renderSession();
            await loadFacilities();

            showPanel("home");

            showMessage(loginMessage, "", true);

            showMessage(
                formMessage,
                "Signed in as " + user.fullName + ".",
                true
            );

        } catch (error) {
            state.user = null;

            renderSession();
            showPanel("account");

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
            showMessage(
                registerMessage,
                "Please complete all fields.",
                false
            );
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

        setBusy(
            registerButton,
            true,
            "Creating...",
            "Create account"
        );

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
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            });

            state.user = user;

            registerForm.reset();

            await ensureCsrfToken();

            renderSession();
            await loadFacilities();

            showPanel("home");

            showMessage(registerMessage, "", true);

            showMessage(
                formMessage,
                "Welcome, " + user.fullName + "! Your account is ready.",
                true
            );

        } catch (error) {
            showMessage(
                registerMessage,
                error.message,
                false
            );

        } finally {
            setBusy(
                registerButton,
                false,
                "Creating...",
                "Create account"
            );
        }
    }

    async function handleLogout() {
        try {
            await apiJson("/api/auth/logout", {
                method: "POST"
            });

        } catch (error) {
            console.error("Logout error:", error);
        }

        state.user = null;
        state.facilities = [];

        await ensureCsrfToken();

        renderSession();
        await loadFacilities();

        showPanel("home");

        showMessage(
            loginMessage,
            "You have been logged out.",
            true
        );
    }

    /* =========================
       FACILITIES
    ========================= */

    async function loadFacilities() {
        if (!state.user) {
            state.facilities = [];

            facilityContainer.textContent =
                "Please log in to view available facilities.";

            facilitySelect.replaceChildren(
                new Option("Log in to view facilities", "")
            );

            return;
        }

        const isAdmin = state.user.role === "ADMIN";

        const endpoint = isAdmin
            ? "/api/facilities"
            : "/api/facilities/available";

        try {
            const facilities = await apiJson(endpoint);

            state.facilities = facilities;

            displayFacilities(facilities);

            if (state.user.role === "FACULTY") {
                populateFacilityDropdown(facilities);
            } else {
                facilitySelect.replaceChildren(
                    new Option("Faculty access required", "")
                );
            }

            if (isAdmin) {
                renderAdminFacilities();
            }

        } catch (error) {
            console.error("Facility loading error:", error);

            facilityContainer.textContent =
                "Unable to load facilities. " + error.message;

            facilitySelect.replaceChildren(
                new Option("Unable to load facilities", "")
            );
        }
    }

    function displayFacilities(items) {
        facilityContainer.replaceChildren();

        if (items.length === 0) {
            facilityContainer.textContent =
                "No facilities are currently available.";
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
                ? "Available"
                : "Currently unavailable";

            card.append(
                icon,
                title,
                description,
                location,
                capacity,
                availability
            );

            if (state.user && state.user.role === "FACULTY") {
                const reserveLink = document.createElement("a");

                reserveLink.href = "#reservation";
                reserveLink.textContent = "Reserve this facility →";

                reserveLink.addEventListener("click", function (event) {
                    event.preventDefault();

                    if (!state.user || state.user.role !== "FACULTY") {
                        return;
                    }

                    facilitySelect.value = String(facility.id);

                    showPanel("reservation");
                });

                card.appendChild(reserveLink);
            }

            facilityContainer.appendChild(card);
        });
    }

    function populateFacilityDropdown(items) {
        facilitySelect.replaceChildren(
            new Option("Choose a facility", "")
        );

        items.forEach(function (facility) {
            if (!facility.available) {
                return;
            }

            const option = new Option(
                facility.name,
                String(facility.id)
            );

            facilitySelect.appendChild(option);
        });
    }

    function getFacilityIcon(name) {
        const facilityName = (name || "").toLowerCase();

        if (
            facilityName.includes("computer") ||
            facilityName.includes("laboratory")
        ) {
            return "💻";
        }

        if (
            facilityName.includes("gym") ||
            facilityName.includes("sport")
        ) {
            return "🏀";
        }

        if (
            facilityName.includes("conference") ||
            facilityName.includes("meeting")
        ) {
            return "🤝";
        }

        if (
            facilityName.includes("audio") ||
            facilityName.includes("visual")
        ) {
            return "🎥";
        }

        if (facilityName.includes("classroom")) {
            return "🏫";
        }

        return "🏢";
    }

    /* =========================
       FACULTY RESERVATIONS
    ========================= */

    async function handleReservation(event) {
        event.preventDefault();

        if (!state.user || state.user.role !== "FACULTY") {
            showMessage(
                formMessage,
                "Only faculty members can create reservations.",
                false
            );
            return;
        }

        const selectedFacility = state.facilities.find(
            function (item) {
                return String(item.id) === facilitySelect.value;
            }
        );

        const selectedDate = reservationDate.value;
        const startValue = byId("startTime").value;
        const endValue = byId("endTime").value;
        const purpose = byId("purpose").value.trim();

        if (
            !selectedFacility ||
            !selectedDate ||
            !startValue ||
            !endValue ||
            !purpose
        ) {
            showMessage(
                formMessage,
                "Please complete all fields.",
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

        if (selectedDate > localMaximumDate) {
            showMessage(
                formMessage,
                "Reservations can only be made up to 30 days in advance.",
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

        const startDateTime = new Date(startTime);
        const endDateTime = new Date(endTime);
        const now = new Date();

        if (startDateTime <= now) {
            showMessage(
                formMessage,
                "The reservation start time must be in the future.",
                false
            );
            return;
        }

        const durationHours =
            (endDateTime - startDateTime) / (1000 * 60 * 60);

        if (durationHours > 4) {
            showMessage(
                formMessage,
                "A reservation cannot exceed 4 hours.",
                false
            );
            return;
        }

        setBusy(
            submitButton,
            true,
            "Sending...",
            "Submit Reservation"
        );

        showMessage(
            formMessage,
            "Sending your request...",
            true
        );

        try {
            const reservation = await apiJson("/api/reservations", {
                method: "POST",
                body: JSON.stringify({
                    facilityId: selectedFacility.id,
                    startTime: startTime,
                    endTime: endTime,
                    purpose: purpose
                })
            });

            reservationForm.reset();

            reservationDate.min = localToday;
            reservationDate.max = localMaximumDate;

            showMessage(
                formMessage,
                "Request #" + reservation.id +
                " for " + reservation.facilityName +
                " is " + reservation.status +
                " and waiting for an administrator to review it.",
                true
            );

            await loadMyReservations();

        } catch (error) {
            showMessage(
                formMessage,
                error.message,
                false
            );

        } finally {
            setBusy(
                submitButton,
                false,
                "Sending...",
                "Submit Reservation"
            );
        }
    }

    /* =========================
       MY RESERVATIONS
    ========================= */

    async function loadMyReservations() {
        if (!state.user || state.user.role !== "FACULTY") {
            return;
        }

        try {
            const reservations = await apiJson(
                "/api/reservations/mine"
            );

            renderMyReservations(reservations);

            showMessage(
                myReservationsMessage,
                "",
                true
            );

        } catch (error) {
            myReservationsList.replaceChildren();

            showMessage(
                myReservationsMessage,
                error.message,
                false
            );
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
                formatDateTime(reservation.startTime) +
                " – " +
                formatTime(reservation.endTime);

            const purpose = document.createElement("p");

            purpose.className = "muted";
            purpose.textContent = reservation.purpose;

            const status = document.createElement("span");

            status.className =
                "status-badge status-" +
                reservation.status.toLowerCase();

            status.textContent = reservation.status;

            item.append(
                heading,
                when,
                purpose,
                status
            );

            if (reservation.status === "REJECTED") {
                const rejectionReason = document.createElement("p");

                rejectionReason.className = "muted";

                rejectionReason.textContent =
                    reservation.decisionReason
                        ? "Rejection reason: " +
                          reservation.decisionReason
                        : "Rejection reason: Not provided.";

                item.appendChild(rejectionReason);
            }

            if (reservation.status === "CANCELLED") {
                const cancellationReason = document.createElement("p");

                cancellationReason.className = "muted";

                cancellationReason.textContent =
                    reservation.cancellationReason
                        ? "Cancellation reason: " +
                          reservation.cancellationReason
                        : "Cancellation reason: Not provided.";

                item.appendChild(cancellationReason);
            }

            const cancellable =
                reservation.status === "PENDING" ||
                reservation.status === "APPROVED";

            if (cancellable) {
                const cancelButton = document.createElement("button");

                cancelButton.type = "button";
                cancelButton.className =
                    "btn btn-small btn-danger";

                cancelButton.textContent = "Cancel";

                cancelButton.addEventListener("click", function () {
                    cancelReservation(
                        reservation.id,
                        cancelButton
                    );
                });

                item.appendChild(cancelButton);
            }

            myReservationsList.appendChild(item);
        });
    }

    async function cancelReservation(id, button) {
        if (!state.user || state.user.role !== "FACULTY") {
            return;
        }

        const reason = window.prompt(
            "Please enter the reason for cancelling this reservation:"
        );

        if (reason === null) {
            return;
        }

        const cancellationReason = reason.trim();

        if (!cancellationReason) {
            showMessage(
                myReservationsMessage,
                "A cancellation reason is required.",
                false
            );
            return;
        }

        if (cancellationReason.length > 1000) {
            showMessage(
                myReservationsMessage,
                "The cancellation reason cannot exceed 1000 characters.",
                false
            );
            return;
        }

        setBusy(
            button,
            true,
            "Cancelling...",
            "Cancel"
        );

        try {
            await apiJson(
                "/api/reservations/" + id + "/cancel",
                {
                    method: "POST",
                    body: JSON.stringify({
                        reason: cancellationReason
                    })
                }
            );

            showMessage(
                myReservationsMessage,
                "Reservation #" + id + " was cancelled.",
                true
            );

            await loadMyReservations();
            await loadFacilities();
        } catch (error) {
            showMessage(
                myReservationsMessage,
                error.message,
                false
            );

            setBusy(
                button,
                false,
                "Cancelling...",
                "Cancel"
            );
        }
    }

    /* =========================
       ADMIN RESERVATIONS
    ========================= */

    async function loadAdminReservations() {
        if (!state.user || state.user.role !== "ADMIN") {
            return;
        }

        try {
            const reservations = await apiJson(
                "/api/reservations"
            );

            renderAdminReservations(reservations);

        } catch (error) {
            adminReservations.replaceChildren();

            showMessage(
                adminMessage,
                error.message,
                false
            );
        }
    }

    function renderAdminReservations(reservations) {
        adminReservations.replaceChildren();

        if (reservations.length === 0) {
            const empty = document.createElement("p");

            empty.className = "muted";
            empty.textContent =
                "There are no reservation requests yet.";

            adminReservations.appendChild(empty);
            return;
        }

        const table = document.createElement("table");

        table.className = "admin-table";

        const head = document.createElement("thead");
        const headRow = document.createElement("tr");

        [
            "Requester",
            "Facility",
            "When",
            "Purpose",
            "Status",
            "Cancellation reason",
            "Actions"
        ].forEach(function (label) {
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

            row.appendChild(cell(
                formatDateTime(reservation.startTime) +
                " – " +
                formatTime(reservation.endTime)
            ));

            row.appendChild(cell(reservation.purpose));

            const statusCell = document.createElement("td");
            const status = document.createElement("span");

            status.className =
                "status-badge status-" +
                reservation.status.toLowerCase();

            status.textContent = reservation.status;

            statusCell.appendChild(status);
            row.appendChild(statusCell);

            row.appendChild(
                cell(reservation.cancellationReason || "—")
            );

            const actions = document.createElement("td");

            actions.className = "actions-cell";

            if (reservation.status === "PENDING") {
                const approveButton =
                    document.createElement("button");

                approveButton.type = "button";
                approveButton.className = "btn btn-small";
                approveButton.textContent = "Approve";

                approveButton.addEventListener("click", function () {
                    approveReservation(
                        reservation.id,
                        approveButton
                    );
                });

                const reasonInput = document.createElement("input");

                reasonInput.type = "text";
                reasonInput.className = "reject-input";
                reasonInput.placeholder = "Rejection reason";
                reasonInput.maxLength = 1000;

                const rejectButton =
                    document.createElement("button");

                rejectButton.type = "button";
                rejectButton.className =
                    "btn btn-small btn-danger";

                rejectButton.textContent = "Reject";

                rejectButton.addEventListener("click", function () {
                    rejectReservation(
                        reservation.id,
                        reasonInput.value.trim(),
                        rejectButton
                    );
                });

                actions.append(
                    approveButton,
                    reasonInput,
                    rejectButton
                );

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
        if (!state.user || state.user.role !== "ADMIN") {
            return;
        }

        setBusy(
            button,
            true,
            "Approving...",
            "Approve"
        );

        try {
            await apiJson(
                "/api/reservations/" + id + "/approve",
                {
                    method: "POST"
                }
            );

            showMessage(
                adminMessage,
                "Reservation #" + id + " approved.",
                true
            );

            await loadAdminReservations();

        } catch (error) {
            showMessage(
                adminMessage,
                error.message,
                false
            );

            setBusy(
                button,
                false,
                "Approving...",
                "Approve"
            );
        }
    }

    async function rejectReservation(id, reason, button) {
        if (!state.user || state.user.role !== "ADMIN") {
            return;
        }

        if (!reason) {
            showMessage(
                adminMessage,
                "Enter a rejection reason first.",
                false
            );
            return;
        }

        if (reason.length > 1000) {
            showMessage(
                adminMessage,
                "The rejection reason cannot exceed 1000 characters.",
                false
            );
            return;
        }

        setBusy(
            button,
            true,
            "Rejecting...",
            "Reject"
        );

        try {
            await apiJson(
                "/api/reservations/" + id + "/reject",
                {
                    method: "POST",
                    body: JSON.stringify({
                        reason: reason
                    })
                }
            );

            showMessage(
                adminMessage,
                "Reservation #" + id + " rejected.",
                true
            );

            await loadAdminReservations();

        } catch (error) {
            showMessage(
                adminMessage,
                error.message,
                false
            );

            setBusy(
                button,
                false,
                "Rejecting...",
                "Reject"
            );
        }
    }

    /* =========================
       ADMIN FACULTY ACCOUNT MANAGEMENT
    ========================= */

    async function handleFacultyCreate(event) {
        event.preventDefault();

        if (!state.user || state.user.role !== "ADMIN") {
            showMessage(
                facultyMessage,
                "You do not have permission to create faculty accounts.",
                false
            );
            return;
        }

        const fullName = facultyName.value.trim();
        const email = facultyEmail.value.trim();
        const password = facultyPassword.value;

        if (!fullName || !email || !password) {
            showMessage(
                facultyMessage,
                "Please complete all fields.",
                false
            );
            return;
        }

        if (password.length < 8 || password.length > 72) {
            showMessage(
                facultyMessage,
                "Password must be between 8 and 72 characters.",
                false
            );
            return;
        }

        setBusy(
            facultyButton,
            true,
            "Creating account...",
            "Create Faculty Account"
        );

        showMessage(
            facultyMessage,
            "Creating faculty account...",
            true
        );

        try {
            const faculty = await apiJson("/api/users/faculty", {
                method: "POST",
                body: JSON.stringify({
                    fullName: fullName,
                    email: email,
                    password: password
                })
            });

            facultyForm.reset();

            showMessage(
                facultyMessage,
                "Faculty account successfully created for " +
                    faculty.fullName + " (" + faculty.email + ").",
                true
            );

        } catch (error) {
            showMessage(
                facultyMessage,
                error.message,
                false
            );

        } finally {
            setBusy(
                facultyButton,
                false,
                "Creating account...",
                "Create Faculty Account"
            );
        }
    }

    /* =========================
       ADMIN FACILITY MANAGEMENT
    ========================= */

    function renderAdminFacilities() {
        adminFacilities.replaceChildren();

        if (!state.user || state.user.role !== "ADMIN") {
            return;
        }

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

            details.textContent =
                facility.type + " · " +
                facility.location + " · " +
                facility.capacity + " people · " +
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
            deleteButton.className =
                "btn btn-small btn-danger";

            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", function () {
                deleteFacility(facility, deleteButton);
            });

            item.append(
                title,
                details,
                toggleButton,
                deleteButton
            );

            adminFacilities.appendChild(item);
        });
    }

    async function toggleFacility(facility, button) {
        if (!state.user || state.user.role !== "ADMIN") {
            return;
        }

        setBusy(
            button,
            true,
            "Saving...",
            "Save"
        );

        try {
            await apiJson(
                "/api/facilities/" + facility.id,
                {
                    method: "PUT",
                    body: JSON.stringify({
                        name: facility.name,
                        description: facility.description,
                        type: facility.type,
                        location: facility.location,
                        capacity: facility.capacity,
                        available: !facility.available
                    })
                }
            );

            await loadFacilities();

        } catch (error) {
            showMessage(
                facilityMessage,
                error.message,
                false
            );

            setBusy(
                button,
                false,
                "Saving...",
                "Save"
            );
        }
    }

    async function deleteFacility(facility, button) {
        if (!state.user || state.user.role !== "ADMIN") {
            return;
        }

        if (!window.confirm("Delete " + facility.name + "?")) {
            return;
        }

        setBusy(
            button,
            true,
            "Deleting...",
            "Delete"
        );

        try {
            await apiJson(
                "/api/facilities/" + facility.id,
                {
                    method: "DELETE"
                }
            );

            showMessage(
                facilityMessage,
                facility.name + " was deleted.",
                true
            );

            await loadFacilities();

        } catch (error) {
            showMessage(
                facilityMessage,
                error.message,
                false
            );

            setBusy(
                button,
                false,
                "Deleting...",
                "Delete"
            );
        }
    }

    async function handleFacilityCreate(event) {
        event.preventDefault();

        if (!state.user || state.user.role !== "ADMIN") {
            return;
        }

        const payload = {
            name: facilityName.value.trim(),
            type: facilityType.value.trim(),
            description: facilityDescription.value.trim(),
            location: facilityLocation.value.trim(),
            capacity: Number(facilityCapacity.value)
        };

        if (
            !payload.name ||
            !payload.type ||
            !payload.description ||
            !payload.location ||
            !payload.capacity
        ) {
            showMessage(
                facilityMessage,
                "Please complete all fields.",
                false
            );
            return;
        }

        setBusy(
            facilityButton,
            true,
            "Adding...",
            "Add Facility"
        );

        showMessage(facilityMessage, "", true);

        try {
            const facility = await apiJson(
                "/api/facilities",
                {
                    method: "POST",
                    body: JSON.stringify(payload)
                }
            );

            facilityForm.reset();

            showMessage(
                facilityMessage,
                facility.name + " was added.",
                true
            );

            await loadFacilities();
            await loadAdminReservations();

        } catch (error) {
            showMessage(
                facilityMessage,
                error.message,
                false
            );

        } finally {
            setBusy(
                facilityButton,
                false,
                "Adding...",
                "Add Facility"
            );
        }
    }

    /* =========================
       SMALL HELPERS
    ========================= */

    function cell(value) {
        const td = document.createElement("td");

        td.textContent =
            value === undefined || value === null
                ? ""
                : value;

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

        button.textContent = busy
            ? busyLabel
            : idleLabel;
    }

    function showMessage(element, message, success) {
        if (!element) {
            return;
        }

        element.textContent = message;

        element.classList.toggle(
            "message-success",
            Boolean(success)
        );

        element.classList.toggle(
            "message-error",
            !success
        );
    }
});
