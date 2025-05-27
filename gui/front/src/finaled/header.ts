import "./theme.css";

function setThemeDark() {
  localStorage.theme = "dark";
  document.body.classList.add("dark");
}

function setThemeLight() {
  localStorage.theme = "light";
  document.body.classList.remove("dark");
}

function changeTheme() {
  if (localStorage.theme === "dark") {
    setThemeLight();
  } else {
    setThemeDark();
  }
}

function main() {
  const darkTheme = localStorage.theme === "dark";
  if (darkTheme) {
    setThemeDark();
  }
  const navbar = document.querySelector(".navbar-nav") as HTMLElement;
  navbar.innerHTML += `<li><a>${darkTheme ? "<i class=\"fa-solid fa-sun\"></i>" : "<i class=\"fa-solid fa-moon\"></i>"} Changer thème</a></li>`;

  const button = navbar.getElementsByTagName("a")[4];
  button.addEventListener("click", function () {
    changeTheme();
  });

  const iconContainer = document.querySelector("[role=complementary] h1") as HTMLElement;
  iconContainer.innerHTML = `<img src="${import.meta.env.BASE_URL}img/prologin2025.png" style="width:100%;" />`;
}

main();
