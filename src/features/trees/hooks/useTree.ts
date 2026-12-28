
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

  // ===================================================
  // CREAR ÁRBOL
  // ===================================================

  const createNewTree = useCallback(
    async (input: CreateTreeInput): Promise<CreateTreeResponse> => {
      if (creating) {
        throw new Error("Ya se está creando un árbol.");
      }

      setCreating(true);
      setError(null);

      try {
        const response = await createTreeService(input);

        setTree({
          success: response.success,
          tree: response.tree,
          settings: response.settings,
          gifts_opened: false,
          gifts: [],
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
    [creating]
  );

  // ===================================================
  // CONSULTAR ÁRBOL PÚBLICO
  // ===================================================

  const fetchTree = useCallback(
    async (slug: string): Promise<PublicTreeResponse> => {
      const normalizedSlug = slug.trim();

      if (!normalizedSlug) {
        const message =
          "Debes proporcionar el identificador del árbol.";

        setTree(null);
        setError(message);

        throw new Error(message);
      }

      setLoading(true);
      setError(null);
      setTree(null);

      try {
        const response = await getPublicTree(normalizedSlug);

        setTree(response);

        return response;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "No fue posible cargar el árbol.";

        setTree(null);
        setError(message);

        throw new Error(message);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // ===================================================
  // LIMPIAR ESTADO
  // ===================================================

  const clearTree = useCallback(() => {
    setTree(null);
    setError(null);
  }, []);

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
