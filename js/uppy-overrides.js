(function (Drupal) {
  'use strict';

  // Ensure the base widget exists before overriding.
  if (!window.DrupalFileUploader || !window.DrupalFileUploader.file_uploader_uppy) {
    return;
  }

  const Base = window.DrupalFileUploader.file_uploader_uppy;

  class FileUploaderOverride extends Base {
    constructor(element, settings) {
      // Defensive checks.
      if (settings && settings.options) {
        settings.options.plugin = settings.options.plugin || {};
        settings.options.validators = settings.options.validators || {};

        // If site validators specify allowed extensions and no explicit note was set,
        // render a human-friendly "Allowed types" note under the drop area.
        if (Array.isArray(settings.options.validators.extensions) && !settings.options.plugin.note) {
          const list = settings.options.validators.extensions
            .map(function (t) {
              // Remove leading dot (e.g., ".pdf" -> "pdf").
              return String(t).replace(/^\./, '');
            })
            .join(' ');
          settings.options.plugin.note = list ? ('Accepted formats: ' + list + '.') : undefined;
        }
      }

      super(element, settings);

      // After Uppy initializes, update the drop text via DOM manipulation.
      if (this.instance) {
        this.instance.on('dashboard:modal-open', this.updateDropText.bind(this));
        // Also update immediately after construction.
        setTimeout(this.updateDropText.bind(this), 100);
      }
    }

    updateDropText() {
      const titleEl = document.querySelector('.uppy-Dashboard-AddFiles-title');
      if (titleEl) {
        const browseButton = titleEl.querySelector('.uppy-Dashboard-browse');
        if (browseButton) {
          // Clear and rebuild the title text with custom wording.
          const textBefore = document.createTextNode('Drop your file here, or click to ');
          titleEl.textContent = '';
          titleEl.appendChild(textBefore);
          titleEl.appendChild(browseButton);
          browseButton.textContent = 'browse';
        }
      }
    }
  }

  // Replace the original constructor with the override.
  window.DrupalFileUploader.file_uploader_uppy = FileUploaderOverride;
})(Drupal);
