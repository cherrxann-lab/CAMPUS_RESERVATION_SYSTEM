document.addEventListener("DOMContentLoaded", function () {
    const CA = window.CampusAdmin;
    if (!CA) return;

    const byId = CA.byId;
    const state = CA.state;
    const apiJson = CA.apiJson;

    const admin = {
        activeUserId: null,
        activeTab: "dashboard",
        facilities: [],
        facilityOverview: null,
        users: [],
        userPage: 1,
        userPageSize: 8,
        reservations: []
    };

    const TAB_META = {
        dashboard: {
            title: "Dashboard",
            description: "Overview of campus reservations and room availability.",
            search: "Search recent reservations or rooms..."
        },
        reservations: {
            title: "Reservations",
            description: "Review, approve, and manage booking requests.",
            search: "Search requester or facility..."
        },
        facilities: {
            title: "Facilities Management",
            description: "Manage campus rooms, availability, and facility information.",
            search: "Search room name or ID..."
        },
        users: {
            title: "User Management",
            description: "Manage registered students, faculty, staff, and administrators.",
            search: "Search users by name or email..."
        },
        campusmap: {
            title: "Campus Map",
            description: "Browse campus buildings and locate rooms.",
            search: "Search campus map..."
        },
        reports: {
            title: "Reports",
            description: "Analyze reservation trends and facility usage.",
            search: "Search reports..."
        },
        calendar: {
            title: "My Calendar",
            description: "View your reservations on a calendar.",
            search: "Search calendar..."
        },
        maintenance: {
            title: "Maintenance",
            description: "Schedule and track room maintenance.",
            search: "Search maintenance..."
        },
        audit: {
            title: "Audit Logs",
            description: "Review administrative actions.",
            search: "Search audit logs..."
        },
        settings: {
            title: "Settings",
            description: "Configure booking policies and system preferences.",
            search: "Search settings..."
        },
        profile: {
            title: "Profile",
            description: "Update your name, email, or password.",
            search: ""
        }
    };

    const PANEL_IDS = {
        dashboard: "adminPanelDashboard",
        reservations: "adminPanelReservations",
        facilities: "adminPanelFacilities",
        users: "adminPanelUsers",
        campusmap: "adminPanelCampusMap",
        reports: "adminPanelReports",
        calendar: "adminPanelCalendar",
        maintenance: "adminPanelMaintenance",
        audit: "adminPanelAudit",
        settings: "adminPanelSettings",
        profile: "adminPanelProfile"
    };

    const ROLE_LABELS = {
        STUDENT: "Student",
        FACULTY: "Faculty / Teacher",
        STAFF: "Staff",
        DEPARTMENT_COORDINATOR: "Department Coordinator",
        ADMIN: "Administrator"
    };

    const STATUS_LABELS = {
        AVAILABLE: "Available",
        RESERVED: "Reserved",
        IN_USE: "Currently In Use",
        UNDER_MAINTENANCE: "Under Maintenance",
        UNAVAILABLE: "Unavailable"
    };

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }

    function addCell(row, text) {
        const td = el("td");
        if (text instanceof Node) td.appendChild(text);
        else td.textContent = text === undefined || text === null ? "—" : text;
        row.appendChild(td);
        return td;
    }

    function roleLabel(role) {
        return ROLE_LABELS[role] || role || "—";
    }

    function prettyLabel(value) {
        const raw = String(value || "Other").replace(/[_-]/g, " ").trim().toLowerCase();
        return raw.replace(/\b\w/g, function (ch) { return ch.toUpperCase(); });
    }

    function localDateKey(date) {
        const d = date instanceof Date ? date : new Date(date);
        return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0")
            + "-" + String(d.getDate()).padStart(2, "0");
    }

    function formatDate(value) {
        if (!value) return "—";
        let d;
        if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            const parts = value.split("-").map(Number);
            d = new Date(parts[0], parts[1] - 1, parts[2]);
        } else {
            d = new Date(value);
        }
        if (Number.isNaN(d.getTime())) return "—";
        return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    }

    function formatShortDateTime(value) {
        if (!value) return "—";
        const d = new Date(value);
        if (Number.isNaN(d.getTime())) return "—";
        return d.toLocaleDateString(undefined, { month: "short", day: "numeric" })
            + ", " + d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    }

    function debounce(fn, delay) {
        let timer = null;
        return function () {
            const args = arguments;
            window.clearTimeout(timer);
            timer = window.setTimeout(function () { fn.apply(null, args); }, delay || 200);
        };
    }

    function roomStatusClass(status) {
        return "room-status room-status-" + String(status || "UNAVAILABLE").toLowerCase().replace(/_/g, "-");
    }

    function roomStatusBadge(status, label) {
        const badge = el("span", roomStatusClass(status), label || STATUS_LABELS[status] || status || "Unknown");
        return badge;
    }

    function openModal(id) {
        const modal = byId(id);
        if (!modal) return;
        modal.hidden = false;
        document.body.classList.add("admin-modal-open");
    }

    function closeModal(id) {
        const modal = byId(id);
        if (!modal) return;
        modal.hidden = true;
        if (!document.querySelector(".admin-modal:not([hidden])")) {
            document.body.classList.remove("admin-modal-open");
        }
    }

    function closeAllModals() {
        document.querySelectorAll(".admin-modal").forEach(function (modal) {
            modal.hidden = true;
        });
        document.body.classList.remove("admin-modal-open");
    }

    /* ===== SIDEBAR / LAYOUT ===== */

    function applySidebarState() {
        let collapsed = false;
        try { collapsed = localStorage.getItem("campusAdminSidebarCollapsed") === "true"; } catch (e) {}
        document.body.classList.toggle("admin-sidebar-collapsed", collapsed);
        updateSidebarToggleLabel();
    }

    function updateSidebarToggleLabel() {
        const btn = byId("adminSidebarCollapse");
        if (!btn) return;
        const collapsed = document.body.classList.contains("admin-sidebar-collapsed");
        btn.setAttribute("aria-label", collapsed ? "Expand sidebar" : "Collapse sidebar");
        btn.title = collapsed ? "Expand sidebar" : "Collapse sidebar";
    }

    function openMobileSidebar(open) {
        document.body.classList.toggle("admin-sidebar-open", open);
        const toggle = byId("adminSidebarToggle");
        if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    function updateSidebarUser() {
        const node = byId("adminSidebarUser");
        if (!node) return;
        const user = state.user;
        node.textContent = user && user.fullName ? user.fullName : "Administrator";
    }

    async function loadAdminProfile() {
        const user = state.user;
        if (!user) return;
        const name = byId("adminProfileName");
        const email = byId("adminProfileEmail");
        if (name) name.value = user.fullName || "";
        if (email) email.value = user.email || "";
        const cur = byId("adminProfileCurrentPassword");
        const nw = byId("adminProfileNewPassword");
        if (cur) cur.value = "";
        if (nw) nw.value = "";
        loadAdminProfilePhoto();
    }

    async function handleAdminProfileSubmit(event) {
        event.preventDefault();
        const msg = byId("adminProfileMessage");
        const btn = byId("adminProfileButton");
        const payload = {
            fullName: (byId("adminProfileName").value || "").trim(),
            email: (byId("adminProfileEmail").value || "").trim(),
            currentPassword: byId("adminProfileCurrentPassword").value || "",
            newPassword: (byId("adminProfileNewPassword").value || "").trim() || null
        };
        if (btn) btn.disabled = true;
        if (msg) msg.textContent = "";
        try {
            const updated = await apiJson("/api/auth/profile", {
                method: "PUT",
                body: JSON.stringify(payload)
            });
            if (state && typeof state.setUser === "function") state.setUser(updated);
            else if (state) state.user = updated;
            updateSidebarUser();
            if (msg) { msg.textContent = "Profile saved."; msg.className = "form-message success"; }
        } catch (err) {
            if (msg) { msg.textContent = (err && err.message) ? err.message : "Could not save profile."; msg.className = "form-message error"; }
        } finally {
            if (btn) btn.disabled = false;
        }
    }

    async function loadAdminProfilePhoto() {
        try {
            const res = await apiJson("/api/auth/profile/photo");
            const data = res && res.photoData ? res.photoData : "";
            const preview = byId("adminProfilePhotoPreview");
            const placeholder = byId("adminProfilePhotoPlaceholder");
            if (data) {
                if (preview) { preview.src = data; preview.hidden = false; }
                if (placeholder) placeholder.hidden = true;
            } else {
                if (preview) { preview.src = ""; preview.hidden = true; }
                if (placeholder) placeholder.hidden = false;
            }
        } catch (e) {
            const preview = byId("adminProfilePhotoPreview");
            const placeholder = byId("adminProfilePhotoPlaceholder");
            if (preview) { preview.src = ""; preview.hidden = true; }
            if (placeholder) placeholder.hidden = false;
        }
    }

    function handleAdminProfilePhotoFile() {
        const input = byId("adminProfilePhotoInput");
        const file = input && input.files && input.files[0];
        if (!file) return;
        const msg = byId("adminProfilePhotoMessage");
        if (file.size > 2 * 1024 * 1024) {
            if (msg) { msg.textContent = "Photo must be 2 MB or smaller."; msg.className = "form-message error"; }
            input.value = "";
            return;
        }
        const reader = new FileReader();
        reader.onload = async function () {
            const dataUrl = reader.result;
            const preview = byId("adminProfilePhotoPreview");
            const placeholder = byId("adminProfilePhotoPlaceholder");
            if (preview) { preview.src = dataUrl; preview.hidden = false; }
            if (placeholder) placeholder.hidden = true;
            try {
                await apiJson("/api/auth/profile/photo", {
                    method: "PUT",
                    body: JSON.stringify({ photoData: dataUrl })
                });
                if (msg) { msg.textContent = "Photo updated."; msg.className = "form-message success"; }
            } catch (err) {
                if (msg) { msg.textContent = (err && err.message) ? err.message : "Could not update photo."; msg.className = "form-message error"; }
            }
        };
        reader.readAsDataURL(file);
    }

    async function removeAdminProfilePhoto() {
        const msg = byId("adminProfilePhotoMessage");
        try {
            await apiJson("/api/auth/profile/photo", { method: "DELETE" });
            const preview = byId("adminProfilePhotoPreview");
            const placeholder = byId("adminProfilePhotoPlaceholder");
            if (preview) { preview.src = ""; preview.hidden = true; }
            if (placeholder) placeholder.hidden = false;
            if (msg) { msg.textContent = "Photo removed."; msg.className = "form-message success"; }
        } catch (err) {
            if (msg) { msg.textContent = (err && err.message) ? err.message : "Could not remove photo."; msg.className = "form-message error"; }
        }
    }

    function switchAdminTab(tab, syncHash) {
        const key = TAB_META[tab] ? tab : "dashboard";
        admin.activeTab = key;
        if (syncHash !== false) {
            const newHash = "#admin-" + key;
            if (window.location.hash !== newHash) {
                try { history.replaceState(null, "", newHash); } catch (e) { window.location.hash = newHash; }
            }
        }
        document.querySelectorAll(".admin-nav-item").forEach(function (item) {
            const active = item.getAttribute("data-tab") === key;
            item.classList.toggle("active", active);
            item.setAttribute("aria-current", active ? "page" : "false");
        });
        Object.keys(PANEL_IDS).forEach(function (name) {
            const panel = byId(PANEL_IDS[name]);
            if (panel) panel.hidden = name !== key;
        });
        const title = byId("adminPageTitle");
        const description = byId("adminPageDescription");
        const search = byId("adminSearch");
        if (title) title.textContent = TAB_META[key].title;
        if (description) description.textContent = TAB_META[key].description;
        if (search) {
            search.placeholder = TAB_META[key].search;
            if (key === "users" && byId("userSearch")) search.value = byId("userSearch").value;
            else if (key === "facilities" && byId("facilitySearch")) search.value = byId("facilitySearch").value;
            else if (key === "reservations" && byId("resSearch")) search.value = byId("resSearch").value;
            else if (key !== "dashboard") search.value = "";
        }
        openMobileSidebar(false);

        if (key === "dashboard") loadDashboard();
        else if (key === "reservations") loadReservations();
        else if (key === "facilities") loadFacilityStatuses();
        else if (key === "users") loadUsers();
        else if (key === "campusmap") CA.initAdminMap();
        else if (key === "reports") loadReports();
        else if (key === "calendar") CA.loadCalendar();
        else if (key === "maintenance") CA.loadMaintenance();
        else if (key === "audit") CA.loadAuditLog();
        else if (key === "settings") { CA.loadSettings(); CA.loadSettingsFromDb(); }
        else if (key === "profile") loadAdminProfile();
    }

    /* ===== HEADER NOTIFICATIONS ===== */

    function hideHeaderNotifications() {
        const dropdown = byId("headerNotifDropdown");
        if (dropdown) dropdown.hidden = true;
    }

    function toggleHeaderNotifications() {
        const dropdown = byId("headerNotifDropdown");
        if (!dropdown) return;
        const willOpen = dropdown.hidden;
        dropdown.hidden = !willOpen;
        if (willOpen) {
            CA.loadNotifications();
        }
    }

    /* ===== DASHBOARD ===== */

    function statCard(label, value, iconName, accent) {
        const card = el("div", "stat-card" + (accent ? " " + accent : ""));
        const icon = el("span", "stat-card-icon");
        icon.innerHTML = iconName;
        const body = el("div", "stat-card-body");
        body.appendChild(el("div", "stat-value", value === undefined || value === null ? 0 : value));
        body.appendChild(el("div", "stat-label", label));
        card.append(icon, body);
        return card;
    }

    async function updateDashboardStats() {
        const container = byId("adminStats");
        if (!container) return;
        try {
            const s = await apiJson("/api/admin/dashboard");
            container.replaceChildren();
            const cards = [
                ["Total Reservations", s.totalReservations, '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>', "stat-accent-green"],
                ["Pending Reservations", s.pendingReservations, '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>', "stat-accent-amber"],
                ["Approved Reservations", s.approvedReservations, '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6"/></svg>', "stat-accent-mint"],
                ["Rejected Reservations", s.rejectedReservations, '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/></svg>', "stat-accent-red"],
                ["Cancelled Reservations", s.cancelledReservations, '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>', "stat-accent-gray"],
                ["Total Users", s.totalUsers, '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>', "stat-accent-blue"],
                ["Total Rooms", s.totalRooms, '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 21V5l8-3v19"/><path d="M12 8h8v13"/><path d="M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2"/></svg>', "stat-accent-green"],
                ["Available Rooms", s.availableRooms, '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="m5 12 4 4L19 6"/></svg>', "stat-accent-mint"],
                ["Currently In Use", s.currentlyInUse, '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>', "stat-accent-orange"],
                ["Under Maintenance / Unavailable", s.maintenanceUnavailable, '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z"/></svg>', "stat-accent-red"]
            ];
            cards.forEach(function (item) {
                container.appendChild(statCard(item[0], item[1], item[2], item[3]));
            });
        } catch (error) {
            container.replaceChildren(el("p", "muted", "Unable to load dashboard statistics."));
        }
    }

    function createOrReplaceChart(property, canvas, config) {
        if (!canvas || typeof Chart === "undefined") return;
        if (window[property]) window[property].destroy();
        window[property] = new Chart(canvas, config);
    }

    async function renderTrendsChart(reservations) {
        const canvas = byId("trendsChart");
        if (!canvas || typeof Chart === "undefined") return;
        const days = [];
        const labels = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            days.push(localDateKey(d));
            labels.push(d.toLocaleDateString(undefined, { weekday: "short" }));
        }
        const totals = days.map(function (day) {
            return reservations.filter(function (r) { return (r.startTime || "").startsWith(day); }).length;
        });
        const pending = days.map(function (day) {
            return reservations.filter(function (r) {
                return (r.startTime || "").startsWith(day) && r.status === "PENDING";
            }).length;
        });
        const approved = days.map(function (day) {
            return reservations.filter(function (r) {
                return (r.startTime || "").startsWith(day) && r.status === "APPROVED";
            }).length;
        });
        createOrReplaceChart("_trendsChart", canvas, {
            type: "bar",
            data: {
                labels: labels,
                datasets: [
                    { label: "Total", data: totals, backgroundColor: "#2f8f5f", borderRadius: 6 },
                    { label: "Approved", data: approved, backgroundColor: "#57E6A1", borderRadius: 6 },
                    { label: "Pending", data: pending, backgroundColor: "#d4a017", borderRadius: 6 }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: { beginAtZero: true, ticks: { precision: 0 } }
                }
            }
        });
    }

    async function renderUtilizationChart(reservations, facilities, summary) {
        const canvas = byId("utilizationChart");
        const rateEl = byId("utilizationRate");
        if (rateEl) {
            const total = facilities.length;
            const available = summary && typeof summary.availableRooms === "number" ? summary.availableRooms : 0;
            const rate = total ? Math.round((available / total) * 100) : 0;
            rateEl.textContent = "Currently available: " + rate + "% (" + available + " of " + total + " rooms)";
        }
        if (!canvas || typeof Chart === "undefined") return;
        const facilityCategory = {};
        facilities.forEach(function (f) {
            facilityCategory[f.id] = prettyLabel(f.category || f.type || "Other");
        });
        const counts = {};
        reservations.forEach(function (r) {
            const category = facilityCategory[r.facilityId] || "Other";
            counts[category] = (counts[category] || 0) + 1;
        });
        let labels = Object.keys(counts);
        let data = Object.values(counts);
        if (labels.length === 0) {
            const categories = {};
            facilities.forEach(function (f) {
                const c = prettyLabel(f.category || f.type || "Other");
                categories[c] = (categories[c] || 0) + 1;
            });
            labels = Object.keys(categories);
            data = Object.values(categories);
        }
        createOrReplaceChart("_utilChart", canvas, {
            type: "doughnut",
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: ["#2f8f5f", "#57E6A1", "#174c38", "#d4a017", "#7c8a80", "#8dc9ac"],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: "bottom" } }
            }
        });
    }

    async function loadRecentReservations(reservations) {
        const container = byId("adminRecentReservations");
        if (!container) return;
        const query = (byId("adminSearch") && byId("adminSearch").value || "").trim().toLowerCase();
        let recent = reservations.slice().sort(function (a, b) {
            return new Date(b.createdAt || b.startTime) - new Date(a.createdAt || a.startTime);
        });
        if (query) {
            recent = recent.filter(function (r) {
                return (r.userName || "").toLowerCase().includes(query)
                    || (r.facilityName || "").toLowerCase().includes(query)
                    || String(r.id).includes(query);
            });
        }
        recent = recent.slice(0, 8);
        container.replaceChildren();
        if (recent.length === 0) {
            container.appendChild(el("p", "muted", "No reservation requests found."));
            return;
        }
        const table = el("table", "admin-table");
        const thead = el("thead");
        const headRow = el("tr");
        ["Requester", "Facility", "When", "Status"].forEach(function (label) {
            headRow.appendChild(el("th", "", label));
        });
        thead.appendChild(headRow);
        table.appendChild(thead);
        const tbody = el("tbody");
        recent.forEach(function (r) {
            const row = el("tr");
            addCell(row, r.userName || "—");
            addCell(row, r.facilityName || "—");
            addCell(row, formatShortDateTime(r.startTime) + " – " + CA.formatTime(r.endTime));
            const statusCell = el("td");
            statusCell.appendChild(el("span", "status-badge status-" + String(r.status || "").toLowerCase(), r.status || ""));
            row.appendChild(statusCell);
            tbody.appendChild(row);
        });
        table.appendChild(tbody);
        container.appendChild(table);
    }

    async function loadDashboardAvailability(facilities) {
        const container = byId("adminFacilityAvailability");
        if (!container) return;
        const query = (byId("adminSearch") && byId("adminSearch").value || "").trim().toLowerCase();
        let list = facilities.slice();
        if (query) {
            list = list.filter(function (f) {
                return (f.name || "").toLowerCase().includes(query)
                    || (f.roomId || "").toLowerCase().includes(query)
                    || (f.building || "").toLowerCase().includes(query);
            });
        }
        list = list.slice(0, 8);
        container.replaceChildren();
        if (list.length === 0) {
            container.appendChild(el("p", "muted", "No rooms found."));
            return;
        }
        list.forEach(function (f) {
            const item = el("div", "facility-avail-item");
            const name = el("span");
            name.textContent = f.name + (f.building ? " · " + f.building : "");
            item.append(name, roomStatusBadge(f.currentStatus, f.statusLabel));
            container.appendChild(item);
        });
    }

    async function loadDashboard() {
        await updateDashboardStats();
        try {
            const results = await Promise.all([
                apiJson("/api/reservations"),
                apiJson("/api/admin/facilities/status")
            ]);
            const reservations = results[0] || [];
            const overview = results[1] || { facilities: [] };
            admin.reservations = reservations;
            admin.facilityOverview = overview;
            admin.facilities = overview.facilities || [];
            await loadRecentReservations(reservations);
            await loadDashboardAvailability(admin.facilities);
            await renderTrendsChart(reservations);
            await renderUtilizationChart(reservations, admin.facilities, overview);
        } catch (error) {
            const recent = byId("adminRecentReservations");
            if (recent) recent.replaceChildren(el("p", "muted", "Unable to load dashboard data."));
        }
    }

    /* ===== RESERVATIONS ===== */

    function applyAdminDateScope(reservation) {
        const scope = byId("adminDateFilter") ? byId("adminDateFilter").value : "all";
        if (!scope || scope === "all" || scope === "custom") return true;
        const date = new Date(reservation.startTime);
        if (Number.isNaN(date.getTime())) return false;
        const now = new Date();
        if (scope === "today") {
            return localDateKey(date) === localDateKey(now);
        }
        if (scope === "week") {
            const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const day = (start.getDay() + 6) % 7;
            start.setDate(start.getDate() - day);
            const end = new Date(start);
            end.setDate(start.getDate() + 7);
            return date >= start && date < end;
        }
        if (scope === "month") {
            return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
        }
        return true;
    }

    function renderReservations() {
        const container = byId("adminReservations");
        if (!container) return;
        let list = admin.reservations.slice();
        const search = byId("resSearch") ? byId("resSearch").value.trim().toLowerCase() : "";
        const status = byId("resStatusFilter") ? byId("resStatusFilter").value : "";
        const date = byId("resDateFilter") ? byId("resDateFilter").value : "";
        if (search) {
            list = list.filter(function (r) {
                return (r.userName || "").toLowerCase().includes(search)
                    || (r.facilityName || "").toLowerCase().includes(search)
                    || (r.userEmail || "").toLowerCase().includes(search);
            });
        }
        if (status) list = list.filter(function (r) { return r.status === status; });
        if (date) list = list.filter(function (r) { return (r.startTime || "").startsWith(date); });
        list = list.filter(applyAdminDateScope);
        list.sort(function (a, b) { return new Date(b.startTime) - new Date(a.startTime); });

        container.replaceChildren();
        if (list.length === 0) {
            container.appendChild(el("p", "muted", "No reservation requests found."));
            return;
        }
        const table = el("table", "admin-table");
        const thead = el("thead");
        const hr = el("tr");
        ["ID", "Requester", "Email", "Facility", "When", "Attendees", "Submitted", "Status", "Actions"].forEach(function (label) {
            hr.appendChild(el("th", "", label));
        });
        thead.appendChild(hr);
        table.appendChild(thead);
        const tbody = el("tbody");
        list.forEach(function (r) {
            const row = el("tr");
            addCell(row, r.id);
            addCell(row, r.userName || "—");
            addCell(row, r.userEmail || "—");
            addCell(row, r.facilityName || "—");
            addCell(row, CA.formatDateTime(r.startTime) + " – " + CA.formatTime(r.endTime));
            addCell(row, r.attendees || 1);
            addCell(row, formatShortDateTime(r.createdAt));
            const statusCell = el("td");
            statusCell.appendChild(el("span", "status-badge status-" + String(r.status || "").toLowerCase(), r.status || ""));
            row.appendChild(statusCell);
            const actions = el("td", "actions-cell");
            if (r.status === "PENDING") {
                const approve = el("button", "btn btn-small btn-mint", "Approve");
                approve.type = "button";
                approve.addEventListener("click", function () { reservationAction("approve", r.id, null, approve); });
                const reason = el("input", "reject-input");
                reason.placeholder = "Rejection reason";
                const reject = el("button", "btn btn-small btn-danger", "Reject");
                reject.type = "button";
                reject.addEventListener("click", function () {
                    if (!reason.value.trim()) {
                        CA.showMessage(byId("adminMessage"), "Enter a rejection reason first.", false);
                        return;
                    }
                    reservationAction("reject", r.id, { reason: reason.value.trim() }, reject);
                });
                const changes = el("button", "btn btn-small btn-ghost", "Request changes");
                changes.type = "button";
                changes.addEventListener("click", function () {
                    const instructions = window.prompt("Instructions for requester:");
                    if (!instructions) return;
                    reservationAction("request-changes", r.id, { instructions: instructions }, changes);
                });
                actions.append(approve, reason, reject, changes);
            } else if (r.status === "APPROVED") {
                const checkin = el("button", "btn btn-small btn-mint", "Check in");
                checkin.type = "button";
                checkin.addEventListener("click", function () { reservationAction("checkin", r.id, null, checkin); });
                const complete = el("button", "btn btn-small btn-ghost", "Complete");
                complete.type = "button";
                complete.addEventListener("click", function () { reservationAction("checkout", r.id, null, complete); });
                const cancel = el("button", "btn btn-small btn-danger", "Cancel");
                cancel.type = "button";
                cancel.addEventListener("click", function () {
                    if (!window.confirm("Cancel reservation #" + r.id + "?")) return;
                    reservationAction("admin-cancel", r.id, { reason: "Cancelled by administrator." }, cancel);
                });
                actions.append(checkin, complete, cancel);
            } else if (r.status === "CHANGES_REQUESTED") {
                const approve = el("button", "btn btn-small btn-mint", "Approve");
                approve.type = "button";
                approve.addEventListener("click", function () { reservationAction("approve", r.id, null, approve); });
                actions.appendChild(approve);
            } else {
                actions.textContent = "—";
            }
            row.appendChild(actions);
            tbody.appendChild(row);
        });
        table.appendChild(tbody);
        container.appendChild(table);
    }

    async function loadReservations() {
        try {
            admin.reservations = await apiJson("/api/reservations") || [];
            renderReservations();
        } catch (error) {
            const container = byId("adminReservations");
            if (container) container.replaceChildren(el("p", "muted", error.message));
            CA.showMessage(byId("adminMessage"), error.message, false);
        }
    }

    async function reservationAction(action, id, payload, button) {
        const labels = {
            approve: ["Approving...", "Approve"],
            reject: ["Rejecting...", "Reject"],
            "request-changes": ["Sending...", "Request changes"],
            checkin: ["Checking in...", "Check in"],
            checkout: ["Completing...", "Complete"],
            "admin-cancel": ["Cancelling...", "Cancel"]
        };
        const label = labels[action] || ["Saving...", "Save"];
        CA.setBusy(button, true, label[0], label[1]);
        try {
            await apiJson("/api/reservations/" + id + "/" + action, {
                method: "POST",
                body: payload ? JSON.stringify(payload) : undefined
            });
            CA.showMessage(byId("adminMessage"), "Reservation #" + id + " updated.", true);
            await loadReservations();
            await updateDashboardStats();
            await loadFacilityStatuses();
            CA.loadNotifications();
        } catch (error) {
            CA.showMessage(byId("adminMessage"), error.message, false);
            CA.setBusy(button, false, label[0], label[1]);
        }
    }

    /* ===== USERS ===== */

    function filteredUsers() {
        let list = admin.users.slice();
        const search = byId("userSearch") ? byId("userSearch").value.trim().toLowerCase() : "";
        const role = byId("userRoleFilter") ? byId("userRoleFilter").value : "";
        const status = byId("userStatusFilter") ? byId("userStatusFilter").value : "";
        const sort = byId("userSort") ? byId("userSort").value : "name-asc";
        if (search) {
            list = list.filter(function (u) {
                return (u.fullName || "").toLowerCase().includes(search)
                    || (u.email || "").toLowerCase().includes(search)
                    || String(u.id).includes(search);
            });
        }
        if (role) list = list.filter(function (u) { return u.role === role; });
        if (status === "active") list = list.filter(function (u) { return u.active !== false; });
        if (status === "inactive") list = list.filter(function (u) { return u.active === false; });
        list.sort(function (a, b) {
            if (sort === "name-desc") return (b.fullName || "").localeCompare(a.fullName || "");
            if (sort === "date-desc") return new Date(b.createdAt || 0) - new Date(a.createdAt || 0) || b.id - a.id;
            if (sort === "date-asc") return new Date(a.createdAt || 0) - new Date(b.createdAt || 0) || a.id - b.id;
            return (a.fullName || "").localeCompare(b.fullName || "");
        });
        return list;
    }

    function renderPagination(container, page, totalPages, totalItems, onChange) {
        if (!container) return;
        container.replaceChildren();
        if (totalPages <= 1) return;
        const prev = el("button", "btn btn-small btn-ghost", "Previous");
        prev.type = "button";
        prev.disabled = page <= 1;
        prev.addEventListener("click", function () { onChange(page - 1); });
        container.appendChild(prev);
        for (let i = 1; i <= totalPages; i++) {
            const btn = el("button", "page-btn" + (i === page ? " active" : ""), String(i));
            btn.type = "button";
            btn.addEventListener("click", function () { onChange(i); });
            container.appendChild(btn);
        }
        const next = el("button", "btn btn-small btn-ghost", "Next");
        next.type = "button";
        next.disabled = page >= totalPages;
        next.addEventListener("click", function () { onChange(page + 1); });
        container.appendChild(next);
        container.appendChild(el("span", "pagination-info", "Page " + page + " of " + totalPages + " · " + totalItems + " users"));
    }

    function renderUsers() {
        const container = byId("adminUsers");
        if (!container) return;
        const list = filteredUsers();
        const total = list.length;
        const totalPages = Math.max(1, Math.ceil(total / admin.userPageSize));
        if (admin.userPage > totalPages) admin.userPage = totalPages;
        if (admin.userPage < 1) admin.userPage = 1;
        const start = (admin.userPage - 1) * admin.userPageSize;
        const pageItems = list.slice(start, start + admin.userPageSize);

        container.replaceChildren();
        if (pageItems.length === 0) {
            container.appendChild(el("p", "muted", "No users match these filters."));
        } else {
            const table = el("table", "admin-table");
            const thead = el("thead");
            const hr = el("tr");
            ["User ID", "Full Name", "Email Address", "Role", "Account Status", "Date Registered", "Actions"].forEach(function (label) {
                hr.appendChild(el("th", "", label));
            });
            thead.appendChild(hr);
            table.appendChild(thead);
            const tbody = el("tbody");
            pageItems.forEach(function (u) {
                const row = el("tr");
                addCell(row, "USR-" + String(u.id).padStart(4, "0"));
                const nameCell = el("td");
                nameCell.appendChild(el("strong", "", u.fullName || "—"));
                row.appendChild(nameCell);
                addCell(row, u.email || "—");
                const roleCell = el("td");
                roleCell.appendChild(el("span", "role-badge role-" + String(u.role || "").toLowerCase(), roleLabel(u.role)));
                row.appendChild(roleCell);
                const statusCell = el("td");
                statusCell.appendChild(el("span", "account-badge " + (u.active === false ? "account-inactive" : "account-active"), u.active === false ? "Inactive" : "Active"));
                row.appendChild(statusCell);
                addCell(row, formatDate(u.createdAt));
                const actions = el("td");
                const wrap = el("div", "row-actions");
                const viewBtn = el("button", "btn btn-small btn-ghost", "View");
                viewBtn.type = "button";
                viewBtn.addEventListener("click", function () { openUserDetails(u); });
                const editBtn = el("button", "btn btn-small btn-ghost", "Edit");
                editBtn.type = "button";
                editBtn.addEventListener("click", function () { openUserModal(u); });
                const toggleBtn = el("button", "btn btn-small btn-ghost", u.active === false ? "Activate" : "Deactivate");
                toggleBtn.type = "button";
                toggleBtn.addEventListener("click", function () { toggleUserActive(u, toggleBtn); });
                const delBtn = el("button", "btn btn-small btn-danger", "Delete");
                delBtn.type = "button";
                delBtn.addEventListener("click", function () { deleteUser(u, delBtn); });
                wrap.append(viewBtn, editBtn, toggleBtn, delBtn);
                actions.appendChild(wrap);
                row.appendChild(actions);
                tbody.appendChild(row);
            });
            table.appendChild(tbody);
            container.appendChild(table);
        }
        renderPagination(byId("userPagination"), admin.userPage, totalPages, total, function (page) {
            admin.userPage = page;
            renderUsers();
        });
    }

    async function loadUsers() {
        try {
            admin.users = await apiJson("/api/users") || [];
            renderUsers();
        } catch (error) {
            CA.showMessage(byId("userMessage"), error.message, false);
        }
    }

    function ensureRoleOption(select, role) {
        if (!select || !role) return;
        const exists = Array.from(select.options).some(function (o) { return o.value === role; });
        if (!exists) {
            const opt = el("option", "", roleLabel(role));
            opt.value = role;
            select.appendChild(opt);
        }
    }

    function openUserModal(user) {
        const modal = byId("userModal");
        if (!modal) return;
        const isEdit = Boolean(user);
        byId("userModalTitle").textContent = isEdit ? "Edit User" : "Add New User";
        byId("userId").value = isEdit ? user.id : "";
        byId("userFullName").value = isEdit ? (user.fullName || "") : "";
        byId("userEmail").value = isEdit ? (user.email || "") : "";
        byId("userPassword").value = "";
        byId("userConfirmPassword").value = "";
        const roleSelect = byId("userRole");
        if (isEdit) ensureRoleOption(roleSelect, user.role);
        roleSelect.value = isEdit ? user.role : "STUDENT";
        byId("userStatus").value = isEdit && user.active === false ? "inactive" : "active";
        const pw = byId("userPassword");
        const cpw = byId("userConfirmPassword");
        pw.required = !isEdit;
        cpw.required = !isEdit;
        byId("userPasswordHint").textContent = isEdit
            ? "Leave blank to keep the current password. Otherwise use 8–72 characters."
            : "8–72 characters.";
        byId("userModalSubmit").textContent = isEdit ? "Save Changes" : "Create User";
        CA.showMessage(byId("userModalMessage"), "", true);
        openModal("userModal");
        window.setTimeout(function () { byId("userFullName").focus(); }, 40);
    }

    async function handleUserFormSubmit(event) {
        event.preventDefault();
        const id = byId("userId").value;
        const isEdit = Boolean(id);
        const fullName = byId("userFullName").value.trim();
        const email = byId("userEmail").value.trim();
        const password = byId("userPassword").value;
        const confirm = byId("userConfirmPassword").value;
        const role = byId("userRole").value;
        const active = byId("userStatus").value === "active";
        const msg = byId("userModalMessage");

        if (!fullName) {
            CA.showMessage(msg, "Full name is required.", false);
            byId("userFullName").focus();
            return;
        }
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            CA.showMessage(msg, "Enter a valid email address.", false);
            byId("userEmail").focus();
            return;
        }
        if (!["STUDENT", "FACULTY", "STAFF", "DEPARTMENT_COORDINATOR", "ADMIN"].includes(role)) {
            CA.showMessage(msg, "Select a valid user role.", false);
            return;
        }
        if (!isEdit || password || confirm) {
            if (!password) {
                CA.showMessage(msg, "Password is required.", false);
                byId("userPassword").focus();
                return;
            }
            if (password.length < 8 || password.length > 72) {
                CA.showMessage(msg, "Password must be between 8 and 72 characters.", false);
                byId("userPassword").focus();
                return;
            }
            if (password !== confirm) {
                CA.showMessage(msg, "Passwords do not match.", false);
                byId("userConfirmPassword").focus();
                return;
            }
        }

        const submit = byId("userModalSubmit");
        CA.setBusy(submit, true, isEdit ? "Saving..." : "Creating...", isEdit ? "Save Changes" : "Create User");
        CA.showMessage(msg, "", true);
        try {
            const payload = { fullName: fullName, email: email, role: role, active: active };
            if (password) payload.password = password;
            let saved;
            if (isEdit) {
                saved = await apiJson("/api/users/" + id, { method: "PUT", body: JSON.stringify(payload) });
                CA.showMessage(byId("userMessage"), "User updated: " + (saved.fullName || fullName) + ".", true);
            } else {
                saved = await apiJson("/api/users", { method: "POST", body: JSON.stringify(payload) });
                CA.showMessage(byId("userMessage"), "User created: " + (saved.fullName || fullName) + ".", true);
            }
            closeModal("userModal");
            await loadUsers();
            await updateDashboardStats();
        } catch (error) {
            CA.showMessage(msg, error.message, false);
        } finally {
            CA.setBusy(submit, false, isEdit ? "Saving..." : "Creating...", isEdit ? "Save Changes" : "Create User");
        }
    }

    async function toggleUserActive(user, button) {
        const willActivate = user.active === false;
        CA.setBusy(button, true, "Saving...", willActivate ? "Activate" : "Deactivate");
        try {
            await apiJson("/api/users/" + user.id + "/active", {
                method: "PUT",
                body: JSON.stringify({ active: willActivate })
            });
            CA.showMessage(byId("userMessage"), "User " + (willActivate ? "activated" : "deactivated") + ".", true);
            await loadUsers();
        } catch (error) {
            CA.showMessage(byId("userMessage"), error.message, false);
            CA.setBusy(button, false, "Saving...", willActivate ? "Activate" : "Deactivate");
        }
    }

    async function deleteUser(user, button) {
        if (!window.confirm("Delete " + (user.fullName || user.email) + " (" + user.email + ")? This cannot be undone.")) return;
        CA.setBusy(button, true, "Deleting...", "Delete");
        try {
            await apiJson("/api/users/" + user.id, { method: "DELETE" });
            CA.showMessage(byId("userMessage"), "User deleted.", true);
            await loadUsers();
            await updateDashboardStats();
        } catch (error) {
            CA.showMessage(byId("userMessage"), error.message, false);
            CA.setBusy(button, false, "Deleting...", "Delete");
        }
    }

    async function openUserDetails(user) {
        const content = byId("userDetailsContent");
        if (!content) return;
        content.replaceChildren();
        content.appendChild(el("p", "muted", "Loading user details..."));
        openModal("userDetailsModal");
        const info = el("div", "detail-grid");
        [
            ["User ID", "USR-" + String(user.id).padStart(4, "0")],
            ["Full Name", user.fullName || "—"],
            ["Email Address", user.email || "—"],
            ["Role", roleLabel(user.role)],
            ["Account Status", user.active === false ? "Inactive" : "Active"],
            ["Date Registered", formatDate(user.createdAt)]
        ].forEach(function (pair) {
            const box = el("div", "detail-item");
            box.append(el("span", "detail-label", pair[0]), el("span", "detail-value", pair[1]));
            info.appendChild(box);
        });
        content.replaceChildren(info);
        const heading = el("h3", "admin-subheading", "Reservation History");
        content.appendChild(heading);
        content.appendChild(el("p", "muted", "Loading reservations..."));
        try {
            const list = await apiJson("/api/reservations/user/" + user.id) || [];
            const old = content.querySelector("p.muted:last-child");
            if (old) old.remove();
            if (list.length === 0) {
                content.appendChild(el("p", "muted", "No reservations for this user."));
                return;
            }
            const table = el("table", "admin-table");
            const thead = el("thead");
            const hr = el("tr");
            ["Facility", "When", "Purpose", "Status"].forEach(function (label) { hr.appendChild(el("th", "", label)); });
            thead.appendChild(hr);
            table.appendChild(thead);
            const tbody = el("tbody");
            list.sort(function (a, b) { return new Date(b.startTime) - new Date(a.startTime); }).forEach(function (r) {
                const row = el("tr");
                addCell(row, r.facilityName || "—");
                addCell(row, formatShortDateTime(r.startTime) + " – " + CA.formatTime(r.endTime));
                addCell(row, r.purpose || "—");
                const cell = el("td");
                cell.appendChild(el("span", "status-badge status-" + String(r.status || "").toLowerCase(), r.status || ""));
                row.appendChild(cell);
                tbody.appendChild(row);
            });
            table.appendChild(tbody);
            content.appendChild(table);
        } catch (error) {
            content.appendChild(el("p", "muted", "Unable to load reservation history."));
        }
    }

    /* ===== FACILITIES ===== */

    function populateFacilityFilterOptions() {
        const overview = admin.facilityOverview;
        // Use the full facilities list when available so filters include every room.
        const source = (overview && overview.facilities) || admin.facilities || [];
        const categorySelect = byId("facilityCategoryFilter");
        const buildingSelect = byId("facilityBuildingFilter");
        const datalist = byId("facilityBuildingList");
        if (categorySelect) {
            const current = categorySelect.value;
            const categories = Array.from(new Set(source.map(function (f) { return prettyLabel(f.category || f.type || "Other"); }).filter(Boolean))).sort();
            categorySelect.replaceChildren(new Option("All categories", ""));
            categories.forEach(function (c) { categorySelect.appendChild(new Option(c, c)); });
            if (Array.from(categorySelect.options).some(function (o) { return o.value === current; })) categorySelect.value = current;
        }
        if (buildingSelect) {
            const current = buildingSelect.value;
            const buildings = Array.from(new Set(source.map(function (f) { return f.building; }).filter(Boolean))).sort();
            buildingSelect.replaceChildren(new Option("All buildings", ""));
            buildings.forEach(function (b) { buildingSelect.appendChild(new Option(b, b)); });
            if (Array.from(buildingSelect.options).some(function (o) { return o.value === current; })) buildingSelect.value = current;
        }
        if (datalist) {
            const buildings = Array.from(new Set(source.map(function (f) { return f.building; }).filter(Boolean))).sort();
            datalist.replaceChildren();
            buildings.forEach(function (b) {
                const opt = document.createElement("option");
                opt.value = b;
                datalist.appendChild(opt);
            });
        }
    }

    function renderFacilitySummary(overview) {
        const container = byId("facilitySummary");
        if (!container) return;
        const cards = [
            ["Total Rooms", overview.totalRooms, "summary-total"],
            ["Available Rooms", overview.availableRooms, "summary-available"],
            ["Reserved Rooms", overview.reservedRooms, "summary-reserved"],
            ["Currently In Use", overview.inUseRooms, "summary-in-use"],
            ["Under Maintenance", overview.maintenanceRooms, "summary-maintenance"]
        ];
        container.replaceChildren();
        cards.forEach(function (c) {
            const card = el("div", "summary-card " + c[2]);
            card.append(el("div", "summary-value", c[0] === undefined ? 0 : (c[1] === undefined ? 0 : c[1])), el("div", "summary-label", c[0]));
            container.appendChild(card);
        });
    }

    function facilityMatchesFilters(f) {
        const search = byId("facilitySearch") ? byId("facilitySearch").value.trim().toLowerCase() : "";
        const category = byId("facilityCategoryFilter") ? byId("facilityCategoryFilter").value : "";
        const building = byId("facilityBuildingFilter") ? byId("facilityBuildingFilter").value : "";
        const status = byId("facilityStatusFilter") ? byId("facilityStatusFilter").value : "";
        if (status && f.currentStatus !== status) return false;
        if (category && prettyLabel(f.category || f.type || "Other") !== category) return false;
        if (building && (f.building || "") !== building) return false;
        if (search) {
            const haystack = [f.name, f.roomId, f.id, f.building, f.location, f.category, f.type].join(" ").toLowerCase();
            if (!haystack.includes(search)) return false;
        }
        return true;
    }

    function renderFacilityTable() {
        const container = byId("adminFacilities");
        if (!container) return;
        const list = (admin.facilities || []).filter(facilityMatchesFilters);
        container.replaceChildren();
        if (list.length === 0) {
            container.appendChild(el("p", "muted", "No rooms match these filters."));
            return;
        }
        const table = el("table", "admin-table room-table");
        const thead = el("thead");
        const hr = el("tr");
        ["Room Image", "Room Name", "Room ID", "Building / Location", "Room Category", "Capacity", "Current Status", "Next Reservation", "Actions"].forEach(function (label) {
            hr.appendChild(el("th", "", label));
        });
        thead.appendChild(hr);
        table.appendChild(thead);
        const tbody = el("tbody");
        list.forEach(function (f) {
            const row = el("tr");

            const imageCell = el("td");
            if (f.photoUrl) {
                const img = document.createElement("img");
                img.className = "room-thumb";
                img.src = f.photoUrl;
                img.alt = f.name || "Room image";
                img.loading = "lazy";
                img.addEventListener("error", function () {
                    imageCell.replaceChildren(roomImagePlaceholder(f));
                });
                imageCell.appendChild(img);
            } else {
                imageCell.appendChild(roomImagePlaceholder(f));
            }
            row.appendChild(imageCell);

            const nameCell = el("td");
            const nameWrap = el("div", "room-name-cell");
            nameWrap.appendChild(el("strong", "", f.name || "—"));
            if (f.type) nameWrap.appendChild(el("span", "muted", f.type));
            nameCell.appendChild(nameWrap);
            row.appendChild(nameCell);

            addCell(row, f.roomId || String(f.id));
            const locationCell = el("td");
            const locWrap = el("div", "room-location-cell");
            locWrap.appendChild(el("strong", "", f.building || "—"));
            locWrap.appendChild(el("span", "muted", f.location || ""));
            locationCell.appendChild(locWrap);
            row.appendChild(locationCell);
            addCell(row, prettyLabel(f.category || f.type || "Other"));
            addCell(row, f.capacity || "—");

            const statusCell = el("td");
            statusCell.appendChild(roomStatusBadge(f.currentStatus, f.statusLabel));
            if (f.underMaintenanceNote || f.maintenanceNote) {
                statusCell.appendChild(el("small", "muted room-note", f.maintenanceNote));
            }
            row.appendChild(statusCell);

            const nextCell = el("td");
            if (f.nextReservation) {
                const nextWrap = el("div", "next-reservation");
                nextWrap.appendChild(el("strong", "", formatShortDateTime(f.nextReservation.startTime)));
                nextWrap.appendChild(el("span", "muted", "to " + CA.formatTime(f.nextReservation.endTime)
                    + (f.nextReservation.userName ? " · " + f.nextReservation.userName : "")));
                nextCell.appendChild(nextWrap);
            } else {
                nextCell.textContent = "—";
            }
            row.appendChild(nextCell);

            const actionsCell = el("td");
            const menu = el("details", "action-menu");
            const summary = el("summary", "btn btn-small btn-ghost", "Actions");
            const menuList = el("div", "action-menu-list");
            const actions = [
                ["View Details", function () { openFacilityDetails(f); }],
                ["Edit Room", function () { openFacilityModal(f); }],
                ["View Reservations", function () { openFacilityDetails(f, true); }],
                [f.available ? "Mark Unavailable" : "Mark Available", function () { toggleFacilityAvailability(f); }],
                ["Schedule Maintenance", function () { openMaintenanceModal(f); }],
                ["Archive Room", function () { archiveFacility(f); }],
                ["Delete Room", function () { deleteFacilityRoom(f); }]
            ];
            actions.forEach(function (item) {
                const btn = el("button", "action-menu-item", item[0]);
                btn.type = "button";
                btn.addEventListener("click", function () {
                    menu.removeAttribute("open");
                    item[1]();
                });
                menuList.appendChild(btn);
            });
            menu.append(summary, menuList);
            actionsCell.appendChild(menu);
            row.appendChild(actionsCell);
            tbody.appendChild(row);
        });
        table.appendChild(tbody);
        container.appendChild(table);
    }

    function roomImagePlaceholder(f) {
        const ph = el("div", "room-thumb room-thumb-placeholder");
        ph.textContent = (f.name || "R").trim().charAt(0).toUpperCase();
        return ph;
    }

    async function loadFacilityStatuses() {
        const date = byId("facilityDate") ? byId("facilityDate").value : "";
        const start = byId("facilityStartTime") ? byId("facilityStartTime").value : "";
        const end = byId("facilityEndTime") ? byId("facilityEndTime").value : "";
        const note = byId("facilityFilterNote");
        if (start && end && end <= start) {
            if (note) note.textContent = "End time must be after start time.";
            CA.showMessage(byId("facilityMessage"), "End time must be after start time.", false);
            return;
        }
        const params = new URLSearchParams();
        if (date) params.set("date", date);
        if (start) params.set("startTime", start);
        if (end) params.set("endTime", end);
        try {
            const overview = await apiJson("/api/admin/facilities/status" + (params.toString() ? "?" + params.toString() : ""));
            admin.facilityOverview = overview;
            admin.facilities = overview.facilities || [];
            renderFacilitySummary(overview);
            populateFacilityFilterOptions();
            renderFacilityTable();
            if (note) {
                if (!date && !start && !end) {
                    note.textContent = "Showing real-time room status.";
                } else {
                    note.textContent = "Showing room status for "
                        + formatDate(date || localDateKey(new Date()))
                        + (start || end ? " · " + (start || "00:00") + "–" + (end || "23:59") : " (whole day)");
                }
            }
        } catch (error) {
            if (note) note.textContent = "Unable to load room status.";
            CA.showMessage(byId("facilityMessage"), error.message, false);
        }
    }

    function openFacilityModal(facility) {
        const modal = byId("facilityModal");
        if (!modal) return;
        const isEdit = Boolean(facility);
        byId("facilityModalTitle").textContent = isEdit ? "Edit Room" : "Add Facility";
        byId("facilityId").value = isEdit ? facility.id : "";
        byId("facilityModalName").value = isEdit ? (facility.name || "") : "";
        byId("facilityRoomId").value = isEdit ? (facility.roomId || facility.roomNumber || "") : "";
        byId("facilityModalDescription").value = isEdit ? (facility.description || "") : "";
        byId("facilityModalBuilding").value = isEdit ? (facility.building || "") : "";
        byId("facilityModalFloor").value = isEdit && facility.floor !== null && facility.floor !== undefined ? facility.floor : "";
        const categorySelect = byId("facilityModalCategory");
        const category = isEdit ? prettyLabel(facility.category || facility.type || "Other Facilities") : "Classroom";
        if (!Array.from(categorySelect.options).some(function (o) { return o.value === category; })) {
            const opt = new Option(category, category);
            categorySelect.appendChild(opt);
        }
        categorySelect.value = category;
        byId("facilityModalCapacity").value = isEdit ? (facility.capacity || "") : "";
        byId("facilityModalAmenities").value = isEdit ? (facility.amenities || "") : "";
        byId("facilityModalPhotoUrl").value = isEdit ? (facility.photoUrl || "") : "";
        const hours = (isEdit && facility.operatingHours ? facility.operatingHours : "08:00-18:00").split("-");
        byId("facilityModalOpening").value = hours[0] || "08:00";
        byId("facilityModalClosing").value = hours[1] || "18:00";
        const days = isEdit && facility.bookingDays
            ? facility.bookingDays.split(",").map(function (d) { return d.trim().toUpperCase(); })
            : ["MON", "TUE", "WED", "THU", "FRI", "SAT"];
        document.querySelectorAll(".facility-day-checkbox").forEach(function (cb) {
            cb.checked = days.includes(cb.value);
        });
        const statusSelect = byId("facilityModalInitialStatus");
        if (isEdit) {
            const statusValue = facility.available && !String(facility.status || "").toUpperCase().includes("UNAVAILABLE")
                ? "AVAILABLE" : "UNAVAILABLE";
            statusSelect.value = statusValue;
            statusSelect.disabled = false;
        } else {
            statusSelect.value = "AVAILABLE";
        }
        byId("facilityModalSubmit").textContent = isEdit ? "Save Changes" : "Save Facility";
        CA.showMessage(byId("facilityModalMessage"), "", true);
        openModal("facilityModal");
        window.setTimeout(function () { byId("facilityModalName").focus(); }, 40);
    }

    async function handleFacilityFormSubmit(event) {
        event.preventDefault();
        const id = byId("facilityId").value;
        const isEdit = Boolean(id);
        const name = byId("facilityModalName").value.trim();
        const roomId = byId("facilityRoomId").value.trim();
        const description = byId("facilityModalDescription").value.trim();
        const building = byId("facilityModalBuilding").value.trim();
        const floorValue = byId("facilityModalFloor").value;
        const category = byId("facilityModalCategory").value;
        const capacity = Number(byId("facilityModalCapacity").value);
        const amenities = byId("facilityModalAmenities").value.trim();
        const photoUrl = byId("facilityModalPhotoUrl").value.trim();
        const opening = byId("facilityModalOpening").value;
        const closing = byId("facilityModalClosing").value;
        const status = byId("facilityModalInitialStatus").value;
        const msg = byId("facilityModalMessage");
        const days = Array.from(document.querySelectorAll(".facility-day-checkbox:checked")).map(function (cb) { return cb.value; });

        if (!name) { CA.showMessage(msg, "Room name is required.", false); byId("facilityModalName").focus(); return; }
        if (!roomId) { CA.showMessage(msg, "Room ID is required.", false); byId("facilityRoomId").focus(); return; }
        if (!description) { CA.showMessage(msg, "Room description is required.", false); byId("facilityModalDescription").focus(); return; }
        if (!building) { CA.showMessage(msg, "Building is required.", false); byId("facilityModalBuilding").focus(); return; }
        if (!category) { CA.showMessage(msg, "Room category is required.", false); return; }
        if (!capacity || capacity < 1) { CA.showMessage(msg, "Maximum capacity must be at least 1.", false); byId("facilityModalCapacity").focus(); return; }
        if (!opening || !closing || closing <= opening) { CA.showMessage(msg, "Closing time must be after opening time.", false); return; }
        if (days.length === 0) { CA.showMessage(msg, "Select at least one operating day.", false); return; }
        if (photoUrl && !/^https?:\/\/.+/i.test(photoUrl)) { CA.showMessage(msg, "Enter a valid image URL starting with http:// or https://.", false); return; }

        const location = building + (floorValue ? ", Floor " + floorValue : "") + ", Room " + roomId;
        const payload = {
            name: name,
            description: description,
            type: category,
            category: category,
            location: location,
            building: building,
            floor: floorValue ? Number(floorValue) : null,
            roomNumber: roomId,
            capacity: capacity,
            amenities: amenities || null,
            photoUrl: photoUrl || null,
            operatingHours: opening + "-" + closing,
            bookingDays: days.join(","),
            available: status === "AVAILABLE",
            status: status
        };
        const submit = byId("facilityModalSubmit");
        CA.setBusy(submit, true, isEdit ? "Saving..." : "Saving...", isEdit ? "Save Changes" : "Save Facility");
        CA.showMessage(msg, "", true);
        try {
            let saved;
            if (isEdit) {
                saved = await apiJson("/api/facilities/" + id, { method: "PUT", body: JSON.stringify(payload) });
                CA.showMessage(byId("facilityMessage"), "Room updated: " + (saved.name || name) + ".", true);
            } else {
                saved = await apiJson("/api/facilities", { method: "POST", body: JSON.stringify(payload) });
                CA.showMessage(byId("facilityMessage"), "Room added: " + (saved.name || name) + ".", true);
            }
            closeModal("facilityModal");
            await CA.loadFacilities();
            await loadFacilityStatuses();
            await updateDashboardStats();
        } catch (error) {
            CA.showMessage(msg, error.message, false);
        } finally {
            CA.setBusy(submit, false, "Saving...", isEdit ? "Save Changes" : "Save Facility");
        }
    }

    async function toggleFacilityAvailability(f) {
        const next = !f.available;
        try {
            await apiJson("/api/facilities/" + f.id + "/availability", {
                method: "PUT",
                body: JSON.stringify({ available: next })
            });
            CA.showMessage(byId("facilityMessage"), (f.name || "Room") + " is now " + (next ? "available" : "unavailable") + ".", true);
            await loadFacilityStatuses();
            await updateDashboardStats();
            await CA.loadFacilities();
        } catch (error) {
            CA.showMessage(byId("facilityMessage"), error.message, false);
        }
    }

    async function archiveFacility(f) {
        if (!window.confirm("Archive " + (f.name || "this room") + "? It will be hidden from public listings.")) return;
        try {
            await apiJson("/api/facilities/" + f.id + "/archive", {
                method: "PUT",
                body: JSON.stringify({ archived: true })
            });
            CA.showMessage(byId("facilityMessage"), (f.name || "Room") + " archived.", true);
            await loadFacilityStatuses();
            await updateDashboardStats();
            await CA.loadFacilities();
        } catch (error) {
            CA.showMessage(byId("facilityMessage"), error.message, false);
        }
    }

    async function deleteFacilityRoom(f) {
        if (!window.confirm("Delete " + (f.name || "this room") + "? This cannot be undone.")) return;
        try {
            await apiJson("/api/facilities/" + f.id, { method: "DELETE" });
            CA.showMessage(byId("facilityMessage"), (f.name || "Room") + " deleted.", true);
            await loadFacilityStatuses();
            await updateDashboardStats();
            await CA.loadFacilities();
        } catch (error) {
            CA.showMessage(byId("facilityMessage"), error.message, false);
        }
    }

    function openMaintenanceModal(f) {
        byId("facilityMaintenanceFacilityId").value = f.id;
        byId("facilityMaintenanceRoom").textContent = "Room: " + (f.name || "Room") + (f.building ? " · " + f.building : "");
        byId("facilityMaintenanceDescription").value = "";
        const now = new Date();
        now.setMinutes(0, 0, 0);
        now.setHours(now.getHours() + 1);
        const end = new Date(now.getTime() + 2 * 60 * 60 * 1000);
        const toInput = function (d) {
            return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0")
                + "-" + String(d.getDate()).padStart(2, "0") + "T"
                + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
        };
        byId("facilityMaintenanceStart").value = toInput(now);
        byId("facilityMaintenanceEnd").value = toInput(end);
        byId("facilityMaintenancePriority").value = "MEDIUM";
        byId("facilityMaintenanceStatus").value = "SCHEDULED";
        CA.showMessage(byId("facilityMaintenanceMessage"), "", true);
        openModal("facilityMaintenanceModal");
    }

    async function handleFacilityMaintenanceSubmit(event) {
        event.preventDefault();
        const description = byId("facilityMaintenanceDescription").value.trim();
        const start = byId("facilityMaintenanceStart").value;
        const end = byId("facilityMaintenanceEnd").value;
        const msg = byId("facilityMaintenanceMessage");
        if (!description) { CA.showMessage(msg, "Description is required.", false); return; }
        if (!start || !end) { CA.showMessage(msg, "Start and end times are required.", false); return; }
        if (end <= start) { CA.showMessage(msg, "End time must be after start time.", false); return; }
        const submit = byId("facilityMaintenanceSubmit");
        CA.setBusy(submit, true, "Scheduling...", "Schedule Maintenance");
        try {
            await apiJson("/api/admin/maintenance", {
                method: "POST",
                body: JSON.stringify({
                    facilityId: Number(byId("facilityMaintenanceFacilityId").value),
                    description: description,
                    priority: byId("facilityMaintenancePriority").value,
                    startDate: start.length === 16 ? start + ":00" : start,
                    endDate: end.length === 16 ? end + ":00" : end,
                    status: byId("facilityMaintenanceStatus").value
                })
            });
            closeModal("facilityMaintenanceModal");
            CA.showMessage(byId("facilityMessage"), "Maintenance scheduled. The room is blocked during that period.", true);
            await CA.loadFacilities();
            await loadFacilityStatuses();
            await updateDashboardStats();
        } catch (error) {
            CA.showMessage(msg, error.message, false);
        } finally {
            CA.setBusy(submit, false, "Scheduling...", "Schedule Maintenance");
        }
    }

    async function openFacilityDetails(f, focusReservations) {
        const content = byId("facilityDetailsContent");
        if (!content) return;
        content.replaceChildren(el("p", "muted", "Loading room details..."));
        openModal("facilityDetailsModal");
        let reservations = [];
        try {
            reservations = await apiJson("/api/reservations/facility/" + f.id) || [];
        } catch (error) { reservations = []; }

        const top = el("div", "facility-detail-top");
        if (f.photoUrl) {
            const img = document.createElement("img");
            img.className = "facility-detail-image";
            img.src = f.photoUrl;
            img.alt = f.name || "Room image";
            img.addEventListener("error", function () { img.remove(); });
            top.appendChild(img);
        }
        const info = el("div", "detail-grid");
        [
            ["Room Name", f.name || "—"],
            ["Room ID", f.roomId || String(f.id)],
            ["Building", f.building || "—"],
            ["Floor", f.floor !== null && f.floor !== undefined ? f.floor : "—"],
            ["Room Category", prettyLabel(f.category || f.type || "Other")],
            ["Capacity", f.capacity || "—"],
            ["Current Availability", f.statusLabel || STATUS_LABELS[f.currentStatus] || f.currentStatus || "—"],
            ["Operating Hours", f.operatingHours || "—"],
            ["Operating Days", f.bookingDays || "—"],
            ["Equipment / Amenities", f.amenities || "—"]
        ].forEach(function (pair) {
            const box = el("div", "detail-item");
            box.append(el("span", "detail-label", pair[0]), el("span", "detail-value", pair[1]));
            info.appendChild(box);
        });
        if (f.description) {
            const desc = el("p", "detail-description", f.description);
            info.appendChild(desc);
        }
        top.appendChild(info);
        content.replaceChildren(top);

        const now = new Date();
        const upcoming = reservations.filter(function (r) {
            return (r.status === "APPROVED" || r.status === "CHECKED_IN")
                && new Date(r.endTime) > now;
        }).sort(function (a, b) { return new Date(a.startTime) - new Date(b.startTime); });
        const history = reservations.slice().sort(function (a, b) {
            return new Date(b.startTime) - new Date(a.startTime);
        });

        const upcomingWrap = el("div", "facility-detail-section");
        upcomingWrap.appendChild(el("h3", "admin-subheading", "Upcoming Reservations"));
        upcomingWrap.appendChild(reservationMiniTable(upcoming, "No upcoming reservations."));
        content.appendChild(upcomingWrap);

        const historyWrap = el("div", "facility-detail-section");
        historyWrap.appendChild(el("h3", "admin-subheading", "Reservation History"));
        historyWrap.appendChild(reservationMiniTable(history, "No reservation history."));
        content.appendChild(historyWrap);

        if (focusReservations && upcomingWrap.scrollIntoView) {
            window.setTimeout(function () { upcomingWrap.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80);
        }
    }

    function reservationMiniTable(list, emptyText) {
        if (!list || list.length === 0) return el("p", "muted", emptyText);
        const table = el("table", "admin-table");
        const thead = el("thead");
        const hr = el("tr");
        ["Requester", "When", "Purpose", "Status"].forEach(function (label) { hr.appendChild(el("th", "", label)); });
        thead.appendChild(hr);
        table.appendChild(thead);
        const tbody = el("tbody");
        list.forEach(function (r) {
            const row = el("tr");
            addCell(row, r.userName || "—");
            addCell(row, formatShortDateTime(r.startTime) + " – " + CA.formatTime(r.endTime));
            addCell(row, r.purpose || "—");
            const cell = el("td");
            cell.appendChild(el("span", "status-badge status-" + String(r.status || "").toLowerCase(), r.status || ""));
            row.appendChild(cell);
            tbody.appendChild(row);
        });
        table.appendChild(tbody);
        return table;
    }

    /* ===== REPORTS ===== */

    async function loadReports() {
        try {
            const results = await Promise.all([apiJson("/api/reservations"), apiJson("/api/facilities")]);
            const reservations = results[0] || [];
            const facilities = results[1] || [];
            renderStatusChart(reservations);
            renderFacilityReportChart(reservations);
            renderReportTable(reservations);
        } catch (error) {
            const table = byId("reportTable");
            if (table) table.replaceChildren(el("p", "muted", "Unable to load reports."));
        }
    }

    function renderStatusChart(reservations) {
        const canvas = byId("statusChart");
        if (!canvas || typeof Chart === "undefined") return;
        const counts = { PENDING: 0, APPROVED: 0, REJECTED: 0, CANCELLED: 0, COMPLETED: 0, CHECKED_IN: 0 };
        reservations.forEach(function (r) {
            if (counts[r.status] !== undefined) counts[r.status]++;
        });
        createOrReplaceChart("_statusChart", canvas, {
            type: "doughnut",
            data: {
                labels: Object.keys(counts),
                datasets: [{
                    data: Object.values(counts),
                    backgroundColor: ["#d4a017", "#2f8f5f", "#b42318", "#7c8a80", "#174c38", "#57E6A1"],
                    borderWidth: 0
                }]
            },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom" } } }
        });
    }

    function renderFacilityReportChart(reservations) {
        const canvas = byId("facilityChart");
        if (!canvas || typeof Chart === "undefined") return;
        const counts = {};
        reservations.forEach(function (r) {
            const name = r.facilityName || "Unknown";
            counts[name] = (counts[name] || 0) + 1;
        });
        const labels = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 8);
        const data = labels.map(function (name) { return counts[name]; });
        createOrReplaceChart("_facilityChart", canvas, {
            type: "bar",
            data: { labels: labels, datasets: [{ label: "Reservations", data: data, backgroundColor: "#2f8f5f", borderRadius: 6 }] },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: "y",
                scales: { x: { beginAtZero: true, ticks: { precision: 0 } } }
            }
        });
    }

    function renderReportTable(reservations) {
        const container = byId("reportTable");
        if (!container) return;
        const byDay = {};
        reservations.forEach(function (r) {
            const day = (r.startTime || "").split("T")[0];
            if (!day) return;
            if (!byDay[day]) byDay[day] = { total: 0, approved: 0, pending: 0, cancelled: 0 };
            byDay[day].total++;
            if (r.status === "APPROVED") byDay[day].approved++;
            if (r.status === "PENDING") byDay[day].pending++;
            if (r.status === "CANCELLED") byDay[day].cancelled++;
        });
        const days = Object.keys(byDay).sort().reverse();
        container.replaceChildren();
        if (days.length === 0) {
            container.appendChild(el("p", "muted", "No reservation data yet."));
            return;
        }
        const table = el("table", "admin-table");
        const thead = el("thead");
        const hr = el("tr");
        ["Date", "Reservations", "Approved", "Pending", "Cancelled"].forEach(function (label) { hr.appendChild(el("th", "", label)); });
        thead.appendChild(hr);
        table.appendChild(thead);
        const tbody = el("tbody");
        days.forEach(function (day) {
            const row = el("tr");
            addCell(row, day);
            addCell(row, byDay[day].total);
            addCell(row, byDay[day].approved);
            addCell(row, byDay[day].pending);
            addCell(row, byDay[day].cancelled);
            tbody.appendChild(row);
        });
        table.appendChild(tbody);
        container.appendChild(table);
    }

    /* ===== INITIALIZATION ===== */

    async function loadInitialAdmin() {
        updateSidebarUser();
        applySidebarState();
        const hash = (window.location.hash || "").replace("#", "");
        const initialTab = hash.indexOf("admin-") === 0 ? hash.replace("admin-", "") : "dashboard";
        switchAdminTab(TAB_META[initialTab] ? initialTab : "dashboard");
        await Promise.all([loadUsers(), loadReservations(), loadFacilityStatuses()]);
        await updateDashboardStats();
        CA.loadSettingsFromDb();
    }

    function onSessionChange(isAdmin) {
        if (!isAdmin) {
            admin.activeUserId = null;
            admin.users = [];
            admin.facilities = [];
            admin.facilityOverview = null;
            closeAllModals();
            hideHeaderNotifications();
            openMobileSidebar(false);
            return;
        }
        const uid = state.user && state.user.id;
        if (admin.activeUserId === uid) return;
        admin.activeUserId = uid;
        loadInitialAdmin();
    }

    function refreshFacilityTable() {
        if (state.user && state.user.role === "ADMIN") {
            loadFacilityStatuses();
        }
    }

    function refreshDashboard() {
        if (state.user && state.user.role === "ADMIN") {
            loadDashboard();
        }
    }

    function refreshReports() {
        if (state.user && state.user.role === "ADMIN") {
            loadReports();
        }
    }

    // Sync admin tab with URL hash
    window.addEventListener("hashchange", function () {
        const hash = (window.location.hash || "").replace("#", "");
        if (hash.indexOf("admin-") === 0) {
            const tab = hash.replace("admin-", "");
            if (TAB_META[tab]) {
                switchAdminTab(tab, false);
            }
        }
    });

    CA.onSessionChange = onSessionChange;
    CA.refreshFacilityTable = refreshFacilityTable;
    CA.refreshDashboard = refreshDashboard;
    CA.refreshReports = refreshReports;
    CA.toggleHeaderNotifications = toggleHeaderNotifications;

    /* ===== EVENT BINDINGS ===== */

    const adminNav = byId("adminNav");
    if (adminNav) {
        adminNav.addEventListener("click", function (event) {
            const item = event.target.closest(".admin-nav-item");
            if (!item) return;
            switchAdminTab(item.getAttribute("data-tab"));
        });
    }

    const adminProfileButton = byId("adminProfileButton");
    const adminProfileForm = byId("adminProfileForm");
    if (adminProfileForm) {
        adminProfileForm.addEventListener("submit", handleAdminProfileSubmit);
    }
    const adminProfilePhotoChoose = byId("adminProfilePhotoChoose");
    const adminProfilePhotoInput = byId("adminProfilePhotoInput");
    if (adminProfilePhotoChoose && adminProfilePhotoInput) {
        adminProfilePhotoChoose.addEventListener("click", function () { adminProfilePhotoInput.click(); });
        adminProfilePhotoInput.addEventListener("change", function () {
            handleAdminProfilePhotoFile();
        });
    }
    const adminProfilePhotoRemove = byId("adminProfilePhotoRemove");
    if (adminProfilePhotoRemove) {
        adminProfilePhotoRemove.addEventListener("click", removeAdminProfilePhoto);
    }
    document.querySelectorAll(".admin-nav-profile").forEach(function (btn) {
        btn.addEventListener("click", function () { switchAdminTab("profile"); });
    });

    // The user box in the top right corner opens the profile.
    const navProfileLink = byId("navProfileLink");
    if (navProfileLink) {
        navProfileLink.addEventListener("click", function (event) {
            if (!document.body.classList.contains("admin-mode")) return;
            event.preventDefault();
            switchAdminTab("profile");
        });
    }

    const collapseBtn = byId("adminSidebarCollapse");
    if (collapseBtn) {
        collapseBtn.addEventListener("click", function () {
            const collapsed = document.body.classList.toggle("admin-sidebar-collapsed");
            try { localStorage.setItem("campusAdminSidebarCollapsed", collapsed ? "true" : "false"); } catch (e) {}
            updateSidebarToggleLabel();
        });
    }

    const mobileToggle = byId("adminSidebarToggle");
    if (mobileToggle) {
        mobileToggle.addEventListener("click", function () {
            openMobileSidebar(!document.body.classList.contains("admin-sidebar-open"));
        });
    }
    const backdrop = byId("adminSidebarBackdrop");
    if (backdrop) {
        backdrop.addEventListener("click", function () { openMobileSidebar(false); });
    }

    const adminSearch = byId("adminSearch");
    if (adminSearch) {
        adminSearch.addEventListener("input", debounce(function () {
            const value = adminSearch.value;
            if (admin.activeTab === "reservations") {
                if (byId("resSearch")) byId("resSearch").value = value;
                renderReservations();
            } else if (admin.activeTab === "users") {
                if (byId("userSearch")) byId("userSearch").value = value;
                admin.userPage = 1;
                renderUsers();
            } else if (admin.activeTab === "facilities") {
                if (byId("facilitySearch")) byId("facilitySearch").value = value;
                renderFacilityTable();
            } else if (admin.activeTab === "dashboard") {
                loadDashboard();
            }
        }, 180));
    }

    const adminDateFilter = byId("adminDateFilter");
    if (adminDateFilter) {
        adminDateFilter.addEventListener("change", function () {
            if (admin.activeTab === "reservations") renderReservations();
            else if (admin.activeTab === "dashboard") loadDashboard();
        });
    }

    const viewFullMap = byId("viewFullMap");
    if (viewFullMap) {
        viewFullMap.addEventListener("click", function () { switchAdminTab("campusmap"); });
    }

    /* Reservations filters */
    if (byId("resApplyFilters")) {
        byId("resApplyFilters").addEventListener("click", loadReservations);
    }
    ["resSearch", "resStatusFilter", "resDateFilter"].forEach(function (id) {
        const node = byId(id);
        if (!node) return;
        node.addEventListener("input", debounce(renderReservations, 150));
        node.addEventListener("change", renderReservations);
    });

    /* Users controls */
    if (byId("addUserButton")) {
        byId("addUserButton").addEventListener("click", function () { openUserModal(null); });
    }
    if (byId("userModalForm")) {
        byId("userModalForm").addEventListener("submit", handleUserFormSubmit);
    }
    ["userSearch"].forEach(function (id) {
        const node = byId(id);
        if (!node) return;
        node.addEventListener("input", debounce(function () { admin.userPage = 1; renderUsers(); }, 150));
    });
    ["userRoleFilter", "userStatusFilter", "userSort"].forEach(function (id) {
        const node = byId(id);
        if (!node) return;
        node.addEventListener("change", function () { admin.userPage = 1; renderUsers(); });
    });

    /* Facility controls */
    if (byId("addFacilityButton")) {
        byId("addFacilityButton").addEventListener("click", function () { openFacilityModal(null); });
    }
    if (byId("facilityModalForm")) {
        byId("facilityModalForm").addEventListener("submit", handleFacilityFormSubmit);
    }
    if (byId("facilityMaintenanceForm")) {
        byId("facilityMaintenanceForm").addEventListener("submit", handleFacilityMaintenanceSubmit);
    }
    ["facilitySearch"].forEach(function (id) {
        const node = byId(id);
        if (!node) return;
        node.addEventListener("input", debounce(renderFacilityTable, 150));
    });
    ["facilityCategoryFilter", "facilityBuildingFilter", "facilityStatusFilter"].forEach(function (id) {
        const node = byId(id);
        if (!node) return;
        node.addEventListener("change", renderFacilityTable);
    });
    ["facilityDate", "facilityStartTime", "facilityEndTime"].forEach(function (id) {
        const node = byId(id);
        if (!node) return;
        node.addEventListener("change", loadFacilityStatuses);
    });
    if (byId("facilityResetFilters")) {
        byId("facilityResetFilters").addEventListener("click", function () {
            ["facilitySearch", "facilityCategoryFilter", "facilityBuildingFilter", "facilityStatusFilter",
                "facilityDate", "facilityStartTime", "facilityEndTime"].forEach(function (id) {
                const node = byId(id);
                if (node) node.value = "";
            });
            CA.showMessage(byId("facilityMessage"), "", true);
            loadFacilityStatuses();
        });
    }

    /* Modal close behavior */
    document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
        btn.addEventListener("click", function () { closeModal(btn.getAttribute("data-close-modal")); });
    });
    document.querySelectorAll(".admin-modal").forEach(function (modal) {
        modal.addEventListener("click", function (event) {
            if (event.target === modal) closeModal(modal.id);
        });
    });
    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            const openModalEl = document.querySelector(".admin-modal:not([hidden])");
            if (openModalEl) closeModal(openModalEl.id);
            hideHeaderNotifications();
        }
    });

    /* Notification dropdown click outside */
    document.addEventListener("click", function (event) {
        const dropdown = byId("headerNotifDropdown");
        if (!dropdown || dropdown.hidden) return;
        const bell = byId("notificationBell");
        if (dropdown.contains(event.target) || (bell && bell.contains(event.target))) return;
        dropdown.hidden = true;
    });

    // If the session was already loaded before this module bound its hooks.
    if (state.user && state.user.role === "ADMIN") {
        onSessionChange(true);
    }
});
