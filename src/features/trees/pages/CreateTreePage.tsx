
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, TreePine } from "lucide-react";

import Button from "../../../components/ui/Button";
import Loader from "../../../components/ui/Loader";
import TreeCustomizer from "../components/TreeCustomizer";
import TreeNameForm from "../components/TreeNameForm";
import { useTree } from "../hooks/useTree";
import { useAuth } from "../../auth/hooks/useAuth";

import type {
  CreateTreeInput,
} from "../../../types/tree.types";

interface TreeDetails {
  name: string;
  description: string;
}

function CreateTreePage() {
  const navigate = useNavigate();
  const { createNewTree, creating, error } = useTree();

  const [step, setStep] = useState(1);
  const [details, setDetails] = useState<TreeDetails | null>(null);

  const [treeAppearance, setTreeAppearance] = useState({
    name: "",
    decorations: [],
    backgroundColor: "#F8F6EF",
  });

  const handleDetailsSubmit = (values: TreeDetails) => {
    setDetails(values);

    setTreeAppearance((current) => ({
      ...current,
      name: values.name,
    }));

    setStep(2);
  };

  const handleCreateTree = async () => {
    if (!details) {
      return;
    }

    const input: CreateTreeInput = {
      name: details.name,
      description: details.description || undefined,
    };

    try {
      const response = await createNewTree(input);

      // El token se entrega una sola vez al propietario.
      navigate(`/admin/${response.tree.slug}`, {
        replace: true,
        state: {
          ownerToken: response.ownerToken,
          newlyCreated: true,
        },
      });
    } catch {
      // El error se muestra debajo del botón.
    }
  };

  return (
    <main className="create-tree-page">
      <div className="create-tree-container">
        <header className="create-tree-header">
          <span className="create-tree-eyebrow">
            <TreePine size={16} />
            Mi Árbol de Navidad
          </span>

          <h1>
            Crea un árbol lleno de
            <span> momentos especiales.</span>
          </h1>

          <p>
            Personaliza tu árbol y compártelo con las personas que
            quieres para recibir sus mensajes y regalos navideños.
          </p>
        </header>

        <div className="create-tree-progress">
          <div className="create-tree-progress-labels">
            <span className={step >= 1 ? "active" : ""}>
              <span className="step-number">1</span>
              Información
            </span>

            <span className={step >= 2 ? "active" : ""}>
              <span className="step-number">2</span>
              Personalización
            </span>
          </div>

          <div className="create-tree-progress-track">
            <div
              className="create-tree-progress-fill"
              style={{
                width: step === 1 ? "50%" : "100%",
              }}
            />
          </div>
        </div>

        {step === 1 && (
          <section className="create-tree-step">
            <div className="create-tree-step-heading">
              <span className="create-tree-step-icon">
                <TreePine size={22} />
              </span>

              <div>
                <h2>Comencemos con tu árbol</h2>
                <p>
                  Cuéntanos cómo quieres llamar a tu árbol navideño.
                </p>
              </div>
            </div>

            <TreeNameForm
              onSubmit={handleDetailsSubmit}
            />
          </section>
        )}

        {step === 2 && (
          <section className="create-tree-step">
            <div className="create-tree-step-heading">
              <span className="create-tree-step-icon">
                <Check size={22} />
              </span>

              <div>
                <h2>Personaliza tu árbol</h2>
                <p>
                  Elige los adornos y colores que más te gusten.
                </p>
              </div>
            </div>

            <TreeCustomizer
              initialName={treeAppearance.name}
              initialDecorations={treeAppearance.decorations}
              initialBackgroundColor={treeAppearance.backgroundColor}
              onChange={setTreeAppearance}
            />

            {error && (
              <div className="create-tree-error" role="alert">
                {error}
              </div>
            )}

            <div className="create-tree-actions">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep(1)}
                disabled={creating}
              >
                <ArrowLeft size={17} />
                Regresar
              </Button>

              <Button
                type="button"
                onClick={handleCreateTree}
                disabled={creating || !details}
              >
                {creating ? (
                  <>
                    <Loader />
                    Creando árbol...
                  </>
                ) : (
                  <>
                    Crear mi árbol
                    <ArrowRight size={17} />
                  </>
                )}
              </Button>
            </div>
          </section>
        )}

        <footer className="create-tree-footer">
          <p>
            Tu árbol será privado hasta que decidas compartirlo.
          </p>
        </footer>
      </div>
    </main>
  );
}

export default CreateTreePage;
