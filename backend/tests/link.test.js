
import { describe, it, expect } from 'vitest'
import request from 'supertest'

const api = request('http://localhost:3333')

describe('Testes dos links', () => {
  it('Deve listar os links de uma matéria', async () => {
    const resposta = await api.get('/links?materia_id=1')

    expect(resposta.status).toBe(200)
    expect(Array.isArray(resposta.body)).toBe(true)
  })

  it('Deve retornar 400 sem o ID da matéria', async () => {
    const resposta = await api.get('/links')

    expect(resposta.status).toBe(400)
  })

  it('Não deve cadastrar link sem login', async () => {
    const resposta = await api.post('/links').send({
      materia_id: 1,
      titulo: 'Link de teste',
      url: 'https://exemplo.com'
    })

    expect(resposta.status).toBe(401)
  })

  it('Não deve excluir link sem login', async () => {
    const resposta = await api.delete('/links/1')

    expect(resposta.status).toBe(401)
  })
})
