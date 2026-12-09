/* ==========================================
   TOKEN STUDIO
   JavaScript Functionality
========================================== */

/* 1. THEME MANAGEMENT */

const themeButton = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const palette = document.getElementById("color-palette");
const colors = [
    { name: "Primary", token: "--color-primary", ink: "#ffffff" },
    { name: "Secondary", token: "--color-secondary", ink: "#ffffff" },
    { name: "Success", token: "--color-success", ink: "#ffffff" },
    { name: "Danger", token: "--color-danger", ink: "#ffffff" },
    { name: "Background", token: "--color-bg", ink: "var(--color-text)" },
    { name: "Surface", token: "--color-surface", ink: "var(--color-text)" },
    { name: "Text", token: "--color-text", ink: "#ffffff" }
];

function renderColorPalette() {
    if (!palette) return;

    const styles = getComputedStyle(document.documentElement);
    palette.replaceChildren();

    colors.forEach(color => {
        const swatch = document.createElement("div");
        const label = document.createElement("span");
        const value = document.createElement("span");

        swatch.className = "color-swatch";
        swatch.style.backgroundColor = styles.getPropertyValue(color.token).trim();
        swatch.style.setProperty("--swatch-ink", color.ink);
        label.textContent = color.name;
        value.textContent = styles.getPropertyValue(color.token).trim();
        swatch.append(label, value);
        palette.appendChild(swatch);
    });
}

const savedTheme = localStorage.getItem("tokenstudio-theme");
const systemPrefersDark = window.matchMedia(
    "(prefers-color-scheme: dark)"
).matches;

const initialTheme = savedTheme || (systemPrefersDark ? "dark" : "light");
document.documentElement.dataset.theme = initialTheme;

function updateThemeButton() {
    const currentTheme = document.documentElement.dataset.theme;
    renderColorPalette();

    if (themeIcon) {
        if (currentTheme === "dark") {
            // Moon icon: click to switch to light mode
            themeIcon.innerHTML = `
                <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6.5 6.5 0 0 0 8.268 8.268c.344-.215.825-.003.803.401z"></path>
            `;
        } else {
            // Sun icon: click to switch to dark mode
            themeIcon.innerHTML = `
                <circle cx="12" cy="12" r="4"></circle>
                <path d="M12 2v2"></path>
                <path d="M12 20v2"></path>
                <path d="m4.93 4.93 1.42 1.42"></path>
                <path d="m17.65 17.65 1.42 1.42"></path>
                <path d="M2 12h2"></path>
                <path d="M20 12h2"></path>
                <path d="m6.35 17.65-1.42 1.42"></path>
                <path d="m19.07 4.93-1.42 1.42"></path>
            `;
        }
    }

    if (themeButton) {
        const label = currentTheme === "dark"
            ? "Switch to light mode"
            : "Switch to dark mode";
        themeButton.setAttribute("aria-label", label);
        themeButton.setAttribute("title", label);
    }
}

updateThemeButton();

if (themeButton) {
    themeButton.addEventListener("click", () => {
        const currentTheme = document.documentElement.dataset.theme;
        const newTheme = currentTheme === "dark" ? "light" : "dark";

        document.documentElement.dataset.theme = newTheme;
        localStorage.setItem("tokenstudio-theme", newTheme);
        updateThemeButton();
        document.dispatchEvent(new Event("tokenstudio:themechange"));
    });
}

/* 2. MOBILE NAVIGATION */

const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("main-navigation");

function closeMenu() {
    if (!menuToggle || !navigation) return;

    menuToggle.classList.remove("active");
    navigation.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation menu");
}

function openMenu() {
    if (!menuToggle || !navigation) return;

    menuToggle.classList.add("active");
    navigation.classList.add("active");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close navigation menu");
}

if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
        const isOpen = menuToggle.classList.contains("active");
        if (isOpen) closeMenu();
        else openMenu();
    });

    // Close after selecting a navigation link.
    navigation.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => closeMenu());
    });

    // Close when clicking outside the menu and toggle button.
    document.addEventListener("click", event => {
        const clickedInside = navigation.contains(event.target) ||
            menuToggle.contains(event.target);
        if (!clickedInside) closeMenu();
    });

    // Close with Escape key.
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeMenu();
    });

    // Restore desktop navigation after resizing above the breakpoint.
    window.addEventListener("resize", () => {
        if (window.innerWidth > 900) closeMenu();
    });
}

/* 3. FORM VALIDATION */

const demoForm = document.getElementById("demo-form");
const formStatus = document.getElementById("form-status");

if (demoForm && formStatus) {
    demoForm.addEventListener("submit", event => {
        event.preventDefault();

        if (!demoForm.checkValidity()) {
            demoForm.reportValidity();
            return;
        }

        formStatus.textContent =
            "Success! Your form has been submitted successfully.";
        demoForm.reset();
    });
}

/* 5. SMOOTH SCROLL NAVIGATION */

document.querySelectorAll(".header__nav a").forEach(link => {
    link.addEventListener("click", event => {
        const href = link.getAttribute("href");
        if (!href || !href.startsWith("#")) return;

        const target = document.querySelector(href);
        if (target) {
            event.preventDefault();
            target.scrollIntoView({ behavior: "smooth" });
            history.replaceState(null, "", href);
        }
    });
});


/* 6. CANVA-STYLE COLOR PICKER */

const pickerHueBar = document.getElementById("picker-hue-bar");
const pickerHueHandle = document.getElementById("picker-hue-handle");
const pickerSatBox = document.getElementById("picker-sat-box");
const pickerSatHandle = document.getElementById("picker-sat-handle");
const pickerPreviewCircle = document.getElementById("picker-preview-circle");
const pickerHexValue = document.getElementById("picker-hex-value");
const pickerTokenLabel = document.getElementById("picker-token-label");
const pickerTokenSelect = document.getElementById("picker-token-select");
const pickerReset = document.getElementById("picker-reset");

if (pickerHueBar && pickerSatBox && pickerTokenSelect) {
    let hue = 243;
    let sat = 70;
    let val = 90;

    function hexToHsv(hex) {
        const match = hex.match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
        if (!match) return { h: 243, s: 70, v: 90 };

        const [r, g, b] = match.slice(1).map(channel => parseInt(channel, 16) / 255);
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const delta = max - min;
        let h = 0;

        if (delta !== 0) {
            if (max === r) h = 60 * (((g - b) / delta) % 6);
            else if (max === g) h = 60 * ((b - r) / delta + 2);
            else h = 60 * ((r - g) / delta + 4);
        }

        return {
            h: (h + 360) % 360,
            s: max === 0 ? 0 : (delta / max) * 100,
            v: max * 100
        };
    }

    function hsvToHex(h, s, v) {
        const sNorm = s / 100;
        const vNorm = v / 100;
        const c = vNorm * sNorm;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = vNorm - c;

        let r = 0, g = 0, b = 0;
        if (h < 60) { r = c; g = x; }
        else if (h < 120) { r = x; g = c; }
        else if (h < 180) { g = c; b = x; }
        else if (h < 240) { g = x; b = c; }
        else if (h < 300) { r = x; b = c; }
        else { r = c; b = x; }

        const toHex = n => Math.round((n + m) * 255).toString(16).padStart(2, "0");
        return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    }

    function updatePickerDisplay(hex = hsvToHex(hue, sat, val)) {
        const token = pickerTokenSelect.value;
        const tokenName = pickerTokenSelect.options[pickerTokenSelect.selectedIndex].text;

        pickerSatBox.style.backgroundColor = `hsl(${hue}, 100%, 50%)`;
        pickerHueHandle.style.left = `${(hue / 360) * 100}%`;
        pickerHueHandle.style.backgroundColor = `hsl(${hue}, 100%, 50%)`;
        pickerHueBar.setAttribute("aria-valuenow", Math.round(hue));

        pickerSatHandle.style.left = `${sat}%`;
        pickerSatHandle.style.top = `${100 - val}%`;
        pickerSatBox.setAttribute("aria-valuenow", Math.round(sat));
        pickerSatBox.setAttribute("aria-valuetext", `Saturation ${Math.round(sat)}%, brightness ${Math.round(val)}%`);

        pickerPreviewCircle.style.backgroundColor = hex;
        pickerHexValue.textContent = hex;
        pickerTokenLabel.textContent = `${tokenName} (${token})`;
    }

    function applyPickerColor() {
        const hex = hsvToHex(hue, sat, val);
        const token = pickerTokenSelect.value;

        document.documentElement.style.setProperty(token, hex);
        if (token === "--color-primary") {
            const hoverHex = hsvToHex(hue, sat, Math.max(15, val - 12));
            document.documentElement.style.setProperty("--color-primary-hover", hoverHex);
        }

        updatePickerDisplay(hex);

        renderColorPalette();
    }

    function syncPickerFromToken() {
        const token = pickerTokenSelect.value;
        const tokenName = pickerTokenSelect.options[pickerTokenSelect.selectedIndex].text;
        const currentColor = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
        const color = hexToHsv(currentColor);

        hue = color.h;
        sat = color.s;
        val = color.v;
        updatePickerDisplay(currentColor);
        pickerHueBar.setAttribute("aria-valuemin", "0");
        pickerHueBar.setAttribute("aria-valuemax", "359");
        pickerSatBox.setAttribute("aria-valuemin", "0");
        pickerSatBox.setAttribute("aria-valuemax", "100");
        pickerTokenLabel.textContent = `${tokenName} (${token})`;
    }

    function handleDrag(element, onMove) {
        const update = clientX_Y => {
            const rect = element.getBoundingClientRect();
            const x = Math.min(Math.max(0, clientX_Y.clientX - rect.left), rect.width);
            const y = Math.min(Math.max(0, clientX_Y.clientY - rect.top), rect.height);
            onMove(x / rect.width, y / rect.height);
        };

        element.addEventListener("pointerdown", event => {
            element.setPointerCapture(event.pointerId);
            update(event);
        });

        element.addEventListener("pointermove", event => {
            if (event.buttons !== 1 && event.pointerType === "mouse") return;
            if (element.hasPointerCapture(event.pointerId)) {
                update(event);
            }
        });
    }

    handleDrag(pickerHueBar, rx => {
        hue = Math.min(359, Math.round(rx * 359));
        applyPickerColor();
    });

    handleDrag(pickerSatBox, (rx, ry) => {
        sat = Math.round(rx * 100);
        val = Math.round((1 - ry) * 100);
        applyPickerColor();
    });

    pickerHueBar.addEventListener("keydown", event => {
        let nextHue = hue;
        if (event.key === "ArrowLeft" || event.key === "ArrowDown") nextHue -= 1;
        else if (event.key === "ArrowRight" || event.key === "ArrowUp") nextHue += 1;
        else if (event.key === "PageDown") nextHue -= 10;
        else if (event.key === "PageUp") nextHue += 10;
        else if (event.key === "Home") nextHue = 0;
        else if (event.key === "End") nextHue = 359;
        else return;

        event.preventDefault();
        hue = Math.max(0, Math.min(359, nextHue));
        applyPickerColor();
    });

    pickerSatBox.addEventListener("keydown", event => {
        let nextSat = sat;
        let nextVal = val;
        if (event.key === "ArrowLeft") nextSat -= 1;
        else if (event.key === "ArrowRight") nextSat += 1;
        else if (event.key === "ArrowDown") nextVal -= 1;
        else if (event.key === "ArrowUp") nextVal += 1;
        else if (event.key === "Home") {
            nextSat = 0;
            nextVal = 100;
        } else if (event.key === "End") {
            nextSat = 100;
            nextVal = 0;
        } else return;

        event.preventDefault();
        sat = Math.max(0, Math.min(100, nextSat));
        val = Math.max(0, Math.min(100, nextVal));
        applyPickerColor();
    });

    pickerTokenSelect.addEventListener("change", syncPickerFromToken);
    document.addEventListener("tokenstudio:themechange", syncPickerFromToken);

    if (pickerReset) {
        pickerReset.addEventListener("click", () => {
            ["--color-primary", "--color-primary-hover", "--color-secondary", "--color-success", "--color-danger"].forEach(t => {
                document.documentElement.style.removeProperty(t);
            });
            renderColorPalette();
            syncPickerFromToken();
        });
    }

    syncPickerFromToken();
}
