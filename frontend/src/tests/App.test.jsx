import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { vi, describe, it, expect, beforeEach } from 'vitest'
import App from '../App'
import { supabase } from '../supabase'

vi.mock('../supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(),
      signOut: vi.fn()
    }
  }
}))

vi.mock('../components/Inicio', () => ({
  default: () => <div>Início da página</div>
}))

vi.mock('../components/Sesi', () => ({
  default: () => <div>Página SESI</div>
}))

vi.mock('../components/Senai', () => ({
  default: () => <div>Página SENAI</div>
}))

vi.mock('../components/Login', () => ({
  default: () => <div>Página de login</div>
}))

describe('App', () => {
  beforeEach(() => {
    sessionStorage.clear()

    supabase.auth.getSession.mockResolvedValue({
      data: { session: null }
    })

    supabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } }
    })
  })

  it('mostra a página inicial', () => {
    render(<App />)
    expect(screen.getByText('Início da página')).toBeInTheDocument()
  })

  it('navega entre as páginas', () => {
    render(<App />)

    fireEvent.click(screen.getByText('SESI'))
    expect(screen.getByText('Página SESI')).toBeInTheDocument()

    fireEvent.click(screen.getByText('SENAI'))
    expect(screen.getByText('Página SENAI')).toBeInTheDocument()
  })

  it('abre a página de login', () => {
    render(<App />)

    fireEvent.click(screen.getByText('Entrar'))
    expect(screen.getByText('Página de login')).toBeInTheDocument()
  })

  it('salva a página escolhida no sessionStorage', async () => {
    render(<App />)

    fireEvent.click(screen.getByText('SESI'))

    await waitFor(() => {
      expect(sessionStorage.getItem('pagina')).toBe('sesi')
    })
  })

  it('chama o logout ao clicar em Sair', async () => {
    supabase.auth.getSession.mockResolvedValue({
      data: { session: { user: { id: '1' } } }
    })

    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Sair')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByText('Sair'))

    expect(supabase.auth.signOut).toHaveBeenCalled()
  })
})