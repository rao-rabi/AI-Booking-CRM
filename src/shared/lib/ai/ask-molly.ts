/** Lets any screen hand Molly a question without importing her panel. */
export const ASK_MOLLY_EVENT = 'dentora:ask-molly';

export function askMolly(question: string) {
  window.dispatchEvent(new CustomEvent<string>(ASK_MOLLY_EVENT, { detail: question }));
}
