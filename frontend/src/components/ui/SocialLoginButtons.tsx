import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { Chrome, Facebook, Apple } from "lucide-react";

interface SocialLoginButtonsProps {
  onGoogle?: () => void;
  onFacebook?: () => void;
  onApple?: () => void;
  isLoading?: boolean;
  className?: string;
}

export function SocialLoginButtons({
  onGoogle,
  onFacebook,
  onApple,
  isLoading,
  className,
}: SocialLoginButtonsProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {onGoogle && (
        <Button
          variant="outline"
          size="lg"
          onClick={onGoogle}
          disabled={isLoading}
          leftIcon={<Chrome className="h-5 w-5" />}
          className="w-full"
        >
          Continuar com Google
        </Button>
      )}
      {onFacebook && (
        <Button
          variant="outline"
          size="lg"
          onClick={onFacebook}
          disabled={isLoading}
          leftIcon={<Facebook className="h-5 w-5 text-blue-600" />}
          className="w-full"
        >
          Continuar com Facebook
        </Button>
      )}
      {onApple && (
        <Button
          variant="outline"
          size="lg"
          onClick={onApple}
          disabled={isLoading}
          leftIcon={<Apple className="h-5 w-5" />}
          className="w-full"
        >
          Continuar com Apple
        </Button>
      )}
    </div>
  );
}
