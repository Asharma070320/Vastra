import { createContext, useContext } from 'react';

/**
 * Creates a context whose hook throws a clear error when used outside its
 * provider, so screens never have to handle a missing value.
 *
 *   const [CatalogContext, useCatalog] = createRequiredContext<State>('Catalog');
 */
export function createRequiredContext<T>(name: string) {
  const Context = createContext<T | null>(null);

  function useRequiredContext(): T {
    const value = useContext(Context);
    if (value === null) {
      throw new Error(`use${name} must be used inside ${name}Provider`);
    }
    return value;
  }

  return [Context.Provider, useRequiredContext] as const;
}
