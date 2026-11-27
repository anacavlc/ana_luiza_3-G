
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import Materia from '../components/Materia'
import { supabase } from '../supabase'
import { requisicaoAPI } from '../api'

vi.mock('../supabase', () => ({
  supabase: {
    auth: {
      getUser: vi.fn(),
      onAuthStateChange: vi.fn(),
    },
    storage: { from: vi.fn() }
  }
}))

vi.mock('../api', () => ({ requisicaoAPI: vi.fn() }))

describe('Matéria', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    supabase.auth.getUser.mockResolvedValue({ data: { user: null } })

    supabase.auth.onAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: vi.fn() } }
    })

    requisicaoAPI.mockResolvedValue([])
  })

  it('mostra a matéria e permite abrir uma seção', () => {
    render(<Materia nome="Banco de Dados" materiaId={1} />)

    expect(screen.getByText('Banco de Dados')).toBeInTheDocument()
    expect(screen.getByText('Participação em Sala de Aula')).toBeInTheDocument()

    fireEvent.click(screen.getByText('Fundamentos Teóricos'))

    expect(screen.getByText('1º Bimestre')).toBeInTheDocument()
  })

  it('busca os dados da matéria', async () => {
    render(<Materia nome="Banco de Dados" materiaId={1} />)

    await waitFor(() => {
      expect(requisicaoAPI).toHaveBeenCalledTimes(3)
    })
  })

  it('cadastra um conteúdo', async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: '1' } } })

    render(<Materia nome="Banco de Dados" materiaId={1} />)

    fireEvent.click(screen.getByText('Fundamentos Teóricos'))
    fireEvent.click(screen.getByText('1º Bimestre'))
    fireEvent.click(await screen.findByText('+ Adicionar conteúdo'))

    fireEvent.change(screen.getByPlaceholderText('Digite o conteúdo aqui...'), {
      target: { value: 'Conteúdo teste' }
    })

    fireEvent.click(screen.getByText('Salvar'))

    await waitFor(() => {
      expect(requisicaoAPI).toHaveBeenCalledWith('/conteudos', expect.objectContaining({
        method: 'POST'
      }))
    })
  })

  it('edita um conteúdo', async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: '1' } } })

    requisicaoAPI.mockImplementation(async (url) =>
      url.includes('/conteudos?') ? [{
        id: 10,
        secao: 'Fundamentos Teóricos',
        bimestre: 1,
        conteudo: 'Conteúdo antigo'
      }] : []
    )

    render(<Materia nome="Banco de Dados" materiaId={1} />)

    fireEvent.click(screen.getByText('Fundamentos Teóricos'))
    fireEvent.click(screen.getByText('1º Bimestre'))

    await screen.findByText('Conteúdo antigo')
    fireEvent.click(screen.getByText('Editar'))

    fireEvent.change(screen.getByPlaceholderText('Digite o conteúdo aqui...'), {
      target: { value: 'Conteúdo novo' }
    })

    fireEvent.click(screen.getByText('Salvar'))

    await waitFor(() => {
      expect(requisicaoAPI).toHaveBeenCalledWith('/conteudos/10', expect.objectContaining({
        method: 'PUT'
      }))
    })
  })

  it('exclui um conteúdo', async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: '1' } } })

    requisicaoAPI.mockImplementation(async (url) =>
      url.includes('/conteudos?') ? [{
        id: 10,
        secao: 'Fundamentos Teóricos',
        bimestre: 1,
        conteudo: 'Conteúdo teste'
      }] : []
    )

    vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(<Materia nome="Banco de Dados" materiaId={1} />)

    fireEvent.click(screen.getByText('Fundamentos Teóricos'))
    fireEvent.click(screen.getByText('1º Bimestre'))

    await screen.findByText('Conteúdo teste')
    fireEvent.click(screen.getByText('Excluir'))

    await waitFor(() => {
      expect(requisicaoAPI).toHaveBeenCalledWith('/conteudos/10', expect.objectContaining({
        method: 'DELETE'
      }))
    })

    vi.restoreAllMocks()
  })

  it('mostra os links cadastrados', async () => {
    requisicaoAPI.mockImplementation(async (url) =>
      url.includes('/links?') ? [{
        id: 5,
        titulo: 'Projeto teste',
        url: 'https://exemplo.com',
        bimestre: 1
      }] : []
    )

    render(<Materia nome="Banco de Dados" materiaId={1} />)

    fireEvent.click(screen.getByText('Projetos e Trabalhos Desenvolvidos'))
    fireEvent.click(screen.getByText('1º Bimestre'))

    expect(await screen.findByText('Projeto teste')).toBeInTheDocument()
  })

  it('cadastra um link', async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: '1' } } })

    render(<Materia nome="Banco de Dados" materiaId={1} />)

    fireEvent.click(screen.getByText('Projetos e Trabalhos Desenvolvidos'))
    fireEvent.click(screen.getByText('1º Bimestre'))
    fireEvent.click(await screen.findByText('+ Adicionar link'))

    fireEvent.change(screen.getByPlaceholderText('Nome do projeto'), {
      target: { value: 'Projeto teste' }
    })

    fireEvent.change(screen.getByPlaceholderText('https://...'), {
      target: { value: 'https://exemplo.com' }
    })

    fireEvent.click(screen.getByText('Salvar link'))

    await waitFor(() => {
      expect(requisicaoAPI).toHaveBeenCalledWith('/links', expect.objectContaining({
        method: 'POST'
      }))
    })
  })

  it('exclui um link', async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: '1' } } })

    requisicaoAPI.mockImplementation(async (url) =>
      url.includes('/links?') ? [{
        id: 5,
        titulo: 'Projeto teste',
        url: 'https://exemplo.com',
        bimestre: 1
      }] : []
    )

    vi.spyOn(window, 'confirm').mockReturnValue(true)

    render(<Materia nome="Banco de Dados" materiaId={1} />)

    fireEvent.click(screen.getByText('Projetos e Trabalhos Desenvolvidos'))
    fireEvent.click(screen.getByText('1º Bimestre'))

    await screen.findByText('Projeto teste')
    fireEvent.click(screen.getByText('Excluir link'))

    await waitFor(() => {
      expect(requisicaoAPI).toHaveBeenCalledWith('/links/5', expect.objectContaining({
        method: 'DELETE'
      }))
    })

    vi.restoreAllMocks()
  })

  it('mostra as imagens cadastradas', async () => {
    requisicaoAPI.mockImplementation(async (url) =>
      url.includes('/imagens?') ? [{
        id: 3,
        url: 'https://exemplo.com/imagem.png',
        bimestre: 1
      }] : []
    )

    render(<Materia nome="Banco de Dados" materiaId={1} />)

    fireEvent.click(screen.getByText('Projetos e Trabalhos Desenvolvidos'))
    fireEvent.click(screen.getByText('1º Bimestre'))

    expect(await screen.findByAltText('Projeto desenvolvido')).toHaveAttribute(
      'src',
      'https://exemplo.com/imagem.png'
    )
  })

  it('mostra as seções anuais do SENAI', () => {
    render(<Materia nome="Banco de Dados" materiaId={1} modo="anual" />)

    expect(screen.getByText('Reflexão Crítica')).toBeInTheDocument()
    expect(screen.getByText('Conexões Interdisciplinares')).toBeInTheDocument()
  })
})
