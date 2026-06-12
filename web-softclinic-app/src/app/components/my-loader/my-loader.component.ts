import { Component } from '@angular/core';
import { LoaderService } from '../../Service/loader.service';

@Component({
  selector: 'app-my-loader',
  templateUrl: './my-loader.component.html',
  styleUrls: ['./my-loader.component.sass']
})
export class MyLoaderComponent {
  /** Exposed for template; async pipe subscribes and triggers updates safely. */
  readonly isLoading$ = this.loaderService.isLoading;

  constructor(private loaderService: LoaderService) {}
}
