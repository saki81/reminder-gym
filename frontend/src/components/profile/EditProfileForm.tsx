import { useForm, type DefaultValues, type UseFormSetError } from "react-hook-form";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";


export type EditProfileFormValues = {
    name: string;
};


type Props = {
    defaultValues:  DefaultValues<EditProfileFormValues>;
    onSubmit: (
        data: EditProfileFormValues,
        setError: UseFormSetError<EditProfileFormValues>
    ) => void;
    isPending: boolean;
}


export const EditProfileForm = ({ defaultValues, onSubmit, isPending }: Props) => {
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isDirty },
    } = useForm<EditProfileFormValues>({ defaultValues });


    return (
        <form
          onSubmit={handleSubmit((data) => onSubmit(data, setError))}
          noValidate
          className="space-y-4"
        >
            <div className="space-y-1.5">
               <Label htmlFor="name">Name</Label>
               <Input 
                 id="name"
                 placeholder="Your name"
                 aria-inavalid={!!errors.name}
                 {...register("name")}
               />
               {errors.name && (
                  <p className="text-xs-destructive">{errors.name.message}</p>
               )}
            </div>

            <Button type="submit" disabled={isPending || isDirty}>
                {isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="size-4 rounded-full border-2 border-white/30 border-t-white animate-spin"/>
                    Saving...
                  </span>
                ) : (
                  "Save changes"
                )}

            </Button>

        </form>
    )
}