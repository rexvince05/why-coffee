/* Whycoffee: behaviour.
   1. Scroll reveal   2. Order online (add your store links here)
   3. Mobile menu     4. Menu (best sellers, See all, drink popup)
   5. Branch finder + branch details   6. Hero photo slideshow
   7. FAQ accordion   8. Customer inquiry form (sent with Netlify Forms)
   Your drinks, branches and home photos live in data.js. */

/* ---------- helpers ---------- */

const $ = (selector, root = document) => root.querySelector(selector);

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

const ICON = {
    pin: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function scrollToEl(element, block = "start") {
    element.scrollIntoView({ behavior: prefersReducedMotion.matches ? "auto" : "smooth", block });
}

/* Closes a popup when the dark area around it or any [data-close] button is clicked. */
function bindDialog(dialog) {
    dialog.addEventListener("click", event => {
        if (event.target === dialog || event.target.closest("[data-close]")) dialog.close();
    });
}

/* Closes any open popup and scrolls down to the Find a branch section. */
function goToBranches() {
    document.querySelectorAll("dialog[open]").forEach(dialog => dialog.close());
    requestAnimationFrame(() => scrollToEl($("#branches")));
}

/* Builds a row of filter buttons. Calls onChange(id) when one is chosen. */
function buildChips(container, chips, onChange) {

    container.innerHTML = chips.map((chip, index) => `
        <button class="chip" type="button" data-chip="${escapeHtml(chip.id)}"
                aria-pressed="${index === 0}">${escapeHtml(chip.label)}</button>
    `).join("");

    container.addEventListener("click", event => {
        const button = event.target.closest("[data-chip]");
        if (!button) return;
        onChange(button.dataset.chip);
    });

    return function select(id) {
        container.querySelectorAll("[data-chip]").forEach(button => {
            button.setAttribute("aria-pressed", String(button.dataset.chip === id));
        });
    };

}

/* ---------- 1. SCROLL REVEAL ---------- */

const observer = new IntersectionObserver(
    entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.14 }
);

document.querySelectorAll(".reveal").forEach(element => observer.observe(element));

/* ---------- 2. ORDER ONLINE ----------
   Paste your store links between the quotes below.
   Until a link is added, that app shows as "Coming soon". */

const ORDER_LINKS = {
    foodpanda: "https://foodpanda.go.link/ktX00",   
    grab: "https://app.grab.com/open?screenType=GRABFOOD&merchantID=2-C75GRUAVLBEHJA&og_title=WHYCOFFEE+CAFE+-+Bulacao&og_image=https%3A%2F%2Fhuawei-food-cms.grab.com%2FMerchants%2F2-C75GRUAVLBEHJA%2Fphotos%2Fb63348d6-8b65-4783-99d1-223b9b93737b__store_cover__2026__06__25__07__46__01.jpeg&deeplink_safe_id=c58c14842386c794654850e9cfeb5009fa6e35860958a68634277a85b6e8337f&redirection=https%3A%2F%2Ffood.grab.com%2Fph%2Fen%2Frestaurant%2Fonline-delivery%2F2-C75GRUAVLBEHJA%3FsourceID%3D20261128_032336_D5ED1FB100AB42FC9D0026F2220C643E_MEXMPS&short_link_code=MjDKIkEy"       
};

const orderDialog = $("#order-dialog");

document.querySelectorAll("[data-platform]").forEach(link => {

    const url = ORDER_LINKS[link.dataset.platform];
    const status = $("[data-status]", link);

    if (url) {

        link.href = url;

        link.addEventListener("click", () => {
            if (typeof gtag === "function") {
                gtag("event", "order_click", { platform: link.dataset.platform });
            }
        });

    } else {

        link.classList.add("is-soon");
        link.setAttribute("aria-disabled", "true");
        link.removeAttribute("target");
        status.textContent = "Coming soon";

    }

});

/* One listener covers every "Order now" button, including ones added later. */
document.addEventListener("click", event => {

    const opener = event.target.closest("[data-order-open]");

    if (!opener || typeof orderDialog.showModal !== "function") return;

    event.preventDefault();
    orderDialog.showModal();

});

$("#order-close").addEventListener("click", () => orderDialog.close());

orderDialog.addEventListener("click", event => {
    if (event.target === orderDialog) orderDialog.close();
});

/* ---------- 3. MOBILE MENU ---------- */

const menuToggle = $("#menu-toggle");
const mobileMenu = $("#mobile-menu");

function setMenu(open) {
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileMenu.hidden = !open;
}

menuToggle.addEventListener("click", () => {
    setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});

mobileMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") setMenu(false);
});

window.matchMedia("(min-width: 801px)").addEventListener("change", event => {
    if (event.matches) setMenu(false);
});

/* ---------- 4. MENU: best sellers, "See all", drink popup ---------- */

(function initMenu() {

    const track = $("#menu-track");
    if (!track || typeof MENU_ITEMS === "undefined") return;

    const section = $("#menu");
    const eyebrow = $("#menu-eyebrow");
    const tools = $("#menu-tools");
    const search = $("#menu-search");
    const count = $("#menu-count");
    const controls = $("#menu-controls");
    const prev = $("#menu-prev");
    const next = $("#menu-next");
    const allButton = $("#menu-all");

    const bestLabel = eyebrow.textContent;
    const hasBest = MENU_ITEMS.some(item => item.best);
    const categories = [...new Set(MENU_ITEMS.map(item => item.category))];

    const chips = [
        { id: "all", label: "All drinks" },
        { id: "best", label: "Best sellers" },
        ...categories.map(category => ({ id: "cat:" + category, label: category }))
    ];

    /* expanded = false shows the best sellers row; true shows every drink. */
    const state = { chip: "all", query: "", expanded: false };

    const selectChip = buildChips($("#menu-chips"), chips, id => {
        state.chip = id;
        render();
    });

    function matches(item) {

        const chipOk =
            state.chip === "all" ||
            (state.chip === "best" && item.best) ||
            state.chip === "cat:" + item.category;

        const text = (item.name + " " + item.category + " " + item.description).toLowerCase();

        return chipOk && text.includes(state.query);

    }

    function visibleEntries() {

        const entries = MENU_ITEMS.map((item, index) => ({ item, index }));

        if (!state.expanded) return hasBest ? entries.filter(entry => entry.item.best) : entries;

        return entries.filter(entry => matches(entry.item));

    }

    function cardHtml({ item, index }) {

        const media = item.image
            ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy">`
            : `<img class="mark" src="images/logo.png" alt="" width="96" height="96">`;

        return `
            <article class="menu-card">
                <div class="menu-image${item.image ? "" : " is-empty"}">
                    ${media}
                    ${item.best ? '<span class="badge-best">★ Best seller</span>' : ""}
                </div>
                <div class="menu-info">
                    <span class="menu-cat">${escapeHtml(item.category)}</span>
                    <div class="menu-title">
                        <h3><button class="card-open" type="button" data-drink="${index}" aria-haspopup="dialog">${escapeHtml(item.name)}</button></h3>
                        <span class="price">₱${escapeHtml(item.price)}</span>
                    </div>
                    <p>${escapeHtml(item.description)}</p>
                </div>
            </article>`;

    }

    function updateArrows() {

        if (state.expanded) {
            controls.hidden = true;
            return;
        }

        const overflows = track.scrollWidth > track.clientWidth + 2;
        controls.hidden = !overflows;
        prev.disabled = track.scrollLeft <= 2;
        next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;

    }

    function render() {

        const entries = visibleEntries();

        selectChip(state.chip);

        track.classList.toggle("is-grid", state.expanded);
        tools.hidden = !state.expanded;
        eyebrow.textContent = state.expanded ? "The full menu" : bestLabel;
        allButton.textContent = state.expanded ? "Back to best sellers" : "See all drinks";
        allButton.setAttribute("aria-expanded", String(state.expanded));

        if (state.expanded) track.removeAttribute("tabindex");
        else track.setAttribute("tabindex", "0");

        track.innerHTML = entries.length
            ? entries.map(cardHtml).join("")
            : `<div class="empty">
                   <p>No drinks match that search.</p>
                   <button class="btn btn-outline" type="button" data-reset>Show all drinks</button>
               </div>`;

        track.scrollLeft = 0;

        const bestOnly = state.expanded ? state.chip === "best" : hasBest;
        const noun = bestOnly
            ? (entries.length === 1 ? "best seller" : "best sellers")
            : (entries.length === 1 ? "drink" : "drinks");

        count.textContent = entries.length + " " + noun +
            (state.expanded && state.query ? " matching “" + search.value.trim() + "”" : "");

        updateArrows();

    }

    allButton.addEventListener("click", () => {

        state.expanded = !state.expanded;
        state.chip = "all";
        state.query = "";
        search.value = "";

        render();
        scrollToEl(state.expanded ? tools : section);

    });

    search.addEventListener("input", () => {
        state.query = search.value.trim().toLowerCase();
        render();
    });

    track.addEventListener("click", event => {

        if (event.target.closest("[data-reset]")) {
            state.chip = "all";
            state.query = "";
            search.value = "";
            render();
            return;
        }

        const card = event.target.closest("[data-drink]");
        if (card) openDrink(Number(card.dataset.drink));

    });

    function step() {
        const card = $(".menu-card", track);
        return card ? card.getBoundingClientRect().width + 20 : track.clientWidth;
    }

    prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
    next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
    track.addEventListener("scroll", updateArrows, { passive: true });
    window.addEventListener("resize", updateArrows);

    /* ----- drink popup ----- */

    const dialog = $("#drink-dialog");
    const media = $("#drink-media");
    const select = $("#drink-option");
    const optionWrap = $("#drink-option-wrap");
    const priceEl = $("#drink-price");

    let options = [];
    let current = null;

    bindDialog(dialog);

    function formatPrice(value) {
        return "₱" + (Number.isInteger(Number(value)) ? Number(value) : Number(value).toFixed(2));
    }

    function showPrice() {
        const chosen = options[select.selectedIndex];
        const price = chosen && chosen.price != null ? chosen.price : current.price;
        priceEl.textContent = formatPrice(price);
    }

    function openDrink(index) {

        current = MENU_ITEMS[index];
        if (!current) return;

        options = (current.options || []).map(option =>
            typeof option === "string" ? { label: option } : option
        );

        media.innerHTML = current.image
            ? `<img src="${escapeHtml(current.image)}" alt="${escapeHtml(current.name)}">`
            : `<img class="mark" src="images/logo.png" alt="" width="130" height="130">`;

        $("#drink-cat").textContent = current.category;
        $("#drink-title").textContent = current.name;
        $("#drink-desc").textContent = current.description;

        select.innerHTML = options.map((option, i) =>
            `<option value="${i}">${escapeHtml(option.label)}${option.price != null ? " (" + formatPrice(option.price) + ")" : ""}</option>`
        ).join("");

        optionWrap.hidden = options.length === 0;

        showPrice();
        dialog.showModal();
        $(".dialog-scroll", dialog).scrollTop = 0;

    }

    select.addEventListener("change", showPrice);
    $("#drink-find").addEventListener("click", goToBranches);

    render();

})();

/* ---------- 5. BRANCHES: city filters, search, cards, branch details ---------- */

(function initBranches() {

    const list = $("#branch-list");
    if (!list || typeof BRANCHES === "undefined") return;

    const search = $("#branch-search");
    const count = $("#branch-count");

    const cities = [...new Set(BRANCHES.map(branch => branch.city))];

    const chips = [
        { id: "all", label: "All branches" },
        ...cities.map(city => ({ id: "city:" + city, label: city }))
    ];

    const state = { chip: "all", query: "" };

    const selectChip = buildChips($("#branch-chips"), chips, id => {
        state.chip = id;
        render();
    });

    function matches(branch) {

        const chipOk = state.chip === "all" || state.chip === "city:" + branch.city;
        const text = (branch.name + " " + branch.city + " " + branch.address + " " + (branch.landmarks || []).join(" ")).toLowerCase();

        return chipOk && text.includes(state.query);

    }

    function mapsUrl(branch) {
        return branch.maps ||
            "https://www.google.com/maps/search/?api=1&query=" +
            encodeURIComponent("Whycoffee " + (branch.address.startsWith("Add") ? branch.city : branch.address));
    }

    function cardHtml({ branch, index }) {

        const soon = branch.status === "soon";

        const media = branch.image
            ? `<img class="cover" src="${escapeHtml(branch.image)}" alt="${escapeHtml(branch.name)}" loading="lazy">`
            : `<img class="mark" src="images/logo.png" alt="" width="96" height="96">`;

        return `
            <article class="branch-card">
                <div class="branch-photo">
                    ${media}
                    ${soon ? '<span class="branch-status">Opening soon</span>' : ""}
                </div>
                <div class="branch-body">
                    <span class="branch-city">${ICON.pin}${escapeHtml(branch.city)}</span>
                    <h3>${escapeHtml(branch.name)}</h3>
                    <p class="branch-address">${escapeHtml(branch.address)}</p>
                    <div class="branch-foot">
                        <span class="branch-hours">${ICON.clock}${escapeHtml(soon ? "Opening soon" : branch.hours)}</span>
                        <div class="branch-actions">
                            <button class="card-open text-link" type="button" data-branch="${index}" aria-haspopup="dialog">View branch ↗</button>
                            <a class="text-link" href="${escapeHtml(mapsUrl(branch))}" target="_blank" rel="noopener">Get directions ↗</a>
                        </div>
                    </div>
                </div>
            </article>`;

    }

    function render() {

        const found = BRANCHES
            .map((branch, index) => ({ branch, index }))
            .filter(entry => matches(entry.branch));

        selectChip(state.chip);

        list.innerHTML = found.length
            ? found.map(cardHtml).join("")
            : `<div class="empty">
                   <p>No branches match that search.</p>
                   <button class="btn btn-outline" type="button" data-reset>Show all branches</button>
               </div>`;

        count.textContent = found.length + (found.length === 1 ? " branch found" : " branches found");

    }

    search.addEventListener("input", () => {
        state.query = search.value.trim().toLowerCase();
        render();
    });

    list.addEventListener("click", event => {

        if (event.target.closest("[data-reset]")) {
            state.chip = "all";
            state.query = "";
            search.value = "";
            render();
            return;
        }

        const card = event.target.closest("[data-branch]");
        if (card) openBranch(Number(card.dataset.branch));

    });

    /* ----- branch details popup ----- */

    const dialog = $("#branch-dialog");
    const detail = $("#branch-detail");

    bindDialog(dialog);

    function detailHtml(branch) {

        const soon = branch.status === "soon";
        const name = escapeHtml(branch.name);

        const about = branch.about ||
            "Visit our " + branch.city + " branch for good coffee, slow moments and a warm welcome.";

        const bestNames = (typeof MENU_ITEMS !== "undefined")
            ? MENU_ITEMS.filter(item => item.best).map(item => item.name)
            : [];

        const picks = (branch.picks && branch.picks.length ? branch.picks : bestNames).slice(0, 4);
        const landmarks = branch.landmarks || [];
        const tags = branch.tags || [];

        const place = branch.address.toLowerCase().includes(branch.city.toLowerCase())
            ? branch.address
            : branch.address + ", " + branch.city;

        const hoursText = soon ? "Opening soon" : branch.hours;

        const photo = branch.image
            ? `<img class="cover" src="${escapeHtml(branch.image)}" alt="${name}">`
            : `<img class="mark" src="images/logo.png" alt="" width="120" height="120">`;

        const row = (label, value) =>
            `<div class="bd-row"><span>${label}</span><strong>${escapeHtml(value)}</strong></div>`;

        const faq = [
            ["Where is " + branch.name + "?",
                branch.name + " is at " + place + "."],
            ["What are the opening hours at " + branch.name + "?",
                soon ? "This branch is opening soon. Check back for the opening date."
                     : "We're open " + branch.hours + ". Hours can change on holidays."],
            ["What can I order here?",
                "You can order from our full menu" +
                (picks.length ? ", including favourites like " + picks.join(", ") : "") +
                ". Availability can vary by branch, so ask the team for today's details."]
        ].map(([question, answer]) =>
            `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`
        ).join("");

        return `
            <div class="bd-head">
                <span class="branch-city">${ICON.pin}${escapeHtml(branch.city)}</span>
                <h2 id="branch-title">${name}</h2>
                <p>${escapeHtml(about)}</p>
            </div>

            <div class="bd-main">
                <div class="bd-photo">${photo}</div>

                <div class="bd-info">
                    <h3>Come sit with us.</h3>
                    ${row("Find us", branch.address)}
                    ${row("Opening hours", hoursText)}
                    ${landmarks.length ? row("Nearby landmarks", landmarks.join(" · ")) : ""}
                    

                    <div class="bd-actions">
                        <a class="btn" href="${escapeHtml(mapsUrl(branch))}" target="_blank" rel="noopener">Get directions ↗</a>
                        <button class="btn btn-outline" type="button" data-order-open>Order for delivery ↗</button>
                    </div>

                    <p class="bd-note">Hours and drink availability can change on holidays. Check with the branch for today's details.</p>

                    ${tags.length ? `<ul class="bd-tags">${tags.map(tag => `<li>${escapeHtml(tag)}</li>`).join("")}</ul>` : ""}
                </div>
            </div>

            <div class="bd-faq">
                <h3>Before you visit</h3>
                <div>${faq}</div>
            </div>`;

    }

    function openBranch(index) {

        const branch = BRANCHES[index];
        if (!branch) return;

        detail.innerHTML = detailHtml(branch);
        dialog.setAttribute("aria-labelledby", "branch-title");
        dialog.showModal();
        $(".dialog-scroll", dialog).scrollTop = 0;

    }

    render();

})();

/* ---------- 6. HERO PHOTO SLIDESHOW ---------- */

(function initHero() {

    const box = $("#hero-slides");
    if (!box || typeof HERO_IMAGES === "undefined" || !HERO_IMAGES.length) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const seconds = (typeof HERO_SECONDS === "number" && HERO_SECONDS > 1) ? HERO_SECONDS : 5;

    /* The first photo is already in the page, so reuse it and add the rest. */
    const slides = HERO_IMAGES.map((image, index) => {

        const img = (index === 0 && $(".hero-slide", box)) || document.createElement("img");

        img.className = "hero-slide" + (index === 0 ? " is-active" : "");
        img.src = image.src;
        img.alt = image.alt || "";

        if (!img.isConnected) {
            img.decoding = "async";
            box.appendChild(img);
        }

        return img;

    });

    if (slides.length < 2) return;

    const dotsWrap = document.createElement("div");
    dotsWrap.className = "hero-dots";

    const dots = slides.map((_, index) => {

        const dot = document.createElement("button");

        dot.type = "button";
        dot.className = "hero-dot";
        dot.setAttribute("aria-label", "Show photo " + (index + 1) + " of " + slides.length);
        if (index === 0) dot.setAttribute("aria-current", "true");

        dot.addEventListener("click", () => {
            show(index);
            start();
        });

        dotsWrap.appendChild(dot);

        return dot;

    });

    box.appendChild(dotsWrap);

    let current = 0;
    let timer = null;

    function show(index) {
        slides[current].classList.remove("is-active");
        dots[current].removeAttribute("aria-current");
        current = index;
        slides[current].classList.add("is-active");
        dots[current].setAttribute("aria-current", "true");
    }

    function stop() {
        clearInterval(timer);
        timer = null;
    }

    function start() {

        stop();

        if (reduceMotion.matches) return;

        timer = setInterval(() => {
            if (!document.hidden) show((current + 1) % slides.length);
        }, seconds * 1000);

    }

    box.addEventListener("mouseenter", stop);
    box.addEventListener("mouseleave", start);
    box.addEventListener("focusin", stop);
    box.addEventListener("focusout", start);

    start();

})();

/* ---------- 7. FAQ: accordion + branch summary ---------- */

(function initFaq() {

    const items = document.querySelectorAll(".faq-item");
    if (!items.length) return;

    function setOpen(item, open) {
        item.classList.toggle("is-open", open);
        $(".faq-q", item).setAttribute("aria-expanded", String(open));
    }

    /* One answer open at a time: opening a question closes the others. */
    items.forEach(item => {
        $(".faq-q", item).addEventListener("click", () => {
            const open = !item.classList.contains("is-open");
            items.forEach(other => setOpen(other, false));
            setOpen(item, open);
        });
    });

    /* Keep "Where are your branches located?" in step with data.js. */
    const summary = $("#faq-branches");
    if (!summary || typeof BRANCHES === "undefined" || !BRANCHES.length) return;

    const join = list => list.length < 3
        ? list.join(" and ")
        : list.slice(0, -1).join(", ") + " and " + list[list.length - 1];

    const shortName = branch => branch.name.replace(/\s*branch$/i, "");

    function byCity(branches) {
        const cities = {};
        branches.forEach(branch => {
            (cities[branch.city] = cities[branch.city] || []).push(shortName(branch));
        });
        return Object.keys(cities).map(city => city + " (" + join(cities[city]) + ")");
    }

    const open = BRANCHES.filter(branch => branch.status !== "soon");
    const soon = BRANCHES.filter(branch => branch.status === "soon");

    summary.textContent = join(byCity(open.length ? open : BRANCHES));

    const soonNote = $("#faq-soon");
    if (soonNote && soon.length && open.length) {
        soonNote.textContent = " Opening soon: " + join(soon.map(shortName)) + ".";
    }

})();

/* ---------- 8. CUSTOMER INQUIRY FORM (Netlify Forms) ----------
   The form is sent to Netlify with fetch(). The success message only appears
   when Netlify answers "OK". On any other result (including when the site is
   not running on Netlify, such as opening the file on your computer) the
   error message is shown instead. */

(function initInquiry() {

    const form = $("#inquiry-form");
    if (!form) return;

    /* We show our own messages. Without JavaScript the browser's checks still run. */
    form.noValidate = true;

    const submit = $("#inquiry-submit");
    const spinner = $(".spinner", submit);
    const label = $(".btn-label", submit);
    const labelText = label.textContent;
    const errorBox = $("#inquiry-error");
    const success = $("#inquiry-success");
    const subject = $("[name='subject']", form);
    const branchSelect = $("#inq-branch");

    let sending = false;

    /* Branch dropdown follows the branches listed in data.js. */
    if (branchSelect && typeof BRANCHES !== "undefined" && BRANCHES.length) {

        const general = "General Inquiry / All Branches";

        branchSelect.innerHTML =
            `<option value="${general}">${general}</option>` +
            BRANCHES.map(branch => {
                const text = branch.name.replace(/\s*branch$/i, "") + " (" + branch.city + ")";
                return `<option value="${escapeHtml(text)}">${escapeHtml(text)}</option>`;
            }).join("");

    }

    /* ----- validation ----- */

    const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const checks = {
        "inq-name": value => value.trim().length < 2 ? "Please enter your full name." : "",
        "inq-email": value => !value.trim()
            ? "Please enter your email address."
            : (EMAIL.test(value.trim()) ? "" : "That email address doesn’t look right. Please check it."),
        "inq-type": value => !value ? "Please choose an inquiry type." : "",
        "inq-message": value => !value.trim()
            ? "Please write your message."
            : (value.trim().length < 10 ? "Please add a little more detail (at least 10 characters)." : "")
    };

    const ids = Object.keys(checks);

    function setError(input, message) {
        input.closest(".field").classList.toggle("has-error", Boolean(message));
        input.setAttribute("aria-invalid", message ? "true" : "false");
        $("#" + input.id + "-error").textContent = message;
    }

    function validate(input) {
        const message = checks[input.id](input.value);
        setError(input, message);
        return !message;
    }

    function validateAll() {

        let firstInvalid = null;

        ids.forEach(id => {
            const input = $("#" + id);
            if (!validate(input) && !firstInvalid) firstInvalid = input;
        });

        return firstInvalid;

    }

    ids.forEach(id => {

        const input = $("#" + id);
        const hasError = () => input.closest(".field").classList.contains("has-error");

        /* Check when leaving a field, but don't nag fields that were never touched. */
        input.addEventListener("blur", () => {
            if (input.value !== "" || hasError()) validate(input);
        });

        /* Once a field shows an error, re-check as the visitor fixes it. */
        input.addEventListener("input", () => {
            if (hasError()) validate(input);
        });

        input.addEventListener("change", () => {
            if (hasError()) validate(input);
        });

    });

    /* ----- sending ----- */

    function setLoading(on) {
        sending = on;
        submit.disabled = on;
        submit.setAttribute("aria-busy", String(on));
        spinner.hidden = !on;
        label.textContent = on ? "Sending…" : labelText;
    }

    function showSuccess() {

        const firstName = $("#inq-name").value.trim().split(/\s+/)[0];

        $("#inquiry-thanks-name").textContent = firstName ? ", " + firstName : "";
        $("#inquiry-thanks-email").textContent = $("#inq-email").value.trim();

        form.reset();
        ids.forEach(id => setError($("#" + id), ""));

        form.hidden = true;
        success.hidden = false;
        success.focus();

    }

    function showError() {
        errorBox.hidden = false;
        errorBox.focus();
        errorBox.scrollIntoView({ block: "nearest" });
    }

    form.addEventListener("submit", async event => {

        event.preventDefault();

        if (sending) return;

        errorBox.hidden = true;

        const firstInvalid = validateAll();

        if (firstInvalid) {
            firstInvalid.focus();
            return;
        }

        subject.value = "Why Coffee inquiry: " + $("#inq-type").value + " · " + branchSelect.value;

        setLoading(true);

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 20000);

        try {

            const response = await fetch("/", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams(new FormData(form)).toString(),
                signal: controller.signal
            });

            if (!response.ok) throw new Error("Not accepted (status " + response.status + ")");

            showSuccess();

        } catch (error) {

            showError();

        } finally {

            clearTimeout(timer);
            setLoading(false);

        }

    });

    $("#inquiry-again").addEventListener("click", () => {
        success.hidden = true;
        form.hidden = false;
        $("#inq-name").focus();
    });

})();
