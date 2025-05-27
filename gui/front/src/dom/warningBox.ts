const container = document.getElementById("box-overlay") as HTMLElement;
const content = document.getElementById("warning-box__content") as HTMLElement;
const closeBtn = document.getElementById("warning-box__close") as HTMLElement;

const closeCallback = () => {
  container.style.display = "none";
};

export function showWarningBox(text: string) {
  content.innerText = text;
  container.style.display = "block";
  closeBtn.removeEventListener("click", closeCallback);
  closeBtn.addEventListener("click", closeCallback);
}
