export default defineNuxtRouteMiddleware((to) => {
  const user = useSupabaseUser()
  const publicRoutes = ['/login','/inscription','/mot-de-passe-oublie']
  if (!user.value && !publicRoutes.includes(to.path)) return navigateTo('/login')
  if (user.value && publicRoutes.includes(to.path)) return navigateTo('/dashboard')
})
