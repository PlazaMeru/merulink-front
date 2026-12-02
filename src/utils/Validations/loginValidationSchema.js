import * as yup from 'yup';

export const loginValidationSchema = yup.object().shape({
  username: yup
    .string()
    .trim()
    .required('El nombre de usuario es obligatorio')
    .min(4, 'Mínimo 4 caracteres')
    .max(20, 'Máximo 20 caracteres')
    .matches(
      /^[\p{L}\p{N}._-]+$/u,
      'El usuario solo admite letras, números, punto, guion y guion bajo'
    ),

  password: yup
    .string()
    .required('La contraseña es obligatoria')
    .min(7, 'Mínimo 7 caracteres'),
});
