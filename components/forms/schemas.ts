import z from "zod"

const email = z.email({ error: "Digite um e-mail válido, como voce@email.com." })
const newPassword = z.string().min(8, { error: "A senha precisa ter 8 caracteres ou mais." })
const otp = z.string().length(6, { error: "O código tem 6 dígitos." })

export const loginSchema = z.object({
    email,
    password: z.string().min(1, { error: "Digite sua senha." }),
})

export type LoginFormType = z.infer<typeof loginSchema>

export const registerSchema = z.object({
    name: z.string().trim().min(3, { error: "Digite seu nome, com 3 letras ou mais." }),
    email,
    password: newPassword,
})

export type RegisterFormType = z.infer<typeof registerSchema>

export const otpSchema = z.object({ otp })

export type OtpFormType = z.infer<typeof otpSchema>

export const forgotPasswordSchema = z.object({ email })

export type ForgotPasswordFormType = z.infer<typeof forgotPasswordSchema>

export const resetPasswordSchema = z
    .object({
        otp,
        password: newPassword,
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        error: "As senhas não coincidem.",
        path: ["confirmPassword"],
    })

export type ResetPasswordFormType = z.infer<typeof resetPasswordSchema>

/** better-auth speaks English; the UI speaks Portuguese. */
export const OTP_ERRORS: Record<string, string> = {
    INVALID_OTP: "Código incorreto. Confira e tente de novo.",
    OTP_EXPIRED: "Esse código expirou. Peça um novo.",
    TOO_MANY_ATTEMPTS: "Muitas tentativas. Peça um código novo.",
}
