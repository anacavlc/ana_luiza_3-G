import { describe, it, expect, vi, beforeEach } from 'vitest'
import { requisicaoAPI } from '../api'
import { supabase } from '../supabase'

vi.mock('../supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn()
    }
  }
}))

describe('requisicaoAPI', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    global.fetch = vi.fn()

    supabase.auth.getSession.mockResolvedValue({
      data: { session: null }
    })
  })

  it('faz uma requisição com sucesso', async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ mensagem: 'Sucesso' })
    })

    const resultado = await requisicaoAPI('/materias')

    expect(resultado.mensagem).toBe('Sucesso')
    expect(fetch).toHaveBeenCalled()
  })

  it('envia o token quando o usuário está logado', async () => {
    supabase.auth.getSession.mockResolvedValue({
      data: { session: { access_token: 'token123' } }
    })

    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({})
    })

    await requisicaoAPI('/materias')

    expect(fetch.mock.calls[0][1].headers.Authorization).toBe('Bearer token123')
  })

  it('envia os dados da requisição', async () => {
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({})
    })

    await requisicaoAPI('/materias', {
      method: 'POST',
      body: JSON.stringify({ nome: 'Matemática' })
    })

    expect(fetch.mock.calls[0][1].method).toBe('POST')
    expect(fetch.mock.calls[0][1].body).toContain('Matemática')
  })

  it('retorna erro quando a requisição falha', async () => {
    fetch.mockResolvedValue({
      ok: false,
      json: async () => ({ erro: 'Não autorizado' })
    })

    await expect(requisicaoAPI('/materias')).rejects.toThrow('Não autorizado')
  })
})
