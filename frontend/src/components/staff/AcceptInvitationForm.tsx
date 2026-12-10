import { useForm, type UseFormSetError } from "react-hook-form";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";


export type AcceptInvitationFormValues = {
    name: string;
    password: string;
    confirmPassword: string;
};

type Props = {
    email: string;
    onSubmit: (
      data: AcceptInvitationFormValues,
      setError: UseFormSetError<AcceptInvitationFormValues>
    ) => void;
    isPending: boolean;
};



export const AcceptInvitationForm = ({ email, onSubmit, isPending }: Props) => {
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
      } = useForm<AcceptInvitationFormValues>({
        defaultValues: { name: "", password: "", confirmPassword: "" },
    });


    return (
        <form
          onSubmit={handleSubmit((data) => {
            if (data.password !== data.confirmPassword) {
               setError("confirmPassword", { message: "Password do not match"})
            }
            onSubmit(data, setError);
          })}
          noValidate
          className="space-y-4"
        >
           <div className="space-y-1.5">
             <Label htmlFor="email">Email</Label>
             <Input id="email" value={email} disabled readOnly />
           </div>

           <div className="space-y-1.5">
             <Label htmlFor="name">Name</Label>
             <Input 
               id="name"
               autoComplete="name"
               placeholder="Your name"
               aria-invalid={!!errors.name}
               {...register("name")}
             />
             {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
             )}
           </div>

           <div className="space-y-1.5">
             <Label htmlFor="password">Choose a password</Label>
             <Input 
               id="password"
               type="password"
               autoComplete="new-password"
               aria-invalid={!!errors.password}
               {...register("password")}
             />
             {errors.password && (
                <p className="text-xs text-destructive">{errors.password.message}</p>
             )}
           </div>

           <div className="space-y-1.5">
             <Label htmlFor="password">Confirm password</Label>
             <Input 
               id="confirmPassword"
               type="password"
               autoComplete="new-password"
               aria-invalid={!!errors.confirmPassword}
               {...register("confirmPassword")}
             />
             {errors.confirmPassword && (
                <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
             )}
           </div>

           <p className="text-xs text-muted-foreground">
              You will use this email and password to log in every time.
           </p>

           <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? (
                <span className="flex items-center gap-2">
                   <span className="size-4 rounded-full border-2 border-white/30 border-t-white animate-spi"/>
                   Creating account...
                </span>
              ) : (
                "Create account and join"
              )}
           </Button>
        </form>
    )
}