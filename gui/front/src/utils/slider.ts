// setup slider HTML, then call the following method with the values
export function setupSlider(id: string, vals: Array<string>, initialVal = 0) {
  const element = document.getElementById(id);
  if (element == null) return;

  const stepMarks = document.createElement("div") as HTMLDivElement;
  stepMarks.classList.add("step-marks");
  element.append(stepMarks);

  const stepLabels = document.createElement("div") as HTMLDivElement;
  stepLabels.classList.add("step-labels");
  element.append(stepLabels);

  const slider = document.createElement("input");
  slider.type = "range";
  slider.id = id + "__input";
  element.append(slider);
  
  const min = 0;
  const max = vals.length - 1;

  // initialise slider vals
  slider.setAttribute("min", min.toString());
  slider.setAttribute("max", max.toString());
  slider.setAttribute("value", initialVal.toString());

  vals.forEach((x, i) => {
    if (i < vals.length - 1) {
      stepMarks.append(document.createElement("div"));
    }
    const label = document.createElement("span");
    label.innerText = x;
    label.addEventListener("click", () => {
      slider.value = i.toString();
    });
    stepLabels.append(label);
  });

  const length = vals.length;
  const multiply = length / (length - 1);
  const widthVal = `calc(100% * ${multiply} - 25px)`;
  const marginVal = `calc(${widthVal} / ${length * -2} + 10px)`;
  
  stepLabels.style.width = widthVal;
  stepLabels.style.marginLeft = marginVal;
  element.style.display = "block";
}
