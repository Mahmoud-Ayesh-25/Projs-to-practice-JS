declare function getDOMElement(id: string): HTMLElement;
declare const UI: {
    birthDateInput: HTMLElement;
    messageBox: HTMLElement;
    statusText: HTMLElement;
    yearsText: HTMLElement;
    monthsText: HTMLElement;
    daysText: HTMLElement;
    nextBirthdayText: HTMLElement;
    extraInfoText: HTMLElement;
};
declare enum calcStatus {
    pending = 0,
    success = 1,
    error = 2
}
declare function setMessageBox(msg: string, status: calcStatus): void;
declare function setStatusText(txt: string, status: calcStatus): void;
declare function formatDateForChip(date: Date): string;
declare function resetOutputs(): void;
declare function setAutoDate(): void;
/**
 * Clears time values and returns Date with 00:00:00 time.
 * @param date
 * @returns Date without time values.
 */
declare function stripTime(date: Date): Date;
declare let today: Date;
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
declare function daysInMonth(year: number, monthIndex: number): number;
declare function calcAge(birthday: Date): Age;
declare function getLivedDays(birthday: Date): number;
interface nextBirthday {
    daysLeft: number;
    nextBirthdayDate: Date;
}
declare function daysUntilNextBirthday(birthday: Date): nextBirthday;
declare function calcAgeAndRenderValues(): void;
//# sourceMappingURL=main.d.ts.map