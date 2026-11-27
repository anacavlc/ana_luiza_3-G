
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Sesi from '../components/Sesi'
import { supabase } from '../supabase'
import { requisicaoAPI } from '../api'

vi.mock('../supabase', () => ({
  supabase: {
    auth: {
      getUser: vi.fn(),
      onAuthStateChange: vi.fn()
    }
  }
}))

vi.mock('../api', () => ({ requisicaoAPI: vi.fn() }))

vi.mock('../components/Materia', () => ({
  default: ({ nome }) => <h2>{nome}</h2>
}))

describe('SESI', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    supabase.auth.getUser.mockResolvedValue({ data: { user: null } })

    supabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } }
    })

    requisicaoAPI.mockResolvedValue([])
  })

  it('mostra o título, busca e abre uma matéria', async () => {
    requisicaoAPI.mockResolvedValue([{ id: 1, nome: 'Matemática' }])

    render(<Sesi />)

    expect(screen.getByText('Portfólio SESI')).toBeInTheDocument()
    expect(await screen.findByText('Matemática ›')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Matemática ›'))

    expect(screen.getByText('Matemática')).toBeInTheDocument()
    expect(requisicaoAPI).toHaveBeenCalledWith('/materias?area=SESI')
  })

  it('cadastra uma matéria', async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: 1 } } })

    render(<Sesi />)

    fireEvent.click(await screen.findByText('+ Adicionar matéria'))

    fireEvent.change(screen.getByPlaceholderText('Nome da matéria'), {
      target: { value: 'Matemática' }
    })

    fireEvent.click(screen.getByText('Salvar'))

    await waitFor(() => {
      expect(requisicaoAPI).toHaveBeenCalledWith('/materias', expect.objectContaining({
        method: 'POST'
      }))
    })
  })

  it('edita uma matéria', async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: 1 } } })
    requisicaoAPI.mockResolvedValue([{ id: 1, nome: 'Matemática' }])

    render(<Sesi />)

    fireEvent.click(await screen.findByText('Editar'))

    fireEvent.change(screen.getByPlaceholderText('Nome da matéria'), {
      target: { value: 'Português' }
    })

    fireEvent.click(screen.getByText('Salvar'))

    await waitFor(() => {
      expect(requisicaoAPI).toHaveBeenCalledWith('/materias/1', expect.objectContaining({
        method: 'PUT'
      }))
    })
  })

  it('exclui uma matéria', async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: 1 } } })
    requisicaoAPI.mockResolvedValue([{ id: 1, nome: 'Matemática' }])
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(<Sesi />)

    fireEvent.click(await screen.findByText('Excluir'))

    await waitFor(() => {
      expect(requisicaoAPI).toHaveBeenCalledWith('/materias/1', expect.objectContaining({
        method: 'DELETE'
      }))
    })

    vi.restoreAllMocks()
  })
})
