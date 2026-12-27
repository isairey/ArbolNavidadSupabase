import { useCallback, useState } from "react";

import {
  createTree as createTreeService,
  getPublicTree,
} from "../services/tree.service";

import type {
  CreateTreeInput,
  CreateTreeResponse,
  PublicTreeResponse,
} from "../../../types/tree.types";

interface UseTreeReturn {
  tree: PublicTreeResponse | null;
  loading: boolean;
  creating: boolean;
  error: string | null;
  createNewTree: (
    input: CreateTreeInput
  ) => Promise<CreateTreeResponse>;
  fetchTree: (slug: string) => Promise<PublicTreeResponse>;
  clearTree: () => void;
  clearError: () => void;
}

export function useTree(): UseTreeReturn {
  const [tree, setTree] = useState<PublicTreeResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Crea un árbol nuevo.
   */
  const createNewTree = useCallback(
    async (input: CreateTreeInput): Promise<CreateTreeResponse> => {
      setCreating(true);
      setError(null);

      try {
        const response = await createTreeService(input);

        setTree({
          tree: response.tree,
          settings: response.settings,
        });

        return response;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "No fue posible crear el árbol.";

        setError(message);
        throw err;
      } finally {
        setCreating(false);
      }
    },
    []
  );

  /**
   * Consulta un árbol público mediante su slug.
   */
  const fetchTree = useCallback(
    async (slug: string): Promise<PublicTreeResponse> => {
      setLoading(true);
      setError(null);

      try {
        const response = await getPublicTree(slug);

        setTree(response);

        return response;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "No fue posible cargar el árbol.";

        setTree(null);
        setError(message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  /**
   * Limpia el árbol almacenado en el hook.
   */
  const clearTree = useCallback(() => {
    setTree(null);
    setError(null);
  }, []);

  /**
   * Limpia únicamente el mensaje de error.
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    tree,
    loading,
    creating,
    error,
    createNewTree,
    fetchTree,
    clearTree,
    clearError,
  };
}