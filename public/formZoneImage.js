
const dropZone = document.getElementById("formImagePreviewBox");
const previewCard = document.getElementById("imagePreview");
const previewImg = document.getElementById("imagePreviewImg");
const image = document.getElementById("imageFile");
const dropHint = document.getElementById("dropHint");
const deleteB = document.getElementById("deleteImage");

if (dropZone && image) {

    function displayImage(file) {
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            previewCard.style.display = "none";
            dropHint.style.display = "block";
            deleteB.classList.add("d-none");
            return;
        }

       

        previewImg.src = URL.createObjectURL(file);
        previewImg.alt = file.name;

        previewCard.style.display = "flex";
        previewImg.style.display = "block";
        dropHint.style.display = "none";
        deleteB.classList.remove("d-none");
    }

    image.addEventListener("change", () => {
        displayImage(image.files[0]);
    });

    dropZone.addEventListener("click", () => {
        image.click();
    });

    dropZone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropZone.classList.add("dragover");
        e.dataTransfer.dropEffect = "copy";
    });

    dropZone.addEventListener("dragleave", (e) => {
        if (!dropZone.contains(e.relatedTarget)) {
            dropZone.classList.remove("dragover");
        }
    });

    dropZone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropZone.classList.remove("dragover");

        const file = e.dataTransfer.files[0];

        if (!file) return;

        const transfer = new DataTransfer();
        transfer.items.add(file);

        image.files = transfer.files;
        image.dispatchEvent(new Event("change"));
    });

    deleteB.addEventListener("click", (e) => {
        e.stopPropagation();

        if (previewImg.src.startsWith("blob:")) {
            URL.revokeObjectURL(previewImg.src);
        }

        image.value = "";
        previewImg.alt = "";
        previewImg.removeAttribute("src");
        previewCard.style.display = "none";
        dropHint.style.display = "block";
        deleteB.classList.add("d-none");

        image.dispatchEvent(new Event("change"));
    });

    window.addEventListener("dragover", (e) => {
        if ([...e.dataTransfer.items].some(item => item.kind === "file")) {
            e.preventDefault();
        }
    });

    window.addEventListener("drop", (e) => {
        if ([...e.dataTransfer.items].some(item => item.kind === "file")) {
            e.preventDefault();
        }
    });
}
