/** Styles of the sidebar navigation, shared by its components. */
export const NAV_STYLES = `
  .documents-nav-link {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    min-height: 2rem;
    padding: 0 0.5rem;
    border-radius: 0.375rem;
    font-size: 0.875rem;
    color: var(--vx-foreground);
    cursor: pointer;
  }
  .documents-nav-link:hover,
  .documents-nav-link.documents-drop-target {
    background: var(--vx-muted);
  }
  .documents-nav-link-active {
    background: var(--vx-primary-subtle);
    font-weight: 500;
  }
  .documents-nav-heading {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    padding: 0 0.5rem 0.25rem;
    color: var(--vx-on-muted);
    font-size: 0.7rem;
    font-weight: 500;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }
`;
