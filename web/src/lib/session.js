// Sign-in is cosmetic, as in the original app: any non-empty name and password
// is accepted and the name is kept for this browser tab only.
const KEY = 'sm_user'

export const getUser = () => sessionStorage.getItem(KEY)
export const signIn = (name) => sessionStorage.setItem(KEY, name)
export const signOut = () => sessionStorage.removeItem(KEY)
