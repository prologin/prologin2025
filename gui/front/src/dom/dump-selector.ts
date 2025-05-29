const dropContainer = document.getElementById("dump-selector__drop") as HTMLElement;
const fileInput = document.getElementById("dump-selector__input") as HTMLInputElement;

let submitForm = () => { };

export function initDumpSelector(callback: (_: File) => Promise<void>) {
  submitForm = () => {
    const file: File = fileInput.files![0];
    if (file == null)
      return;
    callback(file).then(() => {
      fileInput.files = null;
    });
  };

  fileInput.addEventListener("change", (e: Event) => {
    e.preventDefault();
    if (fileInput.files != null)
      submitForm();
  });

  dropContainer.addEventListener("dragover", (e) => {
    e.preventDefault();
  }, false);

  dropContainer.addEventListener("drop", (e) => {
    e.preventDefault();
    dropContainer.classList.remove("drag-active");
    fileInput.files = e.dataTransfer!.files;
    submitForm();
  });
}
