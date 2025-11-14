let selectedElement = null;
let offsetX, offsetY;
let isDragging = false;
let isResizing = false;

let currentFrame = "frame1";  // default


var swiper = new Swiper(".mySwiper", {
    navigation: {
        nextEl: ".swiper-button-next",
        prevEl: ".swiper-button-prev",
    },
});


swiper.on('slideChange', () => {
    currentFrame = "frame" + (swiper.activeIndex + 1);
});

document.addEventListener("click", function (e) {
    if (e.target.classList.contains("editable")) {
        selectedElement = e.target;
        loadSettings();
    }
});

function addText() {
    const div = document.createElement("div");
    div.className = "editable";
    div.contentEditable = true;
    div.innerText = "New Text";
    div.style.left = "20px";
    div.style.top = "20px";

    addResizeHandle(div);
    makeDraggable(div);

    document.getElementById(currentFrame).appendChild(div);
}

function addImage() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = function () {
        const file = input.files[0];
        const reader = new FileReader();

        reader.onload = function (e) {
            const img = document.createElement("img");
            img.src = e.target.result;
            img.style.maxWidth = "200px";
            img.className = "editable";
            img.style.left = "20px";
            img.style.top = "20px";

            addResizeHandle(img);
            makeDraggable(img);

            document.getElementById(currentFrame).appendChild(img);
        };

        reader.readAsDataURL(file);
    };

    input.click();
}

function addResizeHandle(el) {
    const handle = document.createElement("div");
    handle.className = "resize-handle";
    el.appendChild(handle);

    handle.addEventListener("mousedown", function (e) {
        e.stopPropagation();
        selectedElement = el;
        isResizing = true;
    });

    document.addEventListener("mousemove", function (e) {
        if (!isResizing) return;

        const frame = document.getElementById(currentFrame);

        let newWidth = e.clientX - selectedElement.getBoundingClientRect().left;
        let newHeight = e.clientY - selectedElement.getBoundingClientRect().top;

        // restrict resize inside frame
        newWidth = Math.min(newWidth, frame.clientWidth - selectedElement.offsetLeft);
        newHeight = Math.min(newHeight, frame.clientHeight - selectedElement.offsetTop);

        selectedElement.style.width = newWidth + "px";
        selectedElement.style.height = newHeight + "px";
    });

    document.addEventListener("mouseup", () => isResizing = false);
}

function makeDraggable(el) {
    el.addEventListener("mousedown", function (e) {
        if (e.target.classList.contains("resize-handle")) return;

        selectedElement = el;
        isDragging = true;
        offsetX = e.clientX - el.offsetLeft;
        offsetY = e.clientY - el.offsetTop;
    });

    document.addEventListener("mousemove", function (e) {
        if (!isDragging || !selectedElement) return;

        const frame = document.getElementById(currentFrame);

        let x = e.clientX - offsetX;
        let y = e.clientY - offsetY;

        x = Math.max(0, Math.min(x, frame.clientWidth - selectedElement.clientWidth));
        y = Math.max(0, Math.min(y, frame.clientHeight - selectedElement.clientHeight));

        selectedElement.style.left = x + "px";
        selectedElement.style.top = y + "px";
    });

    document.addEventListener("mouseup", () => isDragging = false);
}

function loadSettings() {
    if (!selectedElement) return;

    document.getElementById("fontSize").value =
        parseInt(window.getComputedStyle(selectedElement).fontSize);

    document.getElementById("fontFamily").value =
        window.getComputedStyle(selectedElement).fontFamily.replace(/"/g, "");

    document.getElementById("fontColor").value =
        rgbToHex(window.getComputedStyle(selectedElement).color);

    document.getElementById("alignment").value =
        window.getComputedStyle(selectedElement).textAlign;
}

function updateSelected() {
    if (!selectedElement) return;

    selectedElement.style.fontSize =
        document.getElementById("fontSize").value + "px";

    selectedElement.style.fontFamily =
        document.getElementById("fontFamily").value;

    selectedElement.style.color =
        document.getElementById("fontColor").value;

    selectedElement.style.textAlign =
        document.getElementById("alignment").value;
}

function rgbToHex(rgb) {
    const result = rgb.match(/\d+/g);
    return "#" + result.map(x => parseInt(x).toString(16).padStart(2, "0")).join("");
}
