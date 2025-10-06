/**
 * Utility functions for improving accessibility in the application
 */

/**
 * Creates an aria-label with additional context for screen readers
 * @param visibleText The text visible to users
 * @param additionalContext Additional context for screen readers
 * @returns A string with the visible text and screen reader context
 */
export function srLabel(visibleText: string, additionalContext: string): string {
  return `${visibleText} ${additionalContext}`
}

/**
 * Creates a visually hidden element for screen readers only
 * @param id Optional ID for the element
 * @returns Props object for the visually hidden element
 */
export function srOnly(id?: string): React.HTMLAttributes<HTMLSpanElement> {
  return {
    id,
    className: "sr-only",
    "aria-hidden": "false",
  }
}

/**
 * Generates appropriate ARIA attributes for a modal dialog
 * @param title The title of the modal
 * @param description Optional description of the modal
 * @returns ARIA attributes for the modal
 */
export function modalA11yProps(title: string, description?: string) {
  return {
    role: "dialog",
    "aria-modal": true,
    "aria-labelledby": `modal-title-${title.toLowerCase().replace(/\s+/g, "-")}`,
    ...(description && {
      "aria-describedby": `modal-desc-${title.toLowerCase().replace(/\s+/g, "-")}`,
    }),
  }
}

/**
 * Generates appropriate ARIA attributes for a tab panel
 * @param id The ID of the tab panel
 * @param selected Whether the tab is selected
 * @returns ARIA attributes for the tab panel
 */
export function tabA11yProps(id: string, selected: boolean) {
  return {
    role: "tab",
    id: `tab-${id}`,
    "aria-selected": selected,
    "aria-controls": `tabpanel-${id}`,
    tabIndex: selected ? 0 : -1,
  }
}

/**
 * Generates appropriate ARIA attributes for tab panel content
 * @param id The ID of the tab panel
 * @returns ARIA attributes for the tab panel content
 */
export function tabPanelA11yProps(id: string) {
  return {
    role: "tabpanel",
    id: `tabpanel-${id}`,
    "aria-labelledby": `tab-${id}`,
    tabIndex: 0,
  }
}
