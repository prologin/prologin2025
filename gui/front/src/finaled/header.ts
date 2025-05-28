import "./theme.css";

function setThemeDark(btn: HTMLElement) {
  localStorage.theme = "dark";
  document.body.classList.add("dark");
  btn.innerHTML = "<i class=\"fa-solid fa-sun\"></i> Changer thème";
}

function setThemeLight(btn: HTMLElement) {
  localStorage.theme = "light";
  document.body.classList.remove("dark");
  btn.innerHTML = "<i class=\"fa-solid fa-moon\"></i> Changer thème";
}

function changeTheme(btn: HTMLElement) {
  if (localStorage.theme === "dark") {
    setThemeLight(btn);
  } else {
    setThemeDark(btn);
  }
}

function main() {
  const darkTheme = localStorage.theme === "dark";
  const navbar = document.querySelector(".navbar-nav") as HTMLElement;
  navbar.innerHTML += `<li><a>${darkTheme ? "<i class=\"fa-solid fa-sun\"></i>" : "<i class=\"fa-solid fa-moon\"></i>"} Changer thème</a></li>`;

  const buttons = navbar.getElementsByTagName("a");
  const btn = buttons[buttons.length - 1];
  btn.addEventListener("click", function () {
    changeTheme(btn);
  });

  if (darkTheme) {
    setThemeDark(btn);
  }

  const iconContainer = document.querySelector("[role=complementary] h1") as HTMLElement;
  iconContainer.innerHTML = `<img src="${import.meta.env.BASE_URL}img/prologin2025.png" style="width:100%;" />`;
}

main();
