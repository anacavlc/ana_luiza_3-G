
import { describe, it, expect } from 'vitest'
import request from 'supertest'

const api = request('http://localhost:3333')

describe('Testes das imagens', () => {
  it('Deve listar as imagens de uma matéria', async () => {
    const resposta = await api.get('/imagens?materia_id=1')

    expect(resposta.status).toBe(200)
    expect(Array.isArray(resposta.body)).toBe(true)
  })

  it('Deve retornar 400 sem o ID da matéria', async () => {
    const resposta = await api.get('/imagens')

    expect(resposta.status).toBe(400)
  })

  it('Não deve cadastrar imagem sem login', async () => {
    const resposta = await api.post('/imagens').send({
      materia_id: 1,
      bimestre: 1,
      url: 'https://exemplo.com/imagem.png',
      caminho: '1/1/imagem.png'
    })

    expect(resposta.status).toBe(401)
  })

  it('Não deve excluir imagem sem login', async () => {
    const resposta = await api.delete('/imagens/1')

    expect(resposta.status).toBe(401)
  })
})
