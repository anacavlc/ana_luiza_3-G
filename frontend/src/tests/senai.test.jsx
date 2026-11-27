
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Senai from '../components/Senai'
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
  default: ({ nome, modo }) => <h2>{nome} - {modo}</h2>
}))

describe('SENAI', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    supabase.auth.getUser.mockResolvedValue({ data: { user: null } })

    supabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } }
    })

    requisicaoAPI.mockResolvedValue([])
  })

  it('mostra o título, busca e abre uma unidade', async () => {
    requisicaoAPI.mockResolvedValue([{ id: 1, nome: 'Banco de Dados' }])

    render(<Senai />)

    expect(screen.getByText('Portfólio SENAI')).toBeInTheDocument()
    expect(await screen.findByText('Banco de Dados ›')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Banco de Dados ›'))

    expect(screen.getByText('Banco de Dados - anual')).toBeInTheDocument()
    expect(requisicaoAPI).toHaveBeenCalledWith('/materias?area=SENAI')
  })

  it('cadastra uma unidade', async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: 1 } } })

    render(<Senai />)

    fireEvent.click(await screen.findByText('+ Adicionar unidade curricular'))

    fireEvent.change(screen.getByPlaceholderText('Nome da unidade curricular'), {
      target: { value: 'Programação' }
    })

    fireEvent.click(screen.getByText('Salvar'))

    await waitFor(() => {
      expect(requisicaoAPI).toHaveBeenCalledWith('/materias', expect.objectContaining({
        method: 'POST'
      }))
    })
  })

  it('edita uma unidade', async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: 1 } } })
    requisicaoAPI.mockResolvedValue([{ id: 1, nome: 'Banco de Dados' }])

    render(<Senai />)

    fireEvent.click(await screen.findByText('Editar'))

    fireEvent.change(screen.getByPlaceholderText('Nome da unidade curricular'), {
      target: { value: 'Programação' }
    })

    fireEvent.click(screen.getByText('Salvar'))

    await waitFor(() => {
      expect(requisicaoAPI).toHaveBeenCalledWith('/materias/1', expect.objectContaining({
        method: 'PUT'
      }))
    })
  })

  it('exclui uma unidade', async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: 1 } } })
    requisicaoAPI.mockResolvedValue([{ id: 1, nome: 'Banco de Dados' }])
    vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(<Senai />)

    fireEvent.click(await screen.findByText('Excluir'))

    await waitFor(() => {
      expect(requisicaoAPI).toHaveBeenCalledWith('/materias/1', expect.objectContaining({
        method: 'DELETE'
      }))
    })

    vi.restoreAllMocks()
  })
})
