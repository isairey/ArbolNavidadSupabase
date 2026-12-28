
import { useState, type FormEvent } from "react";
import { TreePine } from "lucide-react";

interface TreeNameFormProps {
  initialOwnerName?: string;
  initialName?: string;
  initialDescription?: string;
  onSubmit: (data: {
    ownerName: string;
    name: string;
    description: string;
  }) => void;
  onBack?: () => void;
  loading?: boolean;
}

function TreeNameForm({
  initialOwnerName = "",
  initialName = "",
  initialDescription = "",
  onSubmit,
  onBack,
  loading = false,
}: TreeNameFormProps) {
  const [ownerName, setOwnerName] = useState(initialOwnerName);
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedOwnerName = ownerName.trim();
    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedOwnerName) {
      setError("Escribe el nombre del propietario.");
      return;
    }

    if (trimmedOwnerName.length > 100) {
      setError("El nombre del propietario no puede superar los 100 caracteres.");
      return;
    }

    if (!trimmedName) {
      setError("Escribe un nombre para tu árbol.");
      return;
    }

    if (trimmedName.length < 3) {
      setError("El nombre debe tener al menos 3 caracteres.");
      return;
    }

    if (trimmedName.length > 60) {
      setError("El nombre no puede superar los 60 caracteres.");
      return;
    }

    if (trimmedDescription.length > 180) {
      setError("La descripción no puede superar los 180 caracteres.");
      return;
    }

    setError("");

    onSubmit({
      ownerName: trimmedOwnerName,
      name: trimmedName,
      description: trimmedDescription,
    });
  }

  return (
    <form className="tree-name-form" onSubmit={handleSubmit}>
      <div className="tree-name-form__header">
        <div className="tree-name-form__icon">
          <TreePine size={28} />
        </div>

        <span className="tree-name-form__eyebrow">
          TU ESPACIO NAVIDEÑO
        </span>

        <h2>Comencemos con tu árbol</h2>

        <p>
          Cuéntanos quién lo crea y cómo quieres llamar a tu
          espacio navideño.
        </p>
      </div>

      <div className="tree-name-form__field">
        <label htmlFor="tree-owner-name">
          Nombre del propietario <span aria-hidden="true">*</span>
        </label>

        <input
          id="tree-owner-name"
          type="text"
          value={ownerName}
          onChange={(event) => {
            setOwnerName(event.target.value);
            setError("");
          }}
          placeholder="Ej. Isaí Reyes"
          maxLength={100}
          required
          disabled={loading}
          autoComplete="name"
        />

        <span className="tree-name-form__counter">
          {ownerName.length}/100 caracteres
        </span>
      </div>

      <div className="tree-name-form__field">
        <label htmlFor="tree-name">
          Nombre del árbol <span aria-hidden="true">*</span>
        </label>

        <input
          id="tree-name"
          type="text"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError("");
          }}
          placeholder="Ej. Nuestra Navidad 2027"
          maxLength={60}
          required
          disabled={loading}
          autoComplete="off"
        />

        <span className="tree-name-form__counter">
          {name.length}/60 caracteres
        </span>
      </div>

      <div className="tree-name-form__field">
        <label htmlFor="tree-description">
          Mensaje de bienvenida
        </label>

        <textarea
          id="tree-description"
          value={description}
          onChange={(event) => {
            setDescription(event.target.value);
            setError("");
          }}
          placeholder="Un pequeño mensaje para quienes visiten tu árbol..."
          maxLength={180}
          rows={4}
          disabled={loading}
        />

        <span className="tree-name-form__counter">
          {description.length}/180 caracteres
        </span>
      </div>

      {error && (
        <p className="tree-name-form__error" role="alert">
          {error}
        </p>
      )}

      <div className="tree-name-form__actions">
        {onBack && (
          <button
            type="button"
            className="tree-name-form__back"
            onClick={onBack}
            disabled={loading}
          >
            Regresar
          </button>
        )}

        <button
          type="submit"
          className="tree-name-form__submit"
          disabled={loading}
        >
          {loading ? "Creando..." : "Continuar"}
        </button>
      </div>
    </form>
  );
}

export default TreeNameForm;
