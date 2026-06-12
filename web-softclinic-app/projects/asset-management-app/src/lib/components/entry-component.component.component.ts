import { Component, CUSTOM_ELEMENTS_SCHEMA } from "@angular/core";
import { RouterOutlet } from "@angular/router";

@Component({
  selector: "asset-entry-component.component",
  template: ` <router-outlet></router-outlet> `,
  // standalone: true,
  //imports: [RouterOutlet],
  // schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class EntryComponentComponentComponent {}
