
function getDOMElement(id: string): HTMLElement{
    const e = document.getElementById(id);
    if (!e) throw new Error(`Missed Element: #${id}`);
    return e;
}

const UI = {
    birthDateInput: getDOMElement("birth-date"),
    messageBox: getDOMElement("message-box"),
    statusText: getDOMElement("status-text"),
    yearsText: getDOMElement("years-text"),
    monthsText: getDOMElement("months-text"),
    daysText: getDOMElement("dayes-text"),
    nextBirthdayText: getDOMElement("next-birthday-text"),
    extraInfoText: getDOMElement("extra-info-text")
}


enum calcStatus {pending, success, error};

function setMessageBox(msg: string, status: calcStatus): void {
    UI.messageBox.textContent = msg;

    switch(status){
        case calcStatus.success:
            UI.messageBox.classList.remove("error");
            UI.messageBox.classList.add("success");
            break;
        case calcStatus.error:
            UI.messageBox.classList.remove("success");
            UI.messageBox.classList.add("error");
            break;
        case calcStatus.pending:
            UI.messageBox.classList.remove("success");
            UI.messageBox.classList.remove("error");
            break;
    }
}


function setStatusText(txt: string, status: calcStatus): void {
    UI.statusText.textContent = txt;

    switch(status){
        case calcStatus.pending:
            UI.statusText.classList.remove("success");
            UI.statusText.classList.remove("error");
            break;
        case calcStatus.success:
            UI.statusText.classList.remove("error");
            UI.statusText.classList.add("success");
            break;
        case calcStatus.error:
            UI.statusText.classList.remove("success");
            UI.statusText.classList.add("error");
            break;
    }
}


function formatDateForChip(date: Date): string {
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}


function resetOutputs(){
    UI.monthsText.textContent = "-";
    UI.yearsText.textContent = "-";
    UI.daysText.textContent = "-";
    UI.nextBirthdayText.textContent = "-";
    UI.extraInfoText.textContent = "-";
    setStatusText("Waiting...", calcStatus.pending);
    setMessageBox("Tip: Choose a birth date and press “Calculate Age”.", calcStatus.pending);
    (UI.birthDateInput as HTMLInputElement).value = "";
}

resetOutputs();


function setAutoDate(){
    (UI.birthDateInput as HTMLInputElement).value = "2000-01-01";
}


/**
 * Clears time values and returns Date with 00:00:00 time.
 * @param date 
 * @returns Date without time values.
 */
function stripTime(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

let today = stripTime(new Date(Date.now()));

interface Age {
    days: number;
    months: number;
    years: number;
}

/**
 * Gets the last day of a month (Days in a month).
 * @param year 
 * @param monthIndex Month index (Month number - 1);
 * @returns Days in a month (number).
 */
function daysInMonth(year: number, monthIndex: number): number {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function calcAge(birthday: Date): Age {
    let days = today.getDate() - birthday.getDate();
    let months = today.getMonth() - birthday.getMonth();
    let years = today.getFullYear() - birthday.getFullYear();


    let precedingMonth = today.getMonth() - 1;
    // "while" used because in rare situations one borrow might not be enough.
    // Like when days = -30, and we borrow from February which = 28, the result will be -2.
    while(days < 0){
        days += daysInMonth(today.getFullYear(), precedingMonth);
        months--;
    }

    if (months < 0){
        months += 12;
        years--;
    }

    return {days, months, years};
}


function getLivedDays(birthday: Date): number{
    return Math.floor((today.getTime() - birthday.getTime()) / (1000 * 60 * 60 * 24));
}


interface nextBirthday {
    daysLeft: number;
    nextBirthdayDate: Date;
}

function daysUntilNextBirthday(birthday: Date): nextBirthday{
    const thisYear = today.getFullYear();
    const todayNoTime = stripTime(today);

    let next = new Date(thisYear, birthday.getMonth(), birthday.getDate());

    if (next < todayNoTime){
        next = next = new Date(thisYear + 1, birthday.getMonth(), birthday.getDate());
    }

    const msPerDay = 1000 * 60 * 60 * 24;
    const difMs = next.getTime() - todayNoTime.getTime();
    const difDays = Math.round(difMs / msPerDay);

    return {daysLeft: difDays, nextBirthdayDate: next};
}


function calcAgeAndRenderValues() {
    const dateInputValue = (UI.birthDateInput as HTMLInputElement).value;

    if (!dateInputValue){
        setMessageBox("Please enter your birthday first.", calcStatus.error);
        setStatusText("Failed", calcStatus.error);
        return;
    }

    const userBirthDay = new Date(dateInputValue);

    const age = calcAge(userBirthDay);

    UI.daysText.textContent = `${age.days}`;
    UI.monthsText.textContent = `${age.months}`;
    UI.yearsText.textContent = `${age.years}`;

    const nextBirthday = daysUntilNextBirthday(userBirthDay);

    UI.nextBirthdayText.textContent = `${nextBirthday.nextBirthdayDate.toDateString()} (in ${nextBirthday.daysLeft} days).`;
    UI.extraInfoText.textContent = `You have lived about ${getLivedDays(userBirthDay)} days.`

    setMessageBox("Age calculated successfully.", calcStatus.success);
    setStatusText("Calculated", calcStatus.success);
}