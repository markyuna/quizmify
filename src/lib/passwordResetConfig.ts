/** How long the link in the email works. Shown to the visitor and in the email. */
export const PASSWORD_RESET_TTL_MINUTES = 60;

/**
 * Emails one account can be sent, whoever asks for them. More requests are
 * dropped without saying so, or the answer would tell which emails exist.
 */
export const PASSWORD_RESET_MAX_PER_HOUR = 3;
export const PASSWORD_RESET_MAX_PER_DAY = 10;

/** As stated in the privacy policy: change them together. */
export const PASSWORD_RESET_RETENTION_DAYS = 7;
