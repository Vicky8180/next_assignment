import { ExclamationCircleIcon } from "@heroicons/react/24/outline";

interface FormErrorProps {
  message?: string;
  className?: string;
}

export default function FormError({ message, className = "" }: FormErrorProps) {
  if (!message) return null;

  return (
    <div
      className={`flex items-center space-x-2 text-sm text-red-600 mt-1 ${className}`}
    >
      <ExclamationCircleIcon className="h-4 w-4 flex-shrink-0" />
      <span>{message}</span>
    </div>
  );
}
