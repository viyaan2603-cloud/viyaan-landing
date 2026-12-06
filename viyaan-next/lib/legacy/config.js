// Contact details used by the enquiry and review forms.
// whatsapp: country code + number, digits only. (The footer and the legal pages show the same details as plain text:
// change them there too if they ever change: partials/footer.html, privacy.html, terms.html, cookies.html.)
export const contact = {
  whatsapp: '917339129828',
  email: 'viyaan2603@gmail.com',
};

// Optional analytics and advertising. Leave empty and nothing is loaded and no cookie banner is shown.
// When an ID is added: the banner appears, nothing loads until the visitor agrees, and `npm run build`
// adds the provider's domains to the Content-Security-Policy. Update cookies.html to name the provider.
export const tracking = {
  googleAnalyticsId: '', // e.g. 'G-XXXXXXX'  (analytics)
  metaPixelId: '',       // e.g. '1234567890' (marketing)
};
