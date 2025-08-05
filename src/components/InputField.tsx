import { FieldError, UseFormRegister } from "react-hook-form";
import React from "react";

interface InputFieldProps {
  label: string;
  type?: string;
  register: UseFormRegister<any>;
  name: string;
  defaultValue?: string;
  error?: FieldError;
  hidden?: boolean;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
  icon?: React.ReactNode;
  placeholder?: string;
}

const InputField = ({
  label,
  type = "text",
  register,
  name,
  defaultValue,
  error,
  hidden,
  inputProps,
  icon,
  placeholder,
}: InputFieldProps) => {
  return (
    <div className={hidden ? "hidden" : "flex flex-col gap-1 w-full"}>
      <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
        {label}
      </label>
      <div className="relative">
        {icon && (
          <div className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400">
            {icon}
          </div>
        )}
        <input
          type={type}
          className={`w-full px-2 py-1.5 border border-gray-300 dark:border-gray-600 rounded-md text-xs bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-transparent transition-colors ${
            icon ? "pl-7" : ""
          } ${error ? "border-red-500 focus:ring-red-500" : ""}`}
          defaultValue={defaultValue}
          placeholder={placeholder}
          {...inputProps}
          {...register(name)}
        />
      </div>
      {error && (
        <p className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1">
          <span>⚠</span>
          {error.message}
        </p>
      )}
    </div>
  );
};

export default InputField;
