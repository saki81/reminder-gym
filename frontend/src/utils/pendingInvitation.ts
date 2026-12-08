// An invitation token that waits until the worker (who already has an account) logs in.

const KEY = "pendingInvitationToken";


export const savePendingInvitation = (token: string) => sessionStorage.setItem(KEY, token);

export const readPendingInvitation = () => sessionStorage.getItem(KEY);

export const hasPendingInvitation = () => sessionStorage.getItem(KEY) !== null;

export const clearPendingInvitation = () => sessionStorage.removeItem(KEY);