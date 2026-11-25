
import {
  Component,
  inject
} from '@angular/core';

import {
  CookieService
} from '../../../core/services/cookie.service';

@Component({
  selector: 'app-cookie-banner',
  standalone: true,
  templateUrl: './cookie-banner.component.html',
  styleUrl: './cookie-banner.component.scss'
})
export class CookieBannerComponent {

  private readonly cookieService =
    inject(CookieService);

  readonly consent = this.cookieService.consent;

  accept(): void {

    this.cookieService.acceptCookies();

  }

  reject(): void {

    this.cookieService.rejectCookies();

  }

  changePreferences(): void {

    this.cookieService.resetConsent();

  }

}
