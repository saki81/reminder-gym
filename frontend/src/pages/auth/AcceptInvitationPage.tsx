import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type { UseFormSetError } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Loader } from "@/components/shared/Loader";
import { InvitationSummary } from "@/components/staff/InvitationSummary";
import { AcceptInvitationForm, type AcceptInvitationFormValues } from "@/components/staff/AcceptInvitationForm";
import { useAuth } from "@/hooks/shared/useAuth";
import { useLogout } from "@/hooks/auth/useLogout";
import { applyFieldErrors } from "@/hooks/shared/useFieldErrors";
import { usePreviewInvitation } from "@/hooks/staff/usePreviewInvitation";
import { useAcceptInvitation } from "@/hooks/staff/useAcceptInvitation";
import { useAcceptInvitationExisting } from "@/hooks/staff/useAcceptInvitationExistingt";
import {
    clearPendingInvitation,
    readPendingInvitation,
    savePendingInvitation
} from "@/utils/pendingInvitation"



export const AcceptInvitationPage = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { user, isLoading: isAuthLoading } = useAuth();
    const { mutate: logout, isPending: isLoggingOut } = useLogout();

     
    const [token] = useState<string | null>(() =>
       searchParams.get("token") ?? readPendingInvitation()
    );

    // The token is immediately removed from the URL and from `sessionStorage` (it remains only in the page state).
    useEffect(() => {
        clearPendingInvitation();

        if (searchParams.get("token")) {
            navigate("/accept-invite", { replace: true });
        }
    }, [searchParams, navigate]);

     const { data: invitation, isLoading, isError } = usePreviewInvitation(token);
     const acceptNew = useAcceptInvitation();
     const acceptExisting = useAcceptInvitationExisting();
 
     const goToLogin = () => {
       if (token) savePendingInvitation(token); // After logging in, the user is redirected back to this page.
          navigate("/login");
      };
 
     const handleCreateAccount = (
       data: AcceptInvitationFormValues,
       setError: UseFormSetError<AcceptInvitationFormValues>
      ) => {
        if (!token) return;
 
     acceptNew.mutate(
       { token, name: data.name, password: data.password },
       { onError: (error) => applyFieldErrors(error, setError) }
      );
    };


    
    if (!token) {
       return (
         <div className="space-y-4 text-center">
           <p className="">
              This invitation link is not valid. Open the link from your email again.
           </p>
           <Button variant="outline" className="w-full" onClick={() => navigate("/login")}>
              Go to login
           </Button>
         </div>
       );
     }

    if (isLoading || isAuthLoading) {
       return (
        <div className="flex jistify-center py-8">
           <Loader />
        </div>
       );
     }

    if (isError || !invitation) {
       return (
         <div className="space-y-4 text-center">
           <p className="text-sm text-muted-foreground">
              This invitation is invalid or expired. Ask the gym owner to send you a new one.
           </p>
           <Button variant="outline" className="w-full" onClick={() => navigate("/login")}>
              Go to login
           </Button>
         </div>
       );
     }

    /* --- Valid invitation --- */

    // A person who is not the invited employee has logged in.
    if (user && user.email.toLowerCase() !== invitation.email.toLocaleLowerCase()) {
       return (
         <div className="space-y-4">
           <InvitationSummary invitation={invitation} />
           <p className="text-sm text-muted-foreground">
             You are logged in as <span className="font-medium">{user.email}</span>, but this
             invitation was sent to <span className="font-medium">{invitation.email}</span>.
             Continue to log out of this account and accept the invitation with the invited email.
           </p>
           <Button
             variant="outline"
             className="w-full"
             disabled={isLoggingOut}
             onClick={() => {
                savePendingInvitation(token)
                logout()
             }}
           >
             {isLoggingOut ? "Please wait..." : "Continue"}
           </Button>
         </div>
       );
     }

    // The invited employee (who already has an account) has logged in.
    if (user) {
       return (
         <div className="space-y-4">
           <InvitationSummary invitation={invitation}/>
           <Button
             className="w-full"
             disabled={acceptExisting.isPending}
             onClick={() => acceptExisting.mutate(token)}
           >
             {acceptExisting.isPending ? "Accepting..." : "Accept invitation"}
           </Button>
         </div>
       );
     }

    // Not logged in, but an account with that email already exists.
    if (invitation.accountExists) {
       return (
         <div className="space-y-4">
           <InvitationSummary invitation={invitation} />
           <p className="text-sm text-muted-foreground">
              An account with <span className="font-medium">{invitation.email}</span> already
              exists. Log in to accept invitation.
           </p>
           <Button className="w-full" onClick={goToLogin}>
              Login to accept
           </Button>
         </div> 
      );
    }

    // Not logged in and does not have an account: chooses a name and password
       return (
          <div className="spacy-y-5">
             <InvitationSummary invitation={invitation} />

             <AcceptInvitationForm 
                email={invitation.email}
                onSubmit={handleCreateAccount}
                isPending={acceptNew.isPending}
             />

            <p className="text-center text-xs text-muted-foreground">
               Already have an account?{" "}
               <button type="button" onClick={goToLogin} className="underline">
                 Log in
               </button>
            </p>
          </div>
       );
  };

