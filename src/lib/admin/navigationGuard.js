/**
 * A short-lived allowance so an editor's own programmatic navigation (after a
 * successful save or delete) is never mistaken for a user abandoning changes.
 * Time-based rather than one-shot: the router may evaluate the blocker more
 * than once per navigation.
 */
let allowUntil = 0;

export function allowNextNavigation() {
    allowUntil = Date.now() + 1500;
}

export function navigationAllowed() {
    return Date.now() < allowUntil;
}