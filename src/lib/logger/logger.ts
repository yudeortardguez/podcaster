/** The only place allowed to use `console`. To send errors to a service, change it here. */
export const logger = {
  error: (message: string, error: unknown) => {
    console.error(message, error);
  },
};
