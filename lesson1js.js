const data = {
    AI: {
    red: [255, 0, 0],
    orange: [255, 0, 0],
    yellow: [255, 0, 0],
    green: [255, 0, 0],
    blue: [255, 0, 0],
    indigo: [255, 0, 0],
    violet: [255, 0, 0]
    },
    colorMap: {
        red: [255, 0, 0],
        orange: [255, 128, 0],
        yellow: [255, 255, 0],
        green: [0, 255, 0],
        blue: [0, 0, 255],
        indigo: [50, 0, 150],
        violet: [125, 0, 255]
    },
    module1: null,
    module2: null,
    pic: null,
    doneButton: null,
    continueButton: null
};
    

function createButtons(top, module) {
    for (let i = 0; i < Object.keys(data.colorMap).length; i++) {
        const val = Object.keys(data.colorMap)[i];
        const button = document.createElement("div");
        button.role = "button";
        button.tabIndex = `${i}`;
        button.style = `
            background-color: rgb(${data.colorMap[val][0]}, ${data.colorMap[val][1]}, ${data.colorMap[val][2]});
            position: absolute;
            left: ${(i) * (300/22) + 100/22}%;
            top: ${top}%;
            width: ${2 * 100/22}%;
            height: 5%;
            cursor: pointer;
        `;
        module.appendChild(button);
    }
}
async function round() {
    let color = `rgb(${Math.floor(Math.random() * 256)},
                     ${Math.floor(Math.random() * 256)},
                     ${Math.floor(Math.random() * 256)})`;
    data.pic.style.backgroundColor = color;
}
async function waitForColorChoice() {
    return new Promise((resolve) => {
        const buttons = document.querySelectorAll("div[role='button']");
        buttons.forEach(button => {
            button.addEventListener("click", () => {
                resolve(button.style.backgroundColor);
            });
        });
    });
}
function cont() {
    return new Promise((resolve) => {
        data.continueButton.addEventListener("click", () => {
            resolve();
        });
    });
}
function updateColor(chosenBox, sortedColor) {
    const chosenColor = chosenBox.substring(4, chosenBox.length - 1).split(",").map(Number).join(",");
    const nameOfChosenBox = Object.keys(data.colorMap).find(key => data.colorMap[key].join(",") === chosenColor);
    data.AI[nameOfChosenBox] = [(data.AI[nameOfChosenBox][0] + sortedColor[0]) / 2,
        (data.AI[nameOfChosenBox][1] + sortedColor[1]) / 2,
        (data.AI[nameOfChosenBox][2] + sortedColor[2]) / 2];
}
function determineClosestColor(color, type) {
    let closestColor = null;
    let minDistance = Infinity;
    if (type) {
        for (const colorName in data.colorMap) {
            const distance = Math.sqrt(
                (data.AI[colorName][0] - color[0]) ** 2 +
                (data.AI[colorName][1] - color[1]) ** 2 +
                (data.AI[colorName][2] - color[2]) ** 2
            );
            if (distance < minDistance) {
                minDistance = distance;
                closestColor = colorName;
            }
        }
        return closestColor;
    }
    else {
        for (const colorName in data.colorMap) {
            const distance = Math.sqrt(
                (data.colorMap[colorName][0] - color[0]) ** 2 +
                (data.colorMap[colorName][1] - color[1]) ** 2 +
                (data.colorMap[colorName][2] - color[2]) ** 2
            );
            if (distance < minDistance) {
                minDistance = distance;
                closestColor = colorName;
            }
        }
        return data.colorMap[closestColor];
    }
}
function showResults() {
    const p = document.createElement("p");
    p.id = "results";
    p.style.color = "white";
    p.style.position = "absolute";
    p.style.top = "15%";
    p.style.left = "2.5%";
    p.textContent = "As a result of your simulation, here is how the AI would sort these random colors: ";
    data.module2.appendChild(p);
    for (let i = 0; i < 3; i++) {
        const colorDiv = document.createElement("div");
        const backgroundColor = [
            Math.floor(Math.random() * 256),
            Math.floor(Math.random() * 256),
            Math.floor(Math.random() * 256)
        ];
        colorDiv.className = "color-div";
        colorDiv.style = `
            position: absolute;
            left: ${i * 100}px;
            top: 20%;
            background-color: rgb(${backgroundColor.join(",")});
        `;
        if (backgroundColor[0] + backgroundColor[1] + backgroundColor[2] < 384) {
            colorDiv.style.color = "white";
        }
        colorDiv.textContent = "This is " + determineClosestColor(backgroundColor, true);
        
        data.module2.appendChild(colorDiv);
    }
}

async function runProgram() {
    data.module1 = document.getElementById("module-1");
    data.module2 = document.getElementById("module-2");
    data.module2.style.visibility = "hidden";
    data.pic = document.getElementById("pic");
    data.continueButton = document.getElementById("continue-button");
    data.doneButton = document.getElementById("done-button");
    createButtons(15, data.module1);
    for (let i = 0; i < 10; i++) {
        await round();
        let choice = await waitForColorChoice();
        updateColor(choice, determineClosestColor(choice.substring(4, choice.length - 1).split(",").map(Number), false));
    }
    
    data.continueButton.style.backgroundColor = "whitesmoke";
    await cont();
    data.module1.style.visibility = "hidden";
    data.module2.style.visibility = "visible";
    showResults();
    data.doneButton.style.backgroundColor = "whitesmoke";
    createButtons(40, data.module2);
    let isDone = false;
    await new Promise(async (resolve) => {
        data.doneButton.addEventListener("click", () => {
            isDone = true;
            resolve();
        }, {once: true});
        data.module2.appendChild(data.pic);
        while (!isDone) {
            await round();
            if (isDone) break;
            let choice = await waitForColorChoice();
            if (isDone) break;
            updateColor(choice, determineClosestColor(choice.substring(4, choice.length - 1).split(",").map(Number), false));
        }
    });
    document.getElementById("results").remove();
    const items = Array.from(document.getElementsByClassName("color-div"));
    items.forEach((item) => {
        item.remove();
    });
    showResults();
    data.doneButton.style.backgroundColor = "orange";
    data.doneButton.addEventListener("click", () => {
        window.location.href = "lesson2.html";
    });
}

runProgram();




