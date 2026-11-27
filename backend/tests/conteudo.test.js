
import { describe, it, expect } from 'vitest'
import request from 'supertest'

const api = request('http://localhost:3333')

describe('Testes dos conteúdos', () => {
  it('Deve listar os conteúdos de uma matéria', async () => {
    const resposta = await api.get('/conteudos?materia_id=1')

    expect(resposta.status).toBe(200)
    expect(Array.isArray(resposta.body)).toBe(true)
  })

  it('Deve retornar 400 sem o ID da matéria', async () => {
    const resposta = await api.get('/conteudos')

    expect(resposta.status).toBe(400)
  })

  it('Não deve cadastrar conteúdo sem login', async () => {
    const resposta = await api.post('/conteudos').send({
      materia_id: 1,
      secao: 'Fundamentos Teóricos',
      conteudo: 'Conteúdo de teste'
    })

    expect(resposta.status).toBe(401)
  })

  it('Não deve editar conteúdo sem login', async () => {
    const resposta = await api.put('/conteudos/1').send({
      conteudo: 'Conteúdo editado'
    })

    expect(resposta.status).toBe(401)
  })

  it('Não deve excluir conteúdo sem login', async () => {
    const resposta = await api.delete('/conteudos/1')

    expect(resposta.status).toBe(401)
  })
})
