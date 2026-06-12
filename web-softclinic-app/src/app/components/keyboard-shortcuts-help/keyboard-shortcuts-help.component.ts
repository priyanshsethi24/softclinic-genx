import { Component } from "@angular/core";

@Component({
  selector: "app-keyboard-shortcuts-help",
  templateUrl: "./keyboard-shortcuts-help.component.html",
  styleUrls: ["./keyboard-shortcuts-help.component.scss"],
})
export class KeyboardShortcutsHelpComponent {
  shortcuts = [
    { key: "Alt + Shift + A", description: "Add New / Create" },
    { key: "Ctrl + S", description: "Save" },
    { key: "Alt + Shift + X", description: "Cancel / Back to List" },
    { key: "Alt + Shift + S", description: "Search" },
    { key: "Alt + Shift + F", description: "Focus Search Box" },
    { key: "Alt + Shift + E", description: "Export to CSV" },
    { key: "Ctrl + P", description: "Print" },
    { key: "Esc", description: "Close Dialog" },
    { key: "Enter", description: "Submit / Confirm" },
  ];
}
