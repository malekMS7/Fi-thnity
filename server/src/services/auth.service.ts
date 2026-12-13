import { hash, compare } from 'bcrypt'
import { prisma } from '../prisma.js'
import type { Role, User } from '../types/index.js'
import { signToken } from '../utils/jwt.js'

export interface RegisterInput {
  name: string
  email: string
  phone?: string
  password: string
  role: Role
}

export interface UpdateProfileInput {
  name?: string
  email?: string
  phone?: string | null
  bio?: string | null
  role?: Role
}

// Prisma renvoie phone = null quand il est absent ; le type User attend « absent » (undefined).
const toUser = (u: {
  id: string
  name: string
  email: string
  phone?: string | null
  bio?: string | null
  role: Role
}): User => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  ...(u.phone ? { phone: u.phone } : {}),
  ...(u.bio ? { bio: u.bio } : {}),
})

export async function register(input: RegisterInput): Promise<{ token: string; user: User }> {
  const email = input.email.trim().toLowerCase()
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) throw new Error('Un compte existe déjà avec cet email.')

  const passwordHash = await hash(input.password, 10)
  const stored = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email,
      phone: input.phone ?? null,
      password: passwordHash,
      role: input.role,
    },
  })
  return { token: signToken({ sub: stored.id, role: stored.role }), user: toUser(stored) }
}

export async function login(email: string, password: string): Promise<{ token: string; user: User }> {
  const found = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } })
  if (!found) throw new Error('Email ou mot de passe incorrect.')
  const ok = await compare(password, found.password)
  if (!ok) throw new Error('Email ou mot de passe incorrect.')
  return { token: signToken({ sub: found.id, role: found.role }), user: toUser(found) }
}



export async function updateProfile(userId: string, input: UpdateProfileInput): Promise<User> {
  const data: {
    name?: string
    email?: string
    phone?: string | null
    bio?: string | null
    role?: Role
  } = {}

  if (input.name !== undefined) {
    const name = input.name.trim()
    if (!name) throw new Error('Le nom ne peut pas être vide.')
    data.name = name
  }

  if (input.email !== undefined) {
    const email = input.email.trim().toLowerCase()
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing && existing.id !== userId) {
      throw new Error('Cet email est déjà utilisé par un autre compte.')
    }
    data.email = email
  }

  if (input.phone !== undefined) {
    data.phone = input.phone ? input.phone.trim() : null
  }

  if (input.bio !== undefined) {
    data.bio = input.bio ? input.bio.trim() : null
  }

  if (input.role !== undefined) {
    data.role = input.role
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data,
  })

  return toUser(updated)
}