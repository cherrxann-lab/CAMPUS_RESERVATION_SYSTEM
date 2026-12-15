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

    const navLoginLink = byId("navLoginLink");
    const navUserBox = byId("navUserBox");
    const navUserName = byId("navUserName");
    const navLogoutButton = byId("navLogoutButton");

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

    const myReservationsSection = byId("my-reservations");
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
    const notificationCount = byId("notificationCount");
    const notificationsList = byId("notificationsList");

    const facilityForm = byId("facilityForm");
    const facilityName = byId("facilityName");
    const facilityType = byId("facilityType");
    const facilityDescription = byId("facilityDescription");
    const facilityLocation = byId("facilityLocation");
    const facilityCapacity = byId("facilityCapacity");
    const facilityButton = byId("facilityButton");
    const facilityMessage = byId("facilityMessage");

    const today = new Date();
    const localToday = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    reservationDate.min = localToday;

    start();

    async function start() {
        bindEvents();
        await ensureCsrfToken();
        await loadSession();
        await loadFacilities();
        initCampusMap();
    }

    function bindEvents() {
        loginForm.addEventListener("submit", handleLogin);
        registerForm.addEventListener("submit", handleRegister);
        navLogoutButton.addEventListener("click", handleLogout);
        reservationForm.addEventListener("submit", handleReservation);
        facilityForm.addEventListener("submit", handleFacilityCreate);
        applyFilters.addEventListener("click", function () {
            loadFacilities(true);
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
        filterBuilding.addEventListener("change", function () {
            populateRoomDropdown(filterBuilding.value);
        });

        if (adminTabs) {
            adminTabs.addEventListener("click", function (event) {
                const button = event.target.closest(".admin-tab");
                if (!button) return;
                const tab = button.getAttribute("data-tab");
                document.querySelectorAll(".admin-tab").forEach(function (b) {
                    b.classList.toggle("active", b === button);
                });
                adminPanelOverview.hidden = tab !== "overview";
                adminPanelReservations.hidden = tab !== "reservations";
                adminPanelFacilities.hidden = tab !== "facilities";
                adminPanelUsers.hidden = tab !== "users";
                if (tab === "users") loadAdminUsers();
            });
        }

        if (facultyForm) {
            facultyForm.addEventListener("submit", handleCreateFaculty);
        }
        notificationBell.addEventListener("click", function () {
            document.getElementById("my-reservations").scrollIntoView();
        });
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
            body: settings.body
        });

        const payload = await readJson(response);

        if (response.status === 401 && !settings.authenticationRequest) {
            handleSessionExpired();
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

    // A 401 on any normal request means the session ended server-side.
    function handleSessionExpired() {
        state.user = null;
        renderSession();
        showMessage(
            loginMessage,
            "Your session has expired. Please log in again.",
            false
        );
        document.getElementById("account").scrollIntoView();
    }

    function renderSession() {
        const user = state.user;
        const isAdmin = Boolean(user && user.role === "ADMIN");

        navLoginLink.hidden = Boolean(user);
        navUserBox.hidden = !user;
        navUserName.textContent = user ? user.fullName : "";

        authPanels.hidden = Boolean(user);
        signedInCard.hidden = !user;

        if (user) {
            accountTitle.textContent = "Welcome back, " + user.fullName;
            accountDescription.textContent =
                "Your reservations are linked to this account.";
            signedInName.textContent = user.fullName;
            signedInEmail.textContent = user.email;
            signedInRole.textContent = user.role;
        } else {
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

        notificationBell.hidden = !user;

        adminSection.hidden = !isAdmin;
        adminLink.hidden = !isAdmin;

        if (user) {
            loadMyReservations();
            loadNotifications();

            if (isAdmin) {
                loadAdminReservations();
                renderAdminFacilities();
                loadAnalytics();
                loadAdminStats();
                loadAdminUsers();
            }
        } else {
            myReservationsList.replaceChildren();
            adminReservations.replaceChildren();
            adminFacilities.replaceChildren();
            adminStats.replaceChildren();
            adminUsers.replaceChildren();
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
                body: JSON.stringify({ email: email, password: password })
            });

            state.user = user;
            loginForm.reset();
            await ensureCsrfToken();
            renderSession();
            showMessage(loginMessage, "", true);
            showMessage(
                formMessage,
                "Signed in as " + user.fullName + ". You can book a facility now.",
                true
            );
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
            showMessage(registerMessage, "", true);
            showMessage(
                formMessage,
                "Welcome, " + user.fullName + "! Your account is ready.",
                true
            );
        } catch (error) {
            showMessage(registerMessage, error.message, false);
        } finally {
            setBusy(registerButton, false, "Creating...", "Create account");
        }
    }

    async function handleLogout() {
        try {
            await apiJson("/api/auth/logout", { method: "POST" });
        } catch (error) {
            // Even if the request failed the local state is cleared below.
            console.error("Logout error:", error);
        }

        state.user = null;
        await ensureCsrfToken();
        renderSession();
        showMessage(loginMessage, "You have been logged out.", true);
        document.getElementById("account").scrollIntoView();
    }

    /* ===== FACILITIES ===== */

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
            displayFacilities(facilities);
            populateFacilityDropdown(facilities);
            if (!filtered) populateBuildingAndRoomDropdowns();

            if (state.user && state.user.role === "ADMIN") {
                renderAdminFacilities();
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
                try {
                    const data = await apiJson(
                        "/api/facilities/" + facility.id + "/availability"
                    );
                    const count = (data.bookedSlots || []).length;
                    alert(facility.name + " on " + data.date +
                        ": " + count + " booked slot(s).");
                } catch (error) {
                    alert(error.message);
                }
            });

            const reserveLink = document.createElement("a");
            reserveLink.href = state.user ? "#reservation" : "#account";
            reserveLink.textContent = state.user
                ? "Reserve this facility →"
                : "Log in to reserve →";

            reserveLink.addEventListener("click", function () {
                if (!state.user) {
                    return;
                }

                facilitySelect.value = String(facility.id);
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
    function initCampusMap() {
        const container = byId("campusMap");
        if (!container || typeof L === "undefined") return;
        if (container._leaflet_id) return;

        // Campus center (replace with your real campus coordinates).
        const center = [14.5995, 120.9842];
        const map = L.map(container).setView(center, 17);

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: "&copy; OpenStreetMap contributors"
        }).addTo(map);

        const buildings = [
            { name: "Main Building", coords: [14.5997, 120.9840] },
            { name: "Computer Lab", coords: [14.5993, 120.9845] },
            { name: "Library", coords: [14.6000, 120.9848] },
            { name: "Gymnasium", coords: [14.5990, 120.9838] },
            { name: "Canteen", coords: [14.5998, 120.9835] }
        ];

        buildings.forEach(function (b) {
            L.marker(b.coords).addTo(map)
                .bindPopup("<strong>" + b.name + "</strong>");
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

        if (!selectedFacility || !selectedDate || !startValue || !endValue ||
            !purpose) {
            showMessage(formMessage, "Please complete all fields.", false);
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
                    purpose: purpose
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
                try {
                    await apiJson("/api/reservations/" + reservation.id + "/checkin", {
                        method: "POST"
                    });
                    showMessage(myReservationsMessage, "Checked in.", true);
                    await loadMyReservations();
                } catch (error) {
                    showMessage(myReservationsMessage, error.message, false);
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
            renderNotifications(list);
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
                    await apiJson("/api/notifications/" + n.id + "/read", {
                        method: "POST"
                    });
                    await loadNotifications();
                });
                item.appendChild(btn);
            }

            notificationsList.appendChild(item);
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
            const approved = reservations.filter(function (r) { return r.status === "APPROVED"; }).length;
            const cards = [
                { label: "Facilities", value: facilities.length },
                { label: "Pending", value: pending },
                { label: "Approved", value: approved },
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
                adminStats.appendChild(card);
            });
        } catch (error) {
            // ignore
        }
    }

    async function loadAdminUsers() {
        adminUsers.replaceChildren();
        try {
            const users = await apiJson("/api/users");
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
            ["Name", "Email", "Role", "Actions"].forEach(function (label) {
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
                ["STUDENT", "FACULTY", "ADMIN"].forEach(function (r) {
                    const opt = document.createElement("option");
                    opt.value = r;
                    opt.textContent = r;
                    if (u.role === r) opt.selected = true;
                    select.appendChild(opt);
                });
                select.addEventListener("change", async function () {
                    try {
                        await apiJson("/api/users/" + u.id + "/role", {
                            method: "PUT",
                            body: JSON.stringify({ role: select.value })
                        });
                        showMessage(userMessage, "Role updated.", true);
                    } catch (error) {
                        showMessage(userMessage, error.message, false);
                    }
                });
                roleCell.appendChild(select);
                row.appendChild(roleCell);
                const actions = document.createElement("td");
                const del = document.createElement("button");
                del.type = "button";
                del.className = "btn btn-small btn-danger";
                del.textContent = "Delete";
                del.addEventListener("click", async function () {
                    if (!confirm("Delete " + u.email + "?")) return;
                    try {
                        await apiJson("/api/users/" + u.id, { method: "DELETE" });
                        showMessage(userMessage, "User deleted.", true);
                        await loadAdminUsers();
                        await loadAdminStats();
                    } catch (error) {
                        showMessage(userMessage, error.message, false);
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

        if (reservations.length === 0) {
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

        ["Requester", "Facility", "When", "Purpose", "Status", "Actions"]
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

            row.appendChild(cell(reservation.userName));
            row.appendChild(cell(reservation.facilityName));
            row.appendChild(cell(
                formatDateTime(reservation.startTime) + " – " +
                formatTime(reservation.endTime)
            ));
            row.appendChild(cell(reservation.purpose));

            const statusCell = document.createElement("td");
            const status = document.createElement("span");
            status.className = "status-badge status-" +
                reservation.status.toLowerCase();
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

                actions.append(approveButton, reasonInput, rejectButton);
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
        } catch (error) {
            showMessage(adminMessage, error.message, false);
            setBusy(button, false, "Rejecting...", "Reject");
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
                    available: !facility.available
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

        const payload = {
            name: facilityName.value.trim(),
            type: facilityType.value.trim(),
            description: facilityDescription.value.trim(),
            location: facilityLocation.value.trim(),
            capacity: Number(facilityCapacity.value)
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
