import Swal from 'sweetalert2';

export class SwalLoaderUtility {
    static showLoader(message: string = 'Loading data...', subMessage: string = 'Please wait while we fetch the records') {
        return Swal.fire({
            html: `
        <div class="sc-loader-overlay" style="position: relative; background: transparent; backdrop-filter: none;">
          <div class="sc-loader-container">
            <div class="sc-loader-spinner"></div>
            <div class="sc-loader-text">${message}</div>
            <div class="sc-loader-subtext">${subMessage}</div>
          </div>
        </div>
      `,
            allowOutsideClick: false,
            showCancelButton: false,
            showConfirmButton: false,
            background: 'transparent',
            backdrop: 'rgba(0, 0, 0, 0.4)',
            width: 'auto',
            padding: '0',
            customClass: {
                popup: 'swal-overlay-loader'
            }
        });
    }

    static hideLoader() {
        Swal.close();
    }
}