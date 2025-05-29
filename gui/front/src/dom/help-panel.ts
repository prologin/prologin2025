type PageInfo = { name: string; url: string; };
type PageSource = { [name: string]: string };
type PageSelector = (_: PageSource) => string;

const pageSources: PageSource = {};

export async function initHelpPanel(pages: Array<PageInfo>) {
  for (const page of pages) {
    const resp = await fetch(page.url);
    pageSources[page.name] = await resp.text();
  }

  const helpBtn = document.getElementById("helpButton") as HTMLButtonElement;
  const helpOverlay = document.getElementById("help-overlay") as HTMLDivElement;
  helpOverlay.style.display = "none";
  const helpContent = document.getElementById("helpContent") as HTMLDivElement;
  helpContent.innerHTML = pageSources[pages[0].name];

  helpBtn.addEventListener("click", () => {
    helpOverlay.style.display = "";
    helpContent.scrollTop = 0;
  });

  helpOverlay.addEventListener("click", () => {
    helpOverlay.style.display = "none";
  });

  // Prevent closing when clicking inside the modal box
  helpContent.addEventListener("click", (event) => {
    event.stopPropagation();
  });

}

export function changeHelpPage(selector: PageSelector) {
  const helpContent = document.getElementById("helpContent") as HTMLDivElement;
  helpContent.innerHTML = selector(pageSources);
}
