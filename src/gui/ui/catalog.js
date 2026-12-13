/* Read-only reference UI: deliberately independent of the flag-application API. */
(() => {
    "use strict";
    const data = window.FFM_REFERENCE_CATALOG;
    const view = document.getElementById("catalog-view");
    if (!view) return;
    const list = document.getElementById("catalog-list");
    if (!data || !Array.isArray(data.flags)) {
        list.textContent = "Reference catalog could not be loaded. Reinstall or restore catalog-data.js.";
        return;
    }
    const search = document.getElementById("catalog-search");
    const onlyNew = document.getElementById("catalog-only-new");
    const feedback = document.getElementById("catalog-feedback");
    const previous = document.getElementById("catalog-prev");
    const next = document.getElementById("catalog-next");
    const filters = [...view.querySelectorAll("[data-catalog-type]")];
    const pageSize = 40;
    let type = "all";
    let page = 0;

    document.getElementById("catalog-total").textContent = data.flags.length.toLocaleString();
    document.getElementById("catalog-new").textContent = data.flags.filter((f) => !f.in_baseline).length.toLocaleString();
    document.getElementById("catalog-duplicates").textContent = data.duplicates_removed.toLocaleString();
    document.querySelector(".catalog-nav-count").textContent = data.flags.length;
    document.querySelector(".catalog-source-badge").title = "Imported " + data.imported_on + "; compared with " + data.baseline_version;
    onlyNew.title = "Compared by name with bundled catalog " + data.baseline_version + ". Not a compatibility check.";

    async function copyName(name, button) {
        try {
            if (navigator.clipboard && window.isSecureContext) {
                await navigator.clipboard.writeText(name);
            } else {
                // WebView file:// contexts do not always expose Clipboard API.
                const input = document.createElement("textarea");
                input.value = name;
                input.style.cssText = "position:fixed;left:-9999px;top:0";
                document.body.appendChild(input);
                try {
                    input.select();
                    if (!document.execCommand("copy")) throw new Error("Clipboard unavailable");
                } finally {
                    input.remove();
                    button.focus();
                }
            }
            feedback.textContent = "Copied: " + name;
        } catch (_) {
            feedback.textContent = "Could not copy. Select the flag name and copy it manually.";
        }
    }

    function render() {
        const term = search.value.trim().toLowerCase();
        const matches = data.flags.filter((flag) =>
            (type === "all" || flag.type === type) &&
            (!onlyNew.checked || !flag.in_baseline) &&
            flag.name.toLowerCase().includes(term)
        );
        const pages = Math.max(1, Math.ceil(matches.length / pageSize));
        page = Math.min(page, pages - 1);
        list.replaceChildren();
        const fragment = document.createDocumentFragment();
        for (const flag of matches.slice(page * pageSize, (page + 1) * pageSize)) {
            const row = document.createElement("div");
            row.className = "catalog-row";
            const name = document.createElement("span");
            name.className = "catalog-name";
            name.textContent = flag.name;
            const kind = document.createElement("span");
            kind.className = "catalog-type";
            kind.textContent = flag.type;
            kind.title = "Inferred from name prefix; not verified";
            const origin = document.createElement("span");
            origin.className = "catalog-origin";
            origin.textContent = flag.in_baseline ? "In baseline" : "Additional";
            const copy = document.createElement("button");
            copy.type = "button";
            copy.className = "catalog-copy";
            copy.textContent = "Copy";
            copy.setAttribute("aria-label", "Copy " + flag.name);
            copy.addEventListener("click", () => copyName(flag.name, copy));
            row.append(name, kind, origin, copy);
            fragment.appendChild(row);
        }
        if (!matches.length) {
            const empty = document.createElement("p");
            empty.className = "catalog-empty";
            empty.textContent = "No matching names. Try a shorter search or reset the filters.";
            fragment.appendChild(empty);
        }
        list.appendChild(fragment);
        document.getElementById("catalog-result-count").textContent = matches.length.toLocaleString() + " of " + data.flags.length + " names";
        document.getElementById("catalog-page").textContent = (page + 1) + " / " + pages;
        previous.disabled = page === 0;
        next.disabled = page >= pages - 1;
    }

    function resetPage() { page = 0; render(); }
    search.addEventListener("input", resetPage);
    onlyNew.addEventListener("change", resetPage);
    filters.forEach((button) => button.addEventListener("click", () => {
        type = button.dataset.catalogType;
        filters.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
        resetPage();
    }));
    function turnPage(delta) {
        page += delta;
        render();
        view.scrollTop = 0;
    }
    previous.addEventListener("click", () => turnPage(-1));
    next.addEventListener("click", () => turnPage(1));
    document.addEventListener("keydown", (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && !event.altKey) {
            event.preventDefault();
            window.switchTab("catalog");
            search.focus();
            search.select();
        }
    });
    render();
})();
