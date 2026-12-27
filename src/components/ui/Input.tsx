
import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

interface InputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  containerClassName?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      className = "",
      containerClassName = "",
      id,
      required,
      disabled,
      ...props
    },
    ref
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    const inputClasses = [
      "ui-input__field",
      leftIcon ? "ui-input__field--with-left-icon" : "",
      rightIcon ? "ui-input__field--with-right-icon" : "",
      error ? "ui-input__field--error" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const describedBy = [
      error ? errorId : "",
      hint && !error ? hintId : "",
      props["aria-describedby"] ?? "",
    ]
      .filter(Boolean)
      .join(" ") || undefined;

    return (
      <div className={`ui-input ${containerClassName}`}>
        {label && (
          <label className="ui-input__label" htmlFor={inputId}>
            {label}

            {required && (
              <span className="ui-input__required" aria-hidden="true">
                {" "}*
              </span>
            )}
          </label>
        )}

        <div
          className={[
            "ui-input__wrapper",
            error ? "ui-input__wrapper--error" : "",
            disabled ? "ui-input__wrapper--disabled" : "",
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {leftIcon && (
            <span className="ui-input__icon ui-input__icon--left">
              {leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={inputId}
            className={inputClasses}
            required={required}
            disabled={disabled}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy}
            {...props}
          />

          {rightIcon && (
            <span className="ui-input__icon ui-input__icon--right">
              {rightIcon}
            </span>
          )}
        </div>

        {error && (
          <span
            id={errorId}
            className="ui-input__error"
            role="alert"
          >
            {error}
          </span>
        )}

        {hint && !error && (
          <span id={hintId} className="ui-input__hint">
            {hint}
          </span>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
