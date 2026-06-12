import { Component, HostListener } from "@angular/core";
import { select } from "@angular-redux/store";
import { Observable } from "rxjs";
import { ConfigActions } from "../../ThemeOptions/store/config.actions";
import { ThemeOptions } from "../../theme-options";
import {
  animate,
  query,
  style,
  transition,
  trigger,
} from "@angular/animations";

@Component({
  selector: "app-base-layout",
  templateUrl: "./base-layout.component.html",
  animations: [
    trigger("architectUIAnimation", [
      transition("* <=> *", [
        query(":enter, :leave", [
          style({
            opacity: 0,
            display: "flex",
            flex: "1",
            transform: "translateY(-20px)",
            flexDirection: "column",
          }),
        ]),
        query(":enter", [
          animate(
            "600ms ease",
            style({ opacity: 1, transform: "translateY(0)" })
          ),
        ], { optional: true }),

        query(
          ":leave",
          [
            animate(
              "600ms ease",
              style({ opacity: 0, transform: "translateY(-20px)" })
            ),
          ],
          { optional: true }
        ),
      ]),
    ]),
  ],
})
export class BaseLayoutComponent {
  @select("config") public config$: Observable<any>;

  constructor(
    public globals: ThemeOptions,
    public configActions: ConfigActions
  ) { }

  toggleSidebarMobile() {
    this.globals.toggleSidebarMobile = !this.globals.toggleSidebarMobile;
  }

  @HostListener("document:click", ["$event"])
  onDocumentClickOutsideMenu(event: MouseEvent): void {
    this.handleOutsideMenuInteraction(event);
  }

  @HostListener("document:touchstart", ["$event"])
  onDocumentTouchOutsideMenu(event: TouchEvent): void {
    this.handleOutsideMenuInteraction(event);
  }

  private handleOutsideMenuInteraction(event: Event): void {
    window.setTimeout(() => {
      const mobileOpen = this.globals.toggleSidebarMobile;
      const desktopHoverOpen = this.globals.sidebarHover;
      if (!mobileOpen && !desktopHoverOpen) {
        return;
      }
      const t = event.target;
      if (!t || !(t instanceof Element)) {
        return;
      }
      if (t.closest(".app-sidebar")) {
        return;
      }
      if (t.closest(".app-header__mobile-menu")) {
        return;
      }
      if (t.closest(".cdk-overlay-container")) {
        return;
      }
      if (mobileOpen) {
        this.globals.toggleSidebarMobile = false;
      }
      if (this.globals.sidebarHover) {
        this.globals.sidebarHover = false;
      }
    }, 0);
  }
}
