export function userDTO(user) {
  return { id: String(user._id || user.id), first_name: user.first_name, last_name: user.last_name, email: user.email, role: user.role };
}
