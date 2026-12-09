"use strict";

/* =====================================================
   ENGLISH CHALLENGES — VERSION 8 (JSON-BACKED)

   01. Curriculum loader (curriculum.json)
   02. Application & storage
   03. Navigation & UI
   04. Flashcards
   05. Speaking & recording
   06. Initialization
   ===================================================== */


/* =====================================================
   01. CURRICULUM LOADER
   ===================================================== */

const CURRICULUM_URL = "./curriculum.json";

let CHALLENGES = [];
let TYPE_META = {};
let TYPE_GUIDES = {};
let TOOLBOX = [];
const TOOL_INDEX = new Map();
let contentLoaded = false;

function rebuildToolIndex() {
    TOOL_INDEX.clear();

    for (const group of TOOLBOX) {
        for (const section of group.sections || []) {
            for (const item of section.items || []) {
                TOOL_INDEX.set(item.id, item);
            }
        }
    }
}

async function loadCurriculum() {
    const response = await fetch(CURRICULUM_URL, { cache: "no-cache" });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status} while loading ${CURRICULUM_URL}`);
    }

    const curriculum = await response.json();

    if (
        !curriculum ||
        !Array.isArray(curriculum.challenges) ||
        !Array.isArray(curriculum.toolbox) ||
        !curriculum.typeMeta || typeof curriculum.typeMeta !== "object" ||
        !curriculum.typeGuides || typeof curriculum.typeGuides !== "object"
    ) {
        throw new Error("Invalid curriculum.json structure.");
    }

    CHALLENGES = curriculum.challenges;
    TYPE_META = curriculum.typeMeta;
    TYPE_GUIDES = curriculum.typeGuides;
    TOOLBOX = curriculum.toolbox;
    rebuildToolIndex();
    contentLoaded = true;
}

/* =====================================================
   06. APPLICATION & STORAGE
   ===================================================== */

const $ = id => document.getElementById(id);

function el(tag, cls = "", text = "", lang = "") {
    const node = document.createElement(tag);
    node.className = cls;
    node.textContent = text;
    if (lang) node.lang = lang;
    return node;
}

function div(cls, ...children) {
    const node = el("div", cls);
    node.append(...children);
    return node;
}

function vi(text, cls = "vi") {
    return el("p", cls, text, "vi");
}

function btn(text, fn, cls = "", lang = "") {
    const node = el("button", cls, text, lang);
    node.type = "button";
    node.addEventListener("click", fn);
    return node;
}


/* Icons */

const ICONS = {
    menu: "M4 5h16M4 12h16M4 19h16",
    search: "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14M15 15l6 6",
    bag: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4zM3 6h18M16 10a4 4 0 0 1-8 0",
    trash: "M3 6h18M19 6v14H5V6M9 6V3h6v3M9 10v6M15 10v6",
    grammar: "M4 4h5a3 3 0 0 1 3 3v14a4 4 0 0 0-4-4H4zM12 7a3 3 0 0 1 3-3h5v13h-4a4 4 0 0 0-4 4",
    vocabulary: "M12 3 3 8l9 5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5",
    speaking: "M3 4h18v13H9l-6 4zM7 9h10M7 13h6",
    toolbox: "M3 8h18v12H3zM8 8V4h8v4M3 12h18M10 12v3h4v-3",
    speaker: "M3 9v6h4l5 4V5L7 9zM15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12",
    mute: "M3 9v6h4l5 4V5L7 9zM16 9l5 6M21 9l-5 6",
    message: "M3 4h18v13H9l-6 4zM7 9h10M7 13h6",
    heart: "M12 20S3 14 3 8a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12",
    history: "M3 12a9 9 0 1 1 3 7M3 5v7h7M12 7v5l3 2",
    compare: "M3 7h17M16 3l4 4-4 4M21 17H4M8 13l-4 4 4 4",
    list: "M8 6h12M8 12h12M8 18h12M3 6h1M3 12h1M3 18h1",
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    bulb: "M9 18h6M9 22h6M8 14a6 6 0 1 1 8 0c-1 1-1 2-1 4H9c0-2 0-3-1-4",
    prev: "M15 6l-6 6 6 6",
    next: "M9 6l6 6-6 6",
    close: "M6 6l12 12M18 6 6 18",
    flip: "M17 1l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3",
    play: "M6 4l13 8-13 8z",
    mic: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M8 22h8",
    stop: "M6 6h12v12H6z",
    download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
    note: "M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h8",
    info: "M12 11v6M12 7h.01M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20",
    smile: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M8 14a4 4 0 0 0 8 0M8 9h.01M16 9h.01",
    effect: "M3 17l6-6 4 4 8-10M15 5h6v6",
    link: "M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2M14 11a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2"
};

function icon(key) {
    return `<svg viewBox="0 0 24 24"
        fill="none" stroke="currentColor"
        stroke-width="1.7" stroke-linecap="round"
        stroke-linejoin="round" aria-hidden="true">
        <path d="${ICONS[key] || ICONS.grid}"/>
    </svg>`;
}

function iconBox(key) {
    const node = el("span", "svg-icon");
    node.innerHTML = icon(key);
    return node;
}

function iconBtn(key, label, fn, cls = "icon-button") {
    const node = btn("", fn, cls);
    node.innerHTML = icon(key);
    node.title = label;
    node.setAttribute("aria-label", label);
    return node;
}


/* Persistent storage

   Version 7 saves a single data snapshot.
   If no V7 data exists, read the old V4/V5/V6 keys.
   Old storage is NOT deleted.
*/

const STORAGE_KEY = "english-challenges-v7";

function readJSON(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
    } catch {
        return fallback;
    }
}

function safeObject(value) {
    return value && typeof value === "object" && !Array.isArray(value)
        ? value : {};
}

function loadData() {
    const old = safeObject(readJSON(STORAGE_KEY, null));

    let oldSound = true;
    try {
        oldSound = localStorage.getItem("english-click-sound") !== "off";
    } catch {}

    const rawCart = old.cart ??
        readJSON("english-challenges-cart-v1", []);

    return {
        progress: safeObject(
            old.progress ?? readJSON("english-challenges-v1", {})
        ),
        cart: Array.isArray(rawCart)
            ? [...new Set(rawCart.filter(k => typeof k === "string"))]
            : [],
        notes: safeObject(
            old.notes ?? readJSON("english-challenges-notes-v1", {})
        ),
        sound: typeof old.sound === "boolean" ? old.sound : oldSound
    };
}

let data = loadData();


function persist() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

        $("status").textContent =
            "Tiến độ, giỏ hàng và ghi chú đã lưu được giữ trên trình duyệt này.";

        return true;
    } catch (error) {
        console.warn("Storage error:", error);

        $("status").textContent =
            "Không thể lưu dữ liệu trên trình duyệt này.";

        return false;
    }
}


/* Application state */

const MODULES = [
    ["grammar", "Grammar", "rose", "en"],
    ["vocabulary", "Từ vựng trong bài", "blue", "vi"],
    ["speaking", "Speaking Questions", "rose", "en"],
    ["toolbox", "Toolbox", "gold", "en"]
];

let challenge = "all";
let currentModule = "home";
let query = "";
let view = "bank";

let speakingGroup = null;
let toolboxGroup = null;
let toolboxReturn = null;

let queue = [];
let position = 0;
let revealed = false;
let support = true;

let sidebarOpen = innerWidth > 760;

let timerId = null;
let remaining = 20;

let recordingCleanup = null;


/* Data helpers */

function normalize(value) {
    return String(value ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/đ/g, "d");
}

function itemKey(item) {
    return [
        item.challenge,
        item.module,
        item.deck || "",
        item.id
    ].join(":");
}

function typeMeta(type) {
    return TYPE_META[type] || {
        title: type,
        color: "rose",
        icon: "message"
    };
}

function withMeta(c, m, records, deck = "") {
    return records.map(item => ({
        ...item,
        challenge: c,
        module: m,
        deck
    }));
}

function allFor(m, global = false) {
    return CHALLENGES
        .filter(c => global || challenge === "all" || c.id === challenge)
        .flatMap(c => {
            if (m === "vocabulary") {
                return ["B", "C", "D"].flatMap(d =>
                    withMeta(c.id, m, c["deck" + d] || [], d)
                );
            }

            return withMeta(c.id, m, c[m] || []);
        });
}

function matchesQuery(item) {
    const term = normalize(query.trim());

    if (!term) return true;
    if (normalize(JSON.stringify(item)).includes(term)) return true;

    return Boolean(
        item.type &&
        normalize(typeMeta(item.type).title).includes(term)
    );
}

function recordsFor(m) {
    return allFor(m).filter(matchesQuery);
}

function moduleTitle(m) {
    return MODULES.find(row => row[0] === m)?.[1] || "Home";
}

function scope() {
    if (currentModule === "toolbox" || currentModule === "cart") {
        return "All challenges";
    }

    return challenge === "all"
        ? "All challenges"
        : `Challenge ${challenge}`;
}


/* Sound effects — no pronunciation API */

let audioContext = null;

function playTone(type = "pop") {
    if (!data.sound) return;

    try {
        const Engine = window.AudioContext || window.webkitAudioContext;
        if (!Engine) return;

        audioContext ??= new Engine();

        if (audioContext.state === "suspended") {
            audioContext.resume().catch(() => {});
        }

        const notes = {
            pop: [610],
            flip: [420, 580],
            correct: [620, 840],
            wrong: [260, 200],
            chime: [523, 659, 784]
        }[type] || [610];

        notes.forEach((hz, i) => {
            const osc = audioContext.createOscillator();
            const gain = audioContext.createGain();
            const start = audioContext.currentTime + i * .065;

            osc.type = "sine";
            osc.frequency.value = hz;

            gain.gain.setValueAtTime(.0001, start);
            gain.gain.exponentialRampToValueAtTime(.032, start + .008);
            gain.gain.exponentialRampToValueAtTime(.0001, start + .19);

            osc.connect(gain);
            gain.connect(audioContext.destination);

            osc.start(start);
            osc.stop(start + .20);

            osc.onended = () => {
                osc.disconnect();
                gain.disconnect();
            };
        });
    } catch {}
}

document.addEventListener("click", event => {
    const target = event.target.closest?.("button, summary");

    if (!target || target.disabled || target.dataset.sound === "custom") {
        return;
    }

    playTone("pop");
}, true);

function renderSoundButton() {
    $("sound").innerHTML = icon(data.sound ? "speaker" : "mute");
    $("sound").setAttribute("aria-pressed", String(data.sound));
    $("sound").title = data.sound ? "Mute sound" : "Enable sound";
}


/* Toast */

let toastTimer = null;

function showToast(message) {
    const toast = $("toast");

    toast.replaceChildren(
        iconBox("info"),
        el("span", "", message, "vi")
    );

    toast.classList.add("show");
    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 3500);
}


/* Save transaction

   Roll back the change if localStorage fails.
*/

function commitData(change, message = "", sound = "chime") {
    const before = JSON.stringify(data);

    change();

    if (!persist()) {
        data = JSON.parse(before);
        playTone("wrong");
        showToast("Chưa lưu được dữ liệu. Hãy thử lại.");
        return false;
    }

    renderNav();

    if (message) {
        showToast(message);
        playTone(sound);
    }

    return true;
}


/* Progress */

function ratingOf(item) {
    return data.progress[itemKey(item)] || "";
}

function percentage(records) {
    if (!records.length) return 0;

    return Math.round(
        records.filter(item => ratingOf(item) === "known").length
        / records.length * 100
    );
}


/* Shopping cart */

function inCart(item) {
    return data.cart.includes(itemKey(item));
}

function addCartKey(item) {
    const key = itemKey(item);
    if (!data.cart.includes(key)) data.cart.push(key);
}

function removeCartKey(item) {
    data.cart = data.cart.filter(key => key !== itemKey(item));
}

function wordItem(question, word) {
    return {
        ...word,
        id: `${question.id}-${word.id}`,
        challenge: question.challenge,
        module: "speakingWord",
        deck: "",
        questionId: question.id
    };
}

function selectedWords(question) {
    return (question.words || []).filter(word =>
        inCart(wordItem(question, word))
    );
}

function getSpeakingNote(question) {
    const note = data.notes[itemKey(question)];
    return typeof note === "string" ? note : "";
}

function migrateCart() {
    for (const question of allFor("speaking", true)) {
        if (selectedWords(question).length) {
            addCartKey(question);
        }
    }
}

function resolveCartItems() {
    const all = [
        ...allFor("grammar", true),
        ...allFor("vocabulary", true),
        ...allFor("speaking", true)
    ];

    const lookup = new Map(all.map(item => [itemKey(item), item]));

    return data.cart.map(key => lookup.get(key)).filter(Boolean);
}

function toggleRegularCart(item) {
    const removing = inCart(item);

    return commitData(
        () => removing ? removeCartKey(item) : addCartKey(item),
        removing ? "Đã bỏ khỏi giỏ." : "Đã thêm vào giỏ.",
        removing ? "pop" : "chime"
    );
}

function saveSpeaking(question, note, word = null) {
    return commitData(() => {
        addCartKey(question);

        if (word) {
            addCartKey(wordItem(question, word));
        }

        data.notes[itemKey(question)] = note;

    }, word
        ? "Đã lưu từ vựng và thẻ Speaking."
        : "Đã lưu thẻ Speaking và ghi chú."
    );
}

function deleteCartItem(item) {
    return commitData(() => {
        removeCartKey(item);

        if (item.module === "speaking") {
            for (const word of item.words || []) {
                removeCartKey(wordItem(item, word));
            }

            delete data.notes[itemKey(item)];
        }

    }, "Đã bỏ thẻ khỏi giỏ.", "pop");
}


/* =====================================================
   07. NAVIGATION & UI
   ===================================================== */

function setSidebar(open) {
    sidebarOpen = open;
    $("layout").classList.toggle("collapsed", !open);
    $("menu").setAttribute("aria-expanded", String(open));
}

function renderChallenges() {
    const container = $("challenges");
    const oldScroll = container.scrollTop;

    container.replaceChildren();

    const ids = [
        "all",
        ...Array.from({ length: 30 }, (_, i) => i + 1)
    ];

    for (const id of ids) {
        const lesson = CHALLENGES.find(c => c.id === id);

        const button = btn("", () => {
            stopSession();

            challenge = id;
            view = "bank";
            queue = [];
            speakingGroup = null;
            toolboxReturn = null;
            query = "";
            $("search").value = "";

            if (innerWidth <= 760) setSidebar(false);

            render();

        }, [
            "challenge",
            challenge === id ? "active" : "",
            id !== "all" && !lesson ? "empty" : ""
        ].join(" "));

        const label = div(
            "challenge-label",
            el("span", "", id === "all" ? "All" : `Challenge ${id}`)
        );

        if (lesson) {
            label.append(el("small", "", lesson.title));
        }

        button.append(label);

        if (lesson) {
            button.append(el("span", "dot"));
        }

        button.setAttribute(
            "aria-current",
            challenge === id ? "true" : "false"
        );

        container.append(button);
    }

    container.scrollTop = oldScroll;
}

function navigate(m, keepQuery = false) {
    if (!contentLoaded) return;
    stopSession();

    currentModule = m;
    view = "bank";
    queue = [];
    speakingGroup = null;
    toolboxGroup = null;
    toolboxReturn = null;

    if (!keepQuery) {
        query = "";
        $("search").value = "";
    }

    render();
}

function renderNav() {
    const nav = $("nav");
    nav.replaceChildren();

    // Shopping cart is FIRST.

    const cartButton = btn(
        "",
        () => navigate("cart"),
        `nav-btn nav-cart ${currentModule === "cart" ? "active" : ""}`,
        "vi"
    );

    cartButton.append(
        iconBox("bag"),
        el("span", "", "Giỏ hàng", "vi")
    );

    if (resolveCartItems().length) {
        const dot = el("span", "nav-cart-dot");
        dot.setAttribute("aria-hidden", "true");
        cartButton.append(dot);
    }

    cartButton.setAttribute(
        "aria-current",
        currentModule === "cart" ? "page" : "false"
    );

    nav.append(cartButton);

    for (const [id, name, , lang] of [
        ["home", "Home", "", "en"],
        ...MODULES
    ]) {
        const button = btn(
            name,
            () => navigate(id),
            `nav-btn ${currentModule === id ? "active" : ""}`,
            lang
        );

        button.setAttribute(
            "aria-current",
            currentModule === id ? "page" : "false"
        );

        nav.append(button);
    }
}


/* Common components */

function heading(title, subtitle = "", lang = "en") {
    const node = div(
        "heading",
        el("p", "eyebrow", scope()),
        el("h1", "", title, lang)
    );

    if (subtitle) node.append(vi(subtitle, "desc"));
    return node;
}

function empty(root, message = "") {
    root.append(div(
        "empty-state",
        vi(message || (
            query.trim()
                ? "Không tìm thấy nội dung phù hợp."
                : "Chưa có nội dung cho Challenge này."
        ))
    ));
}

function progressBar(percent) {
    const line = div("progress-line");
    const fill = el("i");
    fill.style.width = `${percent}%`;
    line.append(fill);
    return line;
}

function tile(name, iconName, color, action, lang = "en", records = null) {
    const button = btn("", action, "tile");
    const image = div(`tile-icon ${color}`);
    image.innerHTML = icon(iconName);

    button.append(image, el("strong", "", name, lang));

    if (records !== null) {
        const percent = percentage(records);
        button.append(
            el("small", "", `${percent}%`),
            progressBar(percent)
        );
    }

    return button;
}

function bagButton(item) {
    const button = iconBtn("bag", "Thêm vào giỏ", () => {
        toggleRegularCart(item);
        update();
    }, "mini-bag-btn");

    button.dataset.sound = "custom";

    function update() {
        const saved = inCart(item);

        button.classList.toggle("saved", saved);
        button.title = saved ? "Bỏ khỏi giỏ" : "Thêm vào giỏ";
        button.setAttribute("aria-label", button.title);
        button.setAttribute("aria-pressed", String(saved));
    }

    update();
    return button;
}

function practiceButton(records, label = "Practice") {
    const button = btn("", () => start(records), "primary");

    button.append(iconBox("play"), document.createTextNode(` ${label}`));
    button.disabled = !records.length;

    return button;
}


/* Home */

function renderHome(root) {
    const lesson = CHALLENGES.find(c => c.id === challenge);

    root.append(heading(
        challenge === "all"
            ? "Your learning space"
            : lesson
                ? `Challenge ${challenge} · ${lesson.title}`
                : `Challenge ${challenge}`
    ));

    const grid = div("module-grid");

    for (const [id, name, color, lang] of MODULES) {
        const records = ["grammar", "vocabulary"].includes(id)
            ? recordsFor(id)
            : null;

        grid.append(tile(
            name, id, color,
            () => navigate(id, true),
            lang, records
        ));
    }

    root.append(grid);
}


/* Card banks */

function renderCardList(root, records, singleColumn = false) {
    const grid = div(singleColumn ? "question-list" : "card-grid");

    records.forEach((item, index) => {
        const isSpeaking = item.module === "speaking";

        const bag = isSpeaking
            ? iconBtn("bag", "Mở thẻ để lưu", () => {
                start(records, index);

                if (!inCart(item)) {
                    $("main").querySelector(".speaking-save")?.click();
                }
            }, `mini-bag-btn ${inCart(item) ? "saved" : ""}`)
            : bagButton(item);

        const card = div(
            `bank-card ${ratingOf(item)}`,

            div(
                "bank-card-top",
                el(
                    "small", "",
                    isSpeaking ? typeMeta(item.type).title : "Question",
                    isSpeaking ? "vi" : "en"
                ),
                bag
            ),

            btn(
                isSpeaking ? item.question : item.front,
                () => start(records, index),
                "bank-open",
                "en"
            )
        );

        grid.append(card);
    });

    root.append(grid);
}

function renderBank(root) {
    root.append(heading(
        moduleTitle(currentModule),
        "",
        currentModule === "vocabulary" ? "vi" : "en"
    ));

    const records = recordsFor(currentModule);

    root.append(div(
        "bar",
        el("span", "white-pill", `${percentage(records)}%`),
        practiceButton(records)
    ));

    if (records.length) renderCardList(root, records);
    else empty(root);
}


/* Question type guide */

function openToolboxFromSpeaking(groupId) {
    const previous = {
        group: speakingGroup,
        challenge,
        query
    };

    navigate("toolbox");

    toolboxReturn = previous;
    toolboxGroup = groupId;

    render();
}

function returnToSpeaking() {
    const origin = toolboxReturn;

    if (!origin) {
        navigate("speaking");
        return;
    }

    navigate("speaking");

    challenge = origin.challenge;
    speakingGroup = origin.group;
    query = origin.query;
    $("search").value = query;

    render();
}

function guideCard(item, color) {
    return div(
        `guide-card ${color}`,
        el("p", "pattern", item.pattern, "en"),
        el("p", "example", item.example, "en"),
        vi(item.translation, "translation")
    );
}

function toolNote(text) {
    return div("tool-note", iconBox("info"), vi(text));
}

function guidePanel(type) {
    const guide = TYPE_GUIDES[type];

    const panel = div(
        "guide-panel",
        el("h3", "", "Cách trả lời", "vi")
    );

    if (!guide) {
        panel.append(vi(
            "Trả lời trực tiếp, nêu lý do và bổ sung chi tiết.",
            "guide-flow"
        ));
        return panel;
    }

    panel.append(vi(guide.flow, "guide-flow"));

    for (const [title, group, color, ids, note] of guide.sections) {
        const link = btn(
            "",
            () => openToolboxFromSpeaking(group),
            "guide-link"
        );

        link.append(
            iconBox("toolbox"),
            el("span", "", "Toolbox")
        );

        const section = div(
            "guide-section",
            div(
                "guide-header",
                el("strong", "", title, "vi"),
                link
            )
        );

        for (const id of ids) {
            const item = TOOL_INDEX.get(id);

            if (item) {
                section.append(guideCard(item, color));
            }
        }

        if (note) section.append(toolNote(note));

        panel.append(section);
    }

    return panel;
}


/* Speaking question categories */

function renderSpeakingBank(root) {
    const all = recordsFor("speaking");

    if (speakingGroup === null) {
        root.append(heading(
            "Speaking Questions",
            "Chọn loại câu hỏi để luyện tập."
        ));

        if (!all.length) {
            empty(root);
            return;
        }

        const grid = div("category-grid");

        grid.append(tile("All", "grid", "rose", () => {
            speakingGroup = "all";
            render();
        }));

        for (const type of new Set(all.map(q => q.type))) {
            const meta = typeMeta(type);

            grid.append(tile(
                meta.title,
                meta.icon,
                meta.color,
                () => {
                    speakingGroup = type;
                    render();
                },
                "vi"
            ));
        }

        root.append(grid);
        return;
    }

    const isAll = speakingGroup === "all";

    const records = isAll
        ? all
        : all.filter(q => q.type === speakingGroup);

    root.append(heading(
        isAll ? "Speaking Questions" : typeMeta(speakingGroup).title,
        "",
        isAll ? "en" : "vi"
    ));

    root.append(div(
        "bar",
        iconBtn("prev", "Quay lại các loại câu hỏi", () => {
            speakingGroup = null;
            render();
        }),
        practiceButton(records)
    ));

    if (!records.length) {
        empty(root);
        return;
    }

    // No crowded question type tab bar.

    if (isAll) {
        renderCardList(root, records);
    } else {
        const left = div("");
        renderCardList(left, records, true);

        root.append(div(
            "speaking-split",
            left,
            guidePanel(speakingGroup)
        ));
    }
}


/* Toolbox cards */

function renderToolCard(item) {
    const card = div(
        "tool-card",
        el("h3", "tool-pattern", item.pattern, "en")
    );

    if (item.reading) {
        card.append(el("p", "tool-reading", item.reading, "en"));
    }

    card.append(div(
        "tool-example",
        el("p", "example", item.example, "en"),
        vi(item.translation, "translation")
    ));

    if (item.note) card.append(toolNote(item.note));

    return card;
}

function renderToolSection(section, items = section.items) {
    return div(
        "toolbox-section",
        vi(section.title, "toolbox-section-title"),
        div("toolbox-card-grid", ...items.map(renderToolCard))
    );
}


/* Yes / No and liking intensity scales */

function renderScale(group) {
    const grid = div("scale-grid");
    grid.style.setProperty("--scale-cols", group.sections.length);

    for (const section of group.sections) {
        const box = div(
            `scale-item ${section.tone}`,
            vi(section.title)
        );

        for (const item of section.items) {
            const phrase = item.pattern
                .replace(/\s*\+\s*NP\s*\/\s*V-ing\s*$/, "...")
                .replace(/^NP\s*\/\s*V-ing\s*\+\s*/, "... ");

            box.append(el("p", "", phrase, "en"));
        }

        grid.append(box);
    }

    const yesNo = group.id === "yes-no";

    return div(
        "tool-scale",

        vi(
            yesNo
                ? "Mức độ khẳng định và phủ định"
                : "Mức độ yêu thích",
            "toolbox-section-title"
        ),

        div("scale-track"),
        grid,

        vi(
            yesNo
                ? "Absolutely, Definitely và 100% cùng thuộc nhóm khẳng định mạnh. Of course còn hàm ý điều đó là hiển nhiên. Đây không phải một thang đo tuyệt đối."
                : "Các nhóm thể hiện sắc thái gần đúng. Obsessed with, sick and tired of và drives me crazy còn có những sắc thái nghĩa riêng.",
            "translation"
        )
    );
}


/* Equivalent structures */

function equivalenceBlock(id, color) {
    const item = TOOL_INDEX.get(id);

    return div(
        `equivalence-block ${color}`,
        el("strong", "", item.example, "en"),
        el("p", "form", item.pattern, "en"),
        vi(item.translation, "translation")
    );
}

function renderEquivalence() {
    return div(
        "equivalence",

        vi("Đánh giá một đối tượng", "toolbox-section-title"),

        div(
            "equivalence-grid",
            equivalenceBlock("find-object", "rose"),
            equivalenceBlock("think-object", "blue"),
            equivalenceBlock("for-me", "green")
        ),

        vi("Đánh giá một hành động", "toolbox-section-title"),

        div(
            "equivalence-grid two",
            equivalenceBlock("find-it", "rose"),
            equivalenceBlock("it-for-me", "blue")
        ),

        vi(
            "Các câu trong mỗi nhóm diễn đạt gần như cùng một ý trong ngữ cảnh đánh giá cá nhân.",
            "translation"
        )
    );
}


/* Toolbox navigation */

function renderToolbox(root) {
    const term = normalize(query.trim());

    if (toolboxReturn) {
        root.append(div(
            "bar",
            btn("‹ Quay lại Speaking", returnToSpeaking, "", "vi")
        ));
    }

    // Search all global Toolbox cards.

    if (term) {
        root.append(heading(
            "Toolbox",
            "Tìm cấu trúc theo chức năng, ví dụ hoặc nghĩa."
        ));

        const page = div("toolbox-page");
        let found = false;

        for (const group of TOOLBOX) {
            const matches = group.sections.map(section => ({
                section,
                items: section.items.filter(item =>
                    normalize(
                        JSON.stringify(item) + group.title + section.title
                    ).includes(term)
                )
            })).filter(result => result.items.length);

            if (!matches.length) continue;

            found = true;
            page.append(el("h2", "", group.title, "vi"));

            for (const result of matches) {
                page.append(renderToolSection(result.section, result.items));
            }
        }

        if (found) root.append(page);
        else empty(root, "Không tìm thấy cấu trúc phù hợp.");

        return;
    }

    // Group landing page.

    if (toolboxGroup === null) {
        root.append(heading(
            "Toolbox",
            "Bạn muốn diễn đạt điều gì?"
        ));

        const grid = div("toolbox-menu");

        for (const group of TOOLBOX) {
            grid.append(tile(
                group.title,
                group.icon,
                group.color,
                () => {
                    toolboxGroup = group.id;
                    render();
                },
                "vi"
            ));
        }

        root.append(grid);
        return;
    }

    // Individual Toolbox group.

    const group = TOOLBOX.find(g => g.id === toolboxGroup);

    if (!group) {
        toolboxGroup = null;
        render();
        return;
    }

    root.append(heading(group.title, "", "vi"));

    root.append(div(
        "bar",
        btn("‹ Toolbox", () => {
            toolboxGroup = null;
            render();
        })
    ));

    const page = div("toolbox-page");

    if (["yes-no", "likes"].includes(group.id)) {
        page.append(renderScale(group));
    }

    if (group.id === "opinions") {
        page.append(renderEquivalence());
    }

    for (const section of group.sections) {
        page.append(renderToolSection(section));
    }

    root.append(page);
}


/* Cart view */

function renderCart(root) {
    const records = resolveCartItems().filter(item => {
        if (!query.trim()) return true;

        if (item.module === "speaking") {
            return normalize([
                item.question,
                typeMeta(item.type).title,
                ...selectedWords(item).map(w => w.chunk + " " + w.meaning),
                getSpeakingNote(item)
            ].join(" ")).includes(normalize(query));
        }

        return matchesQuery(item);
    });

    root.append(heading(
        "Giỏ hàng",
        "Những thẻ bạn đã lưu để luyện tập lại.",
        "vi"
    ));

    root.append(div(
        "bar",
        el("span"),
        practiceButton(records, "Ôn giỏ")
    ));

    if (!records.length) {
        empty(root, query.trim()
            ? "Không tìm thấy thẻ phù hợp."
            : "Giỏ hàng đang trống."
        );
        return;
    }

    const list = div("cart-list");

    records.forEach((item, index) => {
        const isSpeaking = item.module === "speaking";

        const label = isSpeaking
            ? "Speaking"
            : item.module === "grammar"
                ? "Grammar"
                : "Từ vựng trong bài";

        const info = div(
            "cart-info",
            el("span", "cart-category", label),
            el(
                "strong", "",
                isSpeaking ? item.question : item.front,
                "en"
            )
        );

        if (isSpeaking) {
            const words = selectedWords(item);

            if (words.length) {
                info.append(div(
                    "cart-words",
                    ...words.map(word =>
                        el("span", "cart-word", word.chunk, "en")
                    )
                ));
            } else {
                info.append(vi("Chưa có từ vựng đã lưu.", "translation"));
            }

            const note = getSpeakingNote(item);

            if (note.trim()) {
                info.append(div(
                    "cart-note",
                    vi("Ghi chú", "note-label"),
                    vi(note, "note-preview")
                ));
            }
        }

        const remove = iconBtn(
            "trash",
            "Xóa thẻ này khỏi giỏ",
            () => {
                if (isSpeaking &&
                    !confirm("Bỏ câu hỏi này cùng từ vựng và ghi chú đã lưu?")) {
                    return;
                }

                if (deleteCartItem(item)) render();
            }
        );

        list.append(div(
            "cart-item",
            info,
            div(
                "cart-actions",
                iconBtn("play", "Ôn thẻ này", () => start(records, index)),
                remove
            )
        ));
    });

    root.append(list);
}


/* =====================================================
   08. STUDY SESSION & FLASHCARDS
   ===================================================== */

function stopClock() {
    if (timerId !== null) clearInterval(timerId);
    timerId = null;
    remaining = 20;
}

function stopSession() {
    stopClock();

    if (recordingCleanup) {
        const cleanup = recordingCleanup;
        recordingCleanup = null;
        cleanup();
    }
}

function start(records, index = 0) {
    if (!records.length) return;

    stopSession();

    queue = records;
    position = index;
    view = "study";
    revealed = false;

    // Guided practice is always the default
    // when starting a new session.

    support = true;

    render();
}

function advance(delta) {
    const next = position + delta;

    if (next < 0 || next >= queue.length) return;

    stopSession();

    position = next;
    revealed = false;

    playTone("pop");
    render();
}

function backToBank() {
    stopSession();

    queue = [];
    view = "bank";

    render();
}

function rate(item, rating) {
    const ok = commitData(() => {
        data.progress[itemKey(item)] = rating;
    });

    if (!ok) return;

    playTone(
        rating === "known"
            ? "correct"
            : rating === "again"
                ? "wrong"
                : "pop"
    );

    if (position === queue.length - 1) {
        backToBank();
    } else {
        stopSession();
        position++;
        revealed = false;
        render();
    }
}

function studyBar(root) {
    const item = queue[position];

    const label = item.module === "grammar"
        ? "Grammar"
        : item.module === "speaking"
            ? "Speaking"
            : "Vocabulary";

    root.append(div(
        "bar study-top",
        el("span", "white-pill", `${label} ${position + 1}/${queue.length}`),
        iconBtn("close", "Đóng thẻ", backToBank)
    ));
}

function moveButton(delta) {
    const button = iconBtn(
        delta < 0 ? "prev" : "next",
        delta < 0 ? "Thẻ trước" : "Thẻ tiếp theo",
        () => advance(delta),
        "ctrl-round"
    );

    button.dataset.sound = "custom";

    button.disabled = delta < 0
        ? position === 0
        : position === queue.length - 1;

    return button;
}

function peekCard(item, direction) {
    const button = btn(
        item.question || item.front,
        () => advance(direction),
        `peek-card ${direction < 0 ? "prev" : "next"}`,
        "en"
    );

    button.dataset.sound = "custom";
    button.setAttribute(
        "aria-label",
        direction < 0 ? "Thẻ trước" : "Thẻ tiếp theo"
    );

    return button;
}

function exampleBox(example, translation = "") {
    const box = div(
        "example-box",
        el("p", "example", example, "en")
    );

    if (translation) {
        box.append(vi(translation, "translation"));
    }

    return box;
}

function renderFlash(root, item) {
    const panel = div("study");
    const stage = div("carousel-stage");

    if (position > 0) {
        stage.append(peekCard(queue[position - 1], -1));
    }

    if (position < queue.length - 1) {
        stage.append(peekCard(queue[position + 1], 1));
    }

    const scene = div("card-scene");
    const flip = div("flip-card");

    const front = el("article", "card-face front");
    const back = el("article", "card-face back");

    // No grammar title that reveals the answer.

    front.append(
        el("span", "face-label", "Question"),
        el("p", "prompt", item.front, "en"),
        vi("Chạm để xem đáp án", "card-footnote")
    );

    back.append(
        el("span", "face-label", "Answer"),
        el("p", "answer", item.answer, "en")
    );

    if (item.rule) back.append(vi(item.rule, "rule"));

    if (item.example) {
        back.append(exampleBox(item.example, item.translation));
    }

    if (item.application) {
        back.append(
            vi("Thử vận dụng", "card-footnote"),
            exampleBox(item.application)
        );
    }

    back.append(vi("Chạm để quay lại câu hỏi", "card-footnote"));

    function updateFlip() {
        flip.classList.toggle("is-flipped", revealed);

        front.tabIndex = revealed ? -1 : 0;
        back.tabIndex = revealed ? 0 : -1;

        front.inert = revealed;
        back.inert = !revealed;

        front.setAttribute("aria-hidden", String(revealed));
        back.setAttribute("aria-hidden", String(!revealed));
    }

    function flipCard() {
        revealed = !revealed;
        playTone("flip");
        updateFlip();
    }

    // Both sides are interactive.

    for (const face of [front, back]) {
        face.setAttribute("role", "button");

        face.addEventListener("click", flipCard);

        face.addEventListener("keydown", event => {
            if (event.key === "Enter" || event.code === "Space") {
                event.preventDefault();
                event.stopPropagation();

                flipCard();
                (revealed ? back : front).focus();
            }
        });
    }

    flip.append(front, back);
    scene.append(flip);
    stage.append(scene);

    panel.append(stage);

    const bag = btn("", () => {
        toggleRegularCart(item);
        updateBag();
    }, "ctrl-pill", "vi");

    bag.dataset.sound = "custom";

    function updateBag() {
        const saved = inCart(item);

        bag.classList.toggle("in-cart", saved);

        bag.replaceChildren(
            iconBox("bag"),
            el("span", "", saved ? "Đã lưu" : "Thêm vào giỏ", "vi")
        );
    }

    const flipButton = iconBtn(
        "flip",
        "Lật thẻ",
        flipCard,
        "ctrl-round"
    );

    flipButton.dataset.sound = "custom";

    panel.append(div(
        "modal-controls",
        moveButton(-1),
        flipButton,
        bag,
        moveButton(1)
    ));

    // Ratings are always visible.

    const ratings = div("rating");

    for (const [key, label] of [
        ["again", "Chưa nhớ"],
        ["hesitant", "Còn do dự"],
        ["known", "Nhớ rồi"]
    ]) {
        const button = btn(
            label,
            () => rate(item, key),
            key,
            "vi"
        );

        button.dataset.sound = "custom";
        ratings.append(button);
    }

    panel.append(ratings);

    updateFlip();
    updateBag();

    root.append(panel);
}


/* =====================================================
   09. SPEAKING & RECORDING
   ===================================================== */


/* Independent 20-second timer */

function runClock(button) {
    if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
        button.textContent = `▷ ${remaining}s`;
        return;
    }

    if (remaining <= 0) remaining = 20;

    const deadline = Date.now() + remaining * 1000;

    button.textContent = `${remaining}s`;

    timerId = setInterval(() => {
        remaining = Math.max(
            0,
            Math.ceil((deadline - Date.now()) / 1000)
        );

        button.textContent = `${remaining}s`;

        if (remaining === 0) {
            clearInterval(timerId);
            timerId = null;
            remaining = 20;

            button.textContent = "▷ 20s";

            playTone("chime");
        }
    }, 100);
}


/* Recording controller

   Each Speaking card owns its own recorder.
   Switching modes does not destroy it.
   Leaving the card destroys it.
*/

function recordingPanel(item) {
    const box = div("record-panel");
    const message = vi("", "translation record-message");

    message.setAttribute("aria-live", "polite");

    const player = el("audio", "record-player");
    player.controls = true;
    player.hidden = true;
    player.preload = "metadata";

    let stream = null;
    let recorder = null;
    let blob = null;
    let url = "";
    let disposed = false;
    let pending = false;
    let generation = 0;

    function releaseStream(target = stream) {
        target?.getTracks().forEach(track => track.stop());

        if (stream === target) {
            stream = null;
        }
    }

    function discardAudio() {
        player.pause();
        player.removeAttribute("src");
        player.load();
        player.hidden = true;

        if (url) URL.revokeObjectURL(url);

        url = "";
        blob = null;
        download.hidden = true;
    }

    function cleanup() {
        disposed = true;
        generation++;

        if (recorder && recorder.state !== "inactive") {
            try { recorder.stop(); } catch {}
        }

        releaseStream();
        discardAudio();

        recorder = null;
        pending = false;
    }

    recordingCleanup = cleanup;

    const download = iconBtn(
        "download",
        "Tải bản ghi xuống máy",
        () => {
            if (!blob) return;

            const mime = blob.type;

            const extension = mime.includes("mp4")
                ? "m4a"
                : mime.includes("ogg")
                    ? "ogg"
                    : mime.includes("wav")
                        ? "wav"
                        : "webm";

            const filename = item.question
                .replace(/[<>:"/\\|?*\x00-\x1f]/g, "")
                .replace(/[. ]+$/g, "")
                .trim()
                .slice(0, 140) || "Speaking recording";

            const downloadURL = URL.createObjectURL(blob);

            const link = el("a");

            link.href = downloadURL;
            link.download = `${filename}.${extension}`;

            document.body.append(link);
            link.click();
            link.remove();

            setTimeout(() => {
                URL.revokeObjectURL(downloadURL);
            }, 30000);
        },
        "ctrl-round"
    );

    download.hidden = true;

    const record = btn("", async () => {
        if (disposed || pending) return;

        if (recorder?.state === "recording") {
            record.disabled = true;
            recorder.stop();
            return;
        }

        if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
            message.textContent =
                "Hãy mở website bằng localhost hoặc HTTPS để sử dụng microphone.";
            return;
        }

        // Keep an old recording until permission
        // for a replacement has been granted.

        const run = ++generation;

        pending = true;
        record.disabled = true;
        message.textContent = "Đang xin quyền sử dụng microphone...";

        let requestedStream = null;

        try {
            requestedStream = await navigator.mediaDevices.getUserMedia({
                audio: true
            });

            if (disposed || run !== generation) {
                releaseStream(requestedStream);
                return;
            }

            stream = requestedStream;

            const formats = [
                "audio/webm;codecs=opus",
                "audio/mp4",
                "audio/ogg;codecs=opus",
                "audio/webm"
            ];

            const supported = typeof MediaRecorder.isTypeSupported === "function"
                ? formats.find(format => MediaRecorder.isTypeSupported(format))
                : null;

            const localRecorder = supported
                ? new MediaRecorder(stream, { mimeType: supported })
                : new MediaRecorder(stream);

            recorder = localRecorder;

            const chunks = [];

            localRecorder.ondataavailable = event => {
                if (event.data.size) chunks.push(event.data);
            };

            localRecorder.onstop = () => {
                releaseStream(requestedStream);

                if (disposed || run !== generation) return;

                recorder = null;
                pending = false;

                blob = new Blob(chunks, {
                    type: localRecorder.mimeType ||
                        chunks[0]?.type || "audio/webm"
                });

                if (blob.size) {
                    url = URL.createObjectURL(blob);
                    player.src = url;
                    player.hidden = false;
                    download.hidden = false;

                    message.textContent =
                        "Bạn có thể nghe lại hoặc tải bản ghi xuống máy.";
                } else {
                    blob = null;
                    message.textContent =
                        "Bản ghi chưa có âm thanh. Hãy thử ghi âm lại.";
                }

                record.disabled = false;
                record.classList.remove("recording");

                setLabel("mic", "Ghi âm lại");
            };

            localRecorder.onerror = () => {
                if (disposed || run !== generation) return;

                generation++;

                if (localRecorder.state !== "inactive") {
                    try { localRecorder.stop(); } catch {}
                }

                releaseStream(requestedStream);
                recorder = null;
                pending = false;

                record.disabled = false;
                record.classList.remove("recording");

                setLabel("mic", "Ghi âm lại");

                message.textContent =
                    "Không thể hoàn thành bản ghi. Hãy thử lại.";
            };

            localRecorder.start();

            // Replace the old audio only after recording starts.

            discardAudio();

            pending = false;
            record.disabled = false;
            record.classList.add("recording");

            setLabel("stop", "Dừng ghi âm");

            message.textContent = "Đang ghi âm...";

        } catch (error) {
            releaseStream(requestedStream);

            if (disposed || run !== generation) return;

            recorder = null;
            pending = false;

            record.disabled = false;
            record.classList.remove("recording");

            setLabel("mic", blob ? "Ghi âm lại" : "Ghi âm");

            message.textContent =
                "Không ghi âm được. Hãy kiểm tra quyền microphone của trình duyệt.";

            console.warn("Microphone error:", error);
        }

    }, "record-button", "vi");

    // Avoid click sounds when starting the microphone.

    record.dataset.sound = "custom";

    function setLabel(iconName, label) {
        record.replaceChildren(
            iconBox(iconName),
            el("span", "", label, "vi")
        );
    }

    setLabel("mic", "Ghi âm");

    box.append(
        div("record-actions", record, player, download),
        message,
        vi(
            "Bản ghi chỉ tồn tại khi bạn đang mở thẻ này. Hãy lưu xuống máy nhé!",
            "record-reminder"
        )
    );

    return box;
}


/* Complete Speaking card */

function renderSpeaking(root, item) {
    const card = div("panel speaking study");

    const timer = btn(
        `▷ ${remaining}s`,
        () => runClock(timer),
        "timer"
    );

    // Notes are shared by both modes.

    const note = el("textarea", "speaking-note-input");

    note.id = "speakingNote";
    note.lang = "vi";
    note.rows = 2;
    note.placeholder = "Viết ghi chú của bạn ở đây...";
    note.value = getSpeakingNote(item);

    const noteStatus = vi("", "note-status");

    const noteLabel = el(
        "label", "note-label", "Ghi chú của bạn", "vi"
    );

    noteLabel.htmlFor = note.id;

    const noteBox = div(
        "speaking-note",
        div("note-heading", iconBox("note"), noteLabel),
        note,
        noteStatus
    );


    /* Save/update card */

    const saveButton = btn("", () => {
        if (!inCart(item) && !selectedWords(item).length) {
            warning.hidden = false;
            return;
        }

        saveCard();
    }, "ctrl-pill speaking-save", "vi");

    saveButton.dataset.sound = "custom";

    function syncSaveButton() {
        const saved = inCart(item);
        const dirty = note.value !== getSpeakingNote(item);

        saveButton.classList.toggle("in-cart", saved);

        saveButton.replaceChildren(
            iconBox("bag"),
            el(
                "span", "",
                saved
                    ? dirty ? "Lưu thay đổi" : "Đã lưu"
                    : "Lưu thẻ Speaking",
                "vi"
            )
        );

        noteStatus.textContent = dirty
            ? "Ghi chú chưa được lưu."
            : saved
                ? "Ghi chú đã được lưu cùng thẻ."
                : "Ghi chú sẽ được lưu khi bạn lưu thẻ hoặc chọn từ vựng.";
    }

    function saveCard(word = null) {
        const ok = saveSpeaking(item, note.value, word);

        if (!ok) {
            noteStatus.textContent =
                "Chưa lưu được dữ liệu. Hãy thử lại.";
            return;
        }

        warning.hidden = true;

        syncSaveButton();
        refreshWords();
    }

    // Typing alone does not save the note.

    note.addEventListener("input", syncSaveButton);


    /* Speaking vocabulary */

    const grid = div("vocab-grid");

    function refreshWords() {
        grid.replaceChildren();

        // In the cart, show only previously saved words.

        const words = currentModule === "cart"
            ? selectedWords(item)
            : item.words || [];

        for (const word of words) {
            const entry = wordItem(item, word);
            const saved = inCart(entry);

            const bag = iconBtn(
                "bag",
                saved ? "Bỏ từ khỏi giỏ" : "Lưu từ vựng và thẻ Speaking",
                () => {
                    if (inCart(entry)) {
                        // Removing a word keeps its parent question.
                        const ok = commitData(
                            () => removeCartKey(entry),
                            "Đã bỏ từ khỏi thẻ Speaking.",
                            "pop"
                        );

                        if (ok) {
                            refreshWords();
                            syncSaveButton();
                        }

                    } else {
                        // Saving any word saves:
                        // Word + question + current note.
                        saveCard(word);
                    }
                },
                `mini-bag-btn ${saved ? "saved" : ""}`
            );

            bag.dataset.sound = "custom";
            bag.setAttribute("aria-pressed", String(saved));

            grid.append(div(
                "word-row",

                div(
                    "word-top",
                    el("strong", "", word.chunk, "en"),
                    bag
                ),

                div(
                    "word-meta",
                    el("span", "ipa", `/${word.ipa}/`),
                    el("span", "form", word.form, "en")
                ),

                vi(word.meaning, "translation")
            ));
        }

        if (!words.length) {
            grid.append(vi(
                "Chưa có từ vựng đã lưu.",
                "translation"
            ));
        }
    }


    /* Hints */

    const hint = div("hint");
    hint.hidden = true;

    for (const [label, pattern] of item.hints || []) {
        hint.append(div(
            "hint-step",
            vi(label),
            el("p", "pattern", pattern, "en")
        ));
    }

    const hintButton = btn("", () => {
        hint.hidden = !hint.hidden;
        syncHint();
    }, "hint-button");

    function syncHint() {
        hintButton.replaceChildren(
            iconBox("bulb"),
            el(
                "span", "",
                hint.hidden ? "Hint" : "Ẩn gợi ý",
                hint.hidden ? "en" : "vi"
            )
        );

        hintButton.setAttribute("aria-expanded", String(!hint.hidden));
    }


    /* Test and Guided practice */

    const testPane = div(
        "speaking-mode-pane",
        vi("Trả lời bằng lời của bạn.", "test-instruction")
    );

    const guidedPane = div(
        "speaking-mode-pane",

        div(
            "speaking-section",
            el("h3", "section-title", "Từ vựng Speaking", "vi"),
            grid
        ),

        div("speaking-section", hintButton, hint)
    );

    const guidedButton = btn(
        "Guided practice",
        () => setMode(true)
    );

    const testButton = btn(
        "Test",
        () => setMode(false)
    );

    function setMode(guided) {
        support = guided;

        testPane.hidden = guided;
        guidedPane.hidden = !guided;

        guidedButton.classList.toggle("active", guided);
        testButton.classList.toggle("active", !guided);

        guidedButton.setAttribute("aria-pressed", String(guided));
        testButton.setAttribute("aria-pressed", String(!guided));

        // No rerender.
        // Audio, timer and notes remain untouched.
    }


    /* Warning when no words have been selected */

    const warning = div(
        "save-warning",

        vi("Nếu không lưu một số từ vựng, thẻ này trong giỏ hàng sẽ không có từ!"),

        div(
            "warning-actions",

            btn(
                "Vẫn lưu câu hỏi",
                () => saveCard(),
                "",
                "vi"
            ),

            btn(
                "Chọn từ vựng",
                () => {
                    warning.hidden = true;
                    setMode(true);
                    grid.scrollIntoView({
                        behavior: "smooth",
                        block: "nearest"
                    });
                },
                "primary",
                "vi"
            )
        )
    );

    warning.hidden = true;


    /* Recorder shared by BOTH modes */

    const recorderBox = recordingPanel(item);


    /* Initial state */

    refreshWords();
    syncSaveButton();
    syncHint();
    setMode(support);


    /* Assemble */

    card.append(
        div(
            "speaking-header",
            el("span", "type-label", typeMeta(item.type).title, "vi"),
            timer
        ),

        el("h2", "", item.question, "en"),

        div(
            "mode-bar",
            div("segmented", guidedButton, testButton)
        ),

        guidedPane,
        testPane,

        // Always visible.

        recorderBox,
        noteBox,
        warning,

        div(
            "modal-controls",
            moveButton(-1),
            saveButton,
            moveButton(1)
        )
    );

    root.append(card);
}


/* =====================================================
   10. INITIALIZATION
   ===================================================== */

function render() {
    const main = $("main");

    // Defensive cleanup if a full render occurs
    // while a recording controller still exists.

    if (recordingCleanup) {
        recordingCleanup();
        recordingCleanup = null;
        stopClock();
    }

    main.replaceChildren();

    renderNav();
    renderChallenges();

    if (view === "study" && queue[position]) {
        const item = queue[position];

        studyBar(main);

        if (item.module === "speaking") {
            renderSpeaking(main, item);
        } else {
            renderFlash(main, item);
        }

    } else if (currentModule === "home") {
        renderHome(main);

    } else if (currentModule === "cart") {
        renderCart(main);

    } else if (currentModule === "speaking") {
        renderSpeakingBank(main);

    } else if (currentModule === "toolbox") {
        renderToolbox(main);

    } else {
        renderBank(main);
    }

    main.scrollTop = 0;
}


/* Validate the content database */

function validateContent() {
    const used = new Set();

    for (const group of TOOLBOX) {
        for (const section of group.sections) {
            for (const item of section.items) {
                if (used.has(item.id)) {
                    console.error("Duplicate Toolbox ID:", item.id);
                }

                used.add(item.id);
            }
        }
    }

    for (const [type, guide] of Object.entries(TYPE_GUIDES)) {
        for (const [, group, , ids] of guide.sections) {
            if (!TOOLBOX.some(g => g.id === group)) {
                console.error("Missing Toolbox group:", type, group);
            }

            for (const id of ids) {
                if (!TOOL_INDEX.has(id)) {
                    console.error("Missing Toolbox card:", id);
                }
            }
        }
    }

    for (const lesson of CHALLENGES) {
        for (const question of lesson.speaking || []) {
            if (!question.words?.length) {
                console.warn("Missing Speaking vocabulary:", question.id);
            }

            for (const word of question.words || []) {
                if (!word.chunk || !word.ipa || !word.form || !word.meaning) {
                    console.error("Incomplete Speaking vocabulary:", question.id, word);
                }
            }
        }
    }
}


/* Toolbar */

$("menu").innerHTML = icon("menu");
$("searchIcon").innerHTML = icon("search");

$("menu").addEventListener("click", () => {
    setSidebar(!sidebarOpen);
});

$("home").addEventListener("click", () => {
    navigate("home");
});

$("sound").dataset.sound = "custom";

$("sound").addEventListener("click", () => {
    const ok = commitData(() => {
        data.sound = !data.sound;
    });

    renderSoundButton();

    if (ok && data.sound) playTone("pop");
});


/* Search */

$("search").addEventListener("input", event => {
    if (!contentLoaded) return;
    stopSession();

    query = event.target.value;
    view = "bank";
    queue = [];

    if (currentModule === "speaking") {
        speakingGroup = query.trim() ? "all" : null;
    }

    render();
});


/* Keyboard shortcuts */

document.addEventListener("keydown", event => {
    if (view !== "study") return;

    const active = document.activeElement;
    const tag = active?.tagName;

    if (
        ["INPUT", "TEXTAREA", "SELECT", "AUDIO"].includes(tag) ||
        active?.isContentEditable
    ) {
        return;
    }

    if (event.key === "Escape") {
        event.preventDefault();
        backToBank();
        return;
    }

    if (event.key === "ArrowRight") {
        event.preventDefault();
        advance(1);
        return;
    }

    if (event.key === "ArrowLeft") {
        event.preventDefault();
        advance(-1);
        return;
    }

    if (
        event.code === "Space" &&
        tag !== "BUTTON" &&
        tag !== "SUMMARY" &&
        queue[position]?.module !== "speaking"
    ) {
        event.preventDefault();

        document.querySelector(
            revealed ? ".card-face.back" : ".card-face.front"
        )?.click();
    }
});


/* Clean up microphone and temporary audio
   when leaving or reloading the page. */

window.addEventListener("pagehide", stopSession);

window.addEventListener("pageshow", event => {
    if (event.persisted) {
        data = loadData();
        renderSoundButton();
        if (contentLoaded) render();
    }
});


/* Loading & error states */

function renderLoading() {
    $("main").replaceChildren(
        div("empty-state", vi("Đang tải nội dung bài học..."))
    );
}

function renderLoadError() {
    const box = div(
        "empty-state",
        vi("Không thể tải nội dung bài học (curriculum.json). Dữ liệu đã lưu của bạn vẫn an toàn."),
        btn("Thử lại", () => init(), "primary", "vi")
    );
    $("main").replaceChildren(box);
}


/* Start */

async function init() {
    setSidebar(sidebarOpen);
    renderSoundButton();
    renderLoading();

    try {
        await loadCurriculum();
    } catch (error) {
        console.error("Failed to load curriculum.json:", error);
        renderLoadError();
        return;
    }

    validateContent();
    migrateCart();
    persist();
    render();
}

init();
