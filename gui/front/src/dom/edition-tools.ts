let toolsPanel: HTMLElement;
let closeBtn: HTMLElement;
let closeIcon: HTMLElement;

let isOpen = true;
let listener = () => {};

export function initToolsTab() {
  toolsPanel = document.getElementById("edition-tools") as HTMLElement;
  closeBtn = document.getElementById("edition-tools__toggle") as HTMLElement;
  closeIcon = document.getElementById("edition-tools__icon") as HTMLElement;

  listener = () => {
      isOpen = !isOpen;
      closeIcon.className = "fa-solid " + (isOpen ? "fa-arrow-right" : "fa-screwdriver-wrench");
      toolsPanel.className = isOpen ? "open" : "";
      console.log("toto");
  };

  closeBtn.addEventListener("click", listener);
}

export function resetToolsListeners() {
  if (closeBtn == null)
    initToolsTab();

  closeBtn.removeEventListener("click", listener);
  closeBtn.addEventListener("click", listener);
}
