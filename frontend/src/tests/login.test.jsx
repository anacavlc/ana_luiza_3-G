
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import Login from '../components/Login'

describe('Login', () => {
  it('mostra o formulário e permite abrir o cadastro', () => {
    render(<Login aoEntrar={() => {}} />)

    expect(screen.getByText('Entrar no portfólio')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Seu e-mail')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Sua senha')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }))

    expect(screen.getByText('Criar conta')).toBeInTheDocument()
  })
})
