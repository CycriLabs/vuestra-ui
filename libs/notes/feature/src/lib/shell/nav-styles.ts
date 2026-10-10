/** Styles of the sidebar navigation, shared by its components. */
export const NAV_STYLES = `
  .notes-nav-link {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 2rem;
    padding: 0 0.5rem;
    border-radius: 0.375rem;
    font-size: 0.875rem;
    color: var(--eamx-foreground);
    cursor: pointer;
  }
  .notes-nav-link:hover,
  .notes-nav-link.notes-drop-target {
    background: var(--eamx-muted);
  }
  .notes-nav-link-active {
    background: var(--eamx-primary-subtle);
    font-weight: 500;
  }
  .notes-nav-heading {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0 0.5rem 0.25rem;
    color: var(--eamx-on-muted);
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }
`;
