
import { useEffect, useState } from "react";
import {
  Eye,
  EyeOff,
  Gift,
  Heart,
  Lock,
  Save,
  UserRound,
  UserRoundX,
} from "lucide-react";

interface TreeSettingsProps {
  initialSettings: {
    allow_anonymous: boolean;
    allow_named_gifts: boolean;
    allow_virtual_gifts: boolean;
    allow_money_gifts: boolean;
  };
  saving?: boolean;
  onSave: (settings: {
    allow_anonymous: boolean;
    allow_named_gifts: boolean;
    allow_virtual_gifts: boolean;
    allow_money_gifts: boolean;
  }) => void | Promise<void>;
  className?: string;
}

type SettingsState = TreeSettingsProps["initialSettings"];

function TreeSettings({
  initialSettings,
  saving = false,
  onSave,
  className = "",
}: TreeSettingsProps) {
  const [settings, setSettings] =
    useState<SettingsState>(initialSettings);

  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => {
    setSettings(initialSettings);
    setShowPreview(false);
  }, [initialSettings]);

  const hasChanges = Object.keys(settings).some((key) => {
    const settingKey = key as keyof SettingsState;

    return settings[settingKey] !== initialSettings[settingKey];
  });

  const updateSetting = (
    key: keyof SettingsState,
    value: boolean
  ) => {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleSave = async () => {
    if (!hasChanges || saving) return;

    await onSave(settings);
  };

  const options = [
    {
      key: "allow_virtual_gifts" as const,
      title: "Regalos virtuales",
      description:
        "Permite que tus invitados envíen regalos digitales gratuitos.",
      icon: Gift,
      disabled: false,
    },
    {
      key: "allow_money_gifts" as const,
      title: "Regalos económicos",
      description:
        "Permite que tus invitados envíen regalos con una aportación económica.",
      icon: Heart,
      disabled: true,
    },
    {
      key: "allow_anonymous" as const,
      title: "Regalos anónimos",
      description:
        "Permite que las personas envíen regalos sin revelar su nombre.",
      icon: UserRoundX,
      disabled: false,
    },
    {
      key: "allow_named_gifts" as const,
      title: "Regalos identificados",
      description:
        "Permite que los invitados indiquen su nombre al enviar un regalo.",
      icon: UserRound,
      disabled: false,
    },
  ];

  return (
    <section className={`tree-settings ${className}`.trim()}>
      <div className="tree-settings__header">
        <div>
          <h3 className="tree-settings__title">
            Configuración de regalos
          </h3>

          <p className="tree-settings__subtitle">
            Decide cómo pueden participar las personas que visiten tu árbol.
          </p>
        </div>

        <button
          type="button"
          className="tree-settings__preview-toggle"
          onClick={() => setShowPreview((current) => !current)}
          aria-expanded={showPreview}
        >
          {showPreview ? (
            <>
              <EyeOff size={16} />
              Ocultar resumen
            </>
          ) : (
            <>
              <Eye size={16} />
              Ver resumen
            </>
          )}
        </button>
      </div>

      <div className="tree-settings__options">
        {options.map((option) => {
          const Icon = option.icon;
          const checked = settings[option.key];

          return (
            <div
              key={option.key}
              className={`tree-settings__option ${
                option.disabled
                  ? "tree-settings__option--disabled"
                  : ""
              }`}
            >
              <span className="tree-settings__option-icon">
                <Icon size={21} />
              </span>

              <div className="tree-settings__option-content">
                <div className="tree-settings__option-heading">
                  <h4>{option.title}</h4>

                  {option.disabled && (
                    <span className="tree-settings__badge">
                      <Lock size={12} />
                      En desarrollo
                    </span>
                  )}
                </div>

                <p>{option.description}</p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={option.title}
                disabled={option.disabled}
                className={`tree-settings__switch ${
                  checked
                    ? "tree-settings__switch--active"
                    : ""
                }`}
                onClick={() =>
                  updateSetting(option.key, !checked)
                }
              >
                <span className="tree-settings__switch-thumb" />
              </button>
            </div>
          );
        })}
      </div>

      {showPreview && (
        <div className="tree-settings__preview">
          <h4>Resumen de configuración</h4>

          <ul>
            <li>
              Regalos virtuales:{" "}
              {settings.allow_virtual_gifts
                ? "Habilitados"
                : "Deshabilitados"}
            </li>

            <li>Regalos económicos: En desarrollo</li>

            <li>
              Regalos anónimos:{" "}
              {settings.allow_anonymous
                ? "Habilitados"
                : "Deshabilitados"}
            </li>

            <li>
              Regalos identificados:{" "}
              {settings.allow_named_gifts
                ? "Habilitados"
                : "Deshabilitados"}
            </li>
          </ul>
        </div>
      )}

      <div className="tree-settings__footer">
        <p className="tree-settings__notice">
          Los cambios se aplicarán cuando guardes la configuración.
        </p>

        <button
          type="button"
          className="tree-settings__save"
          disabled={saving || !hasChanges}
          onClick={handleSave}
        >
          <Save size={17} />

          {saving ? "Guardando..." : "Guardar cambios"}
        </button>
      </div>
    </section>
  );
}

export default TreeSettings;
