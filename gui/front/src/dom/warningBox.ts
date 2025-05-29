const container = document.getElementById("box-overlay") as HTMLElement;
const content = document.getElementById("warning-box__content") as HTMLElement;
const closeBtn = document.getElementById("warning-box__close") as HTMLElement;
const warningBox = document.getElementById("warning-box") as HTMLElement;

export function closeCallback() {
  container.style.display = "none";
  const buttons = document.getElementById("warning-box__buttons");
  if (buttons != null) {
    warningBox.removeChild(buttons);
  }
};

function showBoxAndCallBack() {
  container.style.display = "block";
  closeBtn.removeEventListener("click", closeCallback);
  closeBtn.addEventListener("click", closeCallback);
}

export function showWarningBox(text: string) {
  content.innerText = text;
  showBoxAndCallBack();
}

export function showWarningBeforeQuit(text: string, saveFunc: (() => void), notSaveFunc: (() => void)) {
  content.innerText = text;
  const p = document.createElement("p");
  p.id = "warning-box__buttons";

  const saveButton = document.createElement("button");
  saveButton.id = "warning-box__saveButton";
  saveButton.appendChild(document.createTextNode("Sauvegarder"));

  const notSaveButton = document.createElement("button");
  notSaveButton.id = "warning-box__notSaveButton";
  notSaveButton.appendChild(document.createTextNode("Abandonner la carte"));

  p.append(saveButton, notSaveButton);
  warningBox.appendChild(p);

  saveButton.addEventListener("click", saveFunc);

  notSaveButton.addEventListener("click", notSaveFunc);

  showBoxAndCallBack();
  document.body.focus();
}
