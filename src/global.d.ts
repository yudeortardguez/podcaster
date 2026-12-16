declare module '*.module.css' {
  const classes: Readonly<Record<string, string>>;
  export default classes;
}

// Global stylesheets (tokens, reset) are imported only for their side effects.
declare module '*.css';
