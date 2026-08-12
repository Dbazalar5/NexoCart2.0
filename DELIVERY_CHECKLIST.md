# Checklist antes de enviar a Ticher

- [ ] El repositorio `https://github.com/Dbazalar5/NexoCart2.0` es público.
- [ ] Los archivos del proyecto están en la raíz del repositorio, no dentro de otra carpeta.
- [ ] No se subieron `.env`, `node_modules`, contraseñas ni credenciales SMTP.
- [ ] MongoDB o MongoDB Atlas está disponible y `MONGO_URL` funciona.
- [ ] Se ejecutó `npm install` y `npm test`: 12 pruebas aprobadas.
- [ ] Se ejecutó `npm run seed:users` para crear organizer y admin de desarrollo.
- [ ] Se probó registro → login → current → logout → current 401.
- [ ] Se probó que `user` recibe 403 al crear un evento.
- [ ] Se creó un evento publicado como organizer.
- [ ] Se comprobó inscripción, email, duplicado 409 y falta de cupo 409.
- [ ] Se canceló un ticket y se verificó que el cupo se libera.
- [ ] Se verificó que organizer no modifica eventos ajenos y admin sí.
- [ ] Se revisó que ninguna respuesta incluya `password`.
- [ ] Se importó y ejecutó la colección `postman/EventHub.postman_collection.json`.
- [ ] Solo después de verificar todo se pegó el enlace público en Ticher.
