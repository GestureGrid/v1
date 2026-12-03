// Guest sessions: a name kept for this browser tab, no account. Accounts are in auth.jsx.
const KEY = 'sm_user'

export const getGuest = () => sessionStorage.getItem(KEY)
export const startGuest = (name) => sessionStorage.setItem(KEY, name)
export const endGuest = () => sessionStorage.removeItem(KEY)
